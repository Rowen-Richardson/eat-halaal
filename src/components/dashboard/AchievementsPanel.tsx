
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Trophy, Award, Target, Users, Gift } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress?: number;
  maxProgress?: number;
}

const AchievementsPanel = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchProfileAndAchievements();
    }
  }, [user]);

  const fetchProfileAndAchievements = async () => {
    try {
      // Get user profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (profileError) throw profileError;
      setProfile(profileData);

      // Calculate achievements based on user stats
      const userAchievements: Achievement[] = [
        {
          id: 'first_review',
          title: 'First Review',
          description: 'Submit your first restaurant review',
          icon: '🌟',
          unlocked: profileData.review_count > 0,
          progress: Math.min(profileData.review_count, 1),
          maxProgress: 1
        },
        {
          id: 'five_reviews',
          title: 'Food Explorer',
          description: 'Submit 5 restaurant reviews',
          icon: '🔍',
          unlocked: profileData.review_count >= 5,
          progress: Math.min(profileData.review_count, 5),
          maxProgress: 5
        },
        {
          id: 'level_up',
          title: 'Level Up!',
          description: 'Reach 100 XP points',
          icon: '⭐',
          unlocked: profileData.level_points >= 100,
          progress: Math.min(profileData.level_points, 100),
          maxProgress: 100
        },
        {
          id: 'social_butterfly',
          title: 'Social Butterfly',
          description: 'Get 10 likes on your reviews',
          icon: '🦋',
          unlocked: false, // Will need to calculate from review_likes
          progress: 0,
          maxProgress: 10
        }
      ];

      setAchievements(userAchievements);
    } catch (error) {
      console.error('Error fetching profile and achievements:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLevelInfo = (level: string) => {
    const levels = {
      'Foodie': { next: 'Food Explorer', pointsNeeded: 50 },
      'Food Explorer': { next: 'Food Critic', pointsNeeded: 100 },
      'Food Critic': { next: 'Elite Critic', pointsNeeded: 200 },
      'Elite Critic': { next: 'Master Foodie', pointsNeeded: 500 },
      'Master Foodie': { next: null, pointsNeeded: 0 }
    };
    return levels[level as keyof typeof levels] || levels['Foodie'];
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Achievements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 animate-pulse">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!profile) return null;

  const levelInfo = getLevelInfo(profile.current_level);
  const progressToNext = levelInfo.next ? 
    ((profile.level_points % levelInfo.pointsNeeded) / levelInfo.pointsNeeded) * 100 : 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-green-600" />
          Achievements & Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Level Progress */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">{profile.current_level}</h4>
              <p className="text-sm text-gray-600">{profile.level_points} XP</p>
            </div>
            {levelInfo.next && (
              <Badge variant="outline" className="text-xs">
                Next: {levelInfo.next}
              </Badge>
            )}
          </div>
          
          {levelInfo.next && (
            <>
              <Progress value={progressToNext} className="h-2" />
              <p className="text-xs text-gray-500 text-center">
                {levelInfo.pointsNeeded - (profile.level_points % levelInfo.pointsNeeded)} XP to next level
              </p>
            </>
          )}
        </div>

        {/* Achievements */}
        <div className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <Award className="h-4 w-4" />
            Recent Achievements
          </h4>
          
          <div className="space-y-2">
            {achievements.slice(0, 3).map((achievement) => (
              <div
                key={achievement.id}
                className={`flex items-center gap-3 p-3 rounded-lg border ${
                  achievement.unlocked 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="text-lg">
                  {achievement.unlocked ? achievement.icon : '🔒'}
                </div>
                <div className="flex-1">
                  <h5 className={`text-sm font-medium ${
                    achievement.unlocked ? 'text-green-900' : 'text-gray-600'
                  }`}>
                    {achievement.title}
                  </h5>
                  <p className="text-xs text-gray-600">{achievement.description}</p>
                  {!achievement.unlocked && achievement.maxProgress && (
                    <Progress 
                      value={(achievement.progress! / achievement.maxProgress) * 100} 
                      className="h-1 mt-1"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Invite Friends */}
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <Users className="h-4 w-4 text-blue-600" />
            <h4 className="font-medium text-blue-900">Invite Friends</h4>
          </div>
          <p className="text-sm text-blue-700 mb-3">
            Invite friends and earn 50 XP for each friend who joins!
          </p>
          <Badge className="bg-blue-100 text-blue-800">
            <Gift className="h-3 w-3 mr-1" />
            50 XP per friend
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};

export default AchievementsPanel;
