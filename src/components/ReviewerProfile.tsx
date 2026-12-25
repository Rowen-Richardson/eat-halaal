
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Star, Trophy, Award, Target } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface ProfileData {
  full_name: string;
  avatar_url: string;
  bio: string;
  review_count: number;
  level_points: number;
  current_level: string;
  location: string;
}

const ReviewerProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLevelInfo = (level: string) => {
    const levels = {
      'Foodie': { icon: '🍽️', color: 'bg-gray-100 text-gray-800', pointsRequired: 0, nextLevel: 'Food Explorer' },
      'Food Explorer': { icon: '🔍', color: 'bg-blue-100 text-blue-800', pointsRequired: 50, nextLevel: 'Food Critic' },
      'Food Critic': { icon: '📝', color: 'bg-green-100 text-green-800', pointsRequired: 100, nextLevel: 'Elite Critic' },
      'Elite Critic': { icon: '⭐', color: 'bg-purple-100 text-purple-800', pointsRequired: 200, nextLevel: 'Master Foodie' },
      'Master Foodie': { icon: '👑', color: 'bg-yellow-100 text-yellow-800', pointsRequired: 500, nextLevel: null }
    };
    return levels[level as keyof typeof levels] || levels['Foodie'];
  };

  const getPointsToNextLevel = (currentPoints: number, currentLevel: string) => {
    const levelInfo = getLevelInfo(currentLevel);
    if (!levelInfo.nextLevel) return 0;
    
    const nextLevelInfo = getLevelInfo(levelInfo.nextLevel);
    return nextLevelInfo.pointsRequired - currentPoints;
  };

  const getProgressToNextLevel = (currentPoints: number, currentLevel: string) => {
    const levelInfo = getLevelInfo(currentLevel);
    if (!levelInfo.nextLevel) return 100;
    
    const nextLevelInfo = getLevelInfo(levelInfo.nextLevel);
    const progress = (currentPoints - levelInfo.pointsRequired) / (nextLevelInfo.pointsRequired - levelInfo.pointsRequired) * 100;
    return Math.min(Math.max(progress, 0), 100);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-20 w-20 bg-gray-200 rounded-full mx-auto"></div>
            <div className="h-4 bg-gray-200 rounded w-32 mx-auto"></div>
            <div className="h-4 bg-gray-200 rounded w-24 mx-auto"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!profile) return null;

  const levelInfo = getLevelInfo(profile.current_level);
  const pointsToNext = getPointsToNextLevel(profile.level_points, profile.current_level);
  const progressPercent = getProgressToNextLevel(profile.level_points, profile.current_level);

  return (
    <div className="space-y-6">
      {/* Profile Overview */}
      <Card>
        <CardHeader className="text-center">
          <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center text-2xl">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full rounded-full object-cover" />
            ) : (
              profile.full_name?.charAt(0) || '👤'
            )}
          </div>
          <CardTitle>{profile.full_name || 'Food Lover'}</CardTitle>
          <Badge className={levelInfo.color}>
            {levelInfo.icon} {profile.current_level}
          </Badge>
          {profile.location && (
            <p className="text-gray-600 text-sm">{profile.location}</p>
          )}
        </CardHeader>
      </Card>

      {/* Level Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Level Progress
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">{profile.current_level}</span>
            {levelInfo.nextLevel && (
              <span className="text-sm text-gray-600">{levelInfo.nextLevel}</span>
            )}
          </div>
          
          <Progress value={progressPercent} className="h-2" />
          
          <div className="flex justify-between text-sm text-gray-600">
            <span>{profile.level_points} points</span>
            {levelInfo.nextLevel && (
              <span>{pointsToNext} points to next level</span>
            )}
          </div>

          {levelInfo.nextLevel && (
            <div className="bg-blue-50 p-3 rounded-lg text-sm">
              <p className="font-medium text-blue-900">Next Level: {levelInfo.nextLevel}</p>
              <p className="text-blue-700">
                Write {Math.ceil(pointsToNext / 10)} more reviews to level up!
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-blue-500" />
            Your Impact
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-green-600">{profile.review_count}</div>
              <div className="text-sm text-gray-600">Reviews</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">{profile.level_points}</div>
              <div className="text-sm text-gray-600">Points</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {Math.floor(profile.review_count / 5) || 0}
              </div>
              <div className="text-sm text-gray-600">Helped Restaurants</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Level Benefits */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-green-500" />
            Level Benefits
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-sm space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">Foodie</Badge>
              <span>Basic review features</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">Food Explorer</Badge>
              <span>Photo uploads in reviews</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">Food Critic</Badge>
              <span>TikTok links in reviews</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">Elite Critic</Badge>
              <span>Featured review priority</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">Master Foodie</Badge>
              <span>Early access to new features</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReviewerProfile;
