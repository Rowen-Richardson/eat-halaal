
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import QuickStatsCard from './QuickStatsCard';
import { Star, Camera, MapPin, Award } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface ReviewerStats {
  reviewCount: number;
  photosShared: number;
  restaurantsAdded: number;
  currentLevel: string;
  levelProgress: number;
  nextLevel: string;
  pointsToNext: number;
  totalPoints: number;
}

const ReviewerOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<ReviewerStats | null>(null);
  const [loading, setLoading] = useState(true);

  const levels = [
    { name: 'Foodie', pointsRequired: 0 },
    { name: 'Food Explorer', pointsRequired: 50 },
    { name: 'Food Critic', pointsRequired: 100 },
    { name: 'Elite Critic', pointsRequired: 200 },
    { name: 'Master Foodie', pointsRequired: 500 }
  ];

  useEffect(() => {
    if (user) {
      fetchReviewerStats();
    }
  }, [user]);

  const fetchReviewerStats = async () => {
    try {
      // Get user profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (profileError) throw profileError;

      // Get reviews to count photos
      const { data: reviews, error: reviewsError } = await supabase
        .from('reviews')
        .select('photos')
        .eq('user_id', user?.id);

      if (reviewsError) throw reviewsError;

      // Count total photos
      const totalPhotos = reviews?.reduce((acc, review) => {
        return acc + (review.photos?.length || 0);
      }, 0) || 0;

      // Get restaurants added by user
      const { data: restaurants, error: restaurantsError } = await supabase
        .from('spots_with_verification')
        .select('id')
        .eq('claimed_by', user?.id);

      if (restaurantsError) throw restaurantsError;

      // Calculate level progression
      const currentLevelIndex = levels.findIndex(level => level.name === profile.current_level);
      const nextLevel = currentLevelIndex < levels.length - 1 ? levels[currentLevelIndex + 1] : null;
      
      let levelProgress = 100;
      let pointsToNext = 0;
      
      if (nextLevel) {
        const currentLevelPoints = levels[currentLevelIndex].pointsRequired;
        const nextLevelPoints = nextLevel.pointsRequired;
        levelProgress = ((profile.points - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100;
        pointsToNext = nextLevelPoints - profile.points;
      }

      setStats({
        reviewCount: profile.review_count || 0,
        photosShared: totalPhotos,
        restaurantsAdded: restaurants?.length || 0,
        currentLevel: profile.current_level || 'Foodie',
        levelProgress: Math.min(Math.max(levelProgress, 0), 100),
        nextLevel: nextLevel?.name || '',
        pointsToNext: Math.max(pointsToNext, 0),
        totalPoints: profile.points || 0
      });
    } catch (error) {
      console.error('Error fetching reviewer stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLevelBadge = (level: string) => {
    const badges = {
      'Foodie': { color: 'bg-gray-100 text-gray-800', icon: '🍽️' },
      'Food Explorer': { color: 'bg-blue-100 text-blue-800', icon: '🔍' },
      'Food Critic': { color: 'bg-green-100 text-green-800', icon: '📝' },
      'Elite Critic': { color: 'bg-purple-100 text-purple-800', icon: '⭐' },
      'Master Foodie': { color: 'bg-yellow-100 text-yellow-800', icon: '👑' }
    };
    
    const badge = badges[level as keyof typeof badges] || badges['Foodie'];
    return (
      <Badge className={badge.color}>
        {badge.icon} {level}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <QuickStatsCard
          title="Reviews Submitted"
          value={stats?.reviewCount || 0}
          icon={Star}
          iconColor="text-yellow-600"
          loading={loading}
        />
        
        <QuickStatsCard
          title="Photos Shared"
          value={stats?.photosShared || 0}
          icon={Camera}
          iconColor="text-blue-600"
          loading={loading}
        />
        
        <QuickStatsCard
          title="Restaurants Added"
          value={stats?.restaurantsAdded || 0}
          icon={MapPin}
          iconColor="text-green-600"
          loading={loading}
        />
      </div>

      {/* Level Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-purple-600" />
            Foodie Level Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-2 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg font-medium">Current Level</p>
                  {stats && getLevelBadge(stats.currentLevel)}
                  <p className="text-sm text-gray-600 mt-1">{stats?.totalPoints} XP total</p>
                </div>
                {stats?.nextLevel && (
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Next Level</p>
                    <p className="font-medium">{stats.nextLevel}</p>
                  </div>
                )}
              </div>
              
              {stats?.nextLevel && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress to {stats.nextLevel}</span>
                    <span>{Math.ceil(stats.pointsToNext / 10)} reviews to go</span>
                  </div>
                  <Progress value={stats.levelProgress} className="h-2" />
                  <p className="text-xs text-gray-500 text-center">
                    {stats.pointsToNext} XP needed for next level
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ReviewerOverview;
