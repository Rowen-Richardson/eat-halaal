
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import LevelProgressCard from '@/components/LevelProgressCard';
import RecentActivityCard from '@/components/RecentActivityCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trophy, Award, Star, Target, Menu, Gift, Camera, Video } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Profile {
  full_name: string;
  avatar_url: string;
  current_level: string;
  level_points: number;
  review_count: number;
}

interface RecentActivity {
  id: string;
  action: string;
  points: number;
  timestamp: string;
  icon: any;
}

const FoodieLevels = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const levels = [
    { name: 'Foodie', icon: '🍽️', pointsRequired: 0, color: 'bg-gray-100 text-gray-800', benefits: ['Basic review features', 'Community access'] },
    { name: 'Food Explorer', icon: '🔍', pointsRequired: 50, color: 'bg-blue-100 text-blue-800', benefits: ['Photo uploads in reviews', 'Enhanced profile'] },
    { name: 'Food Critic', icon: '📝', pointsRequired: 100, color: 'bg-green-100 text-green-800', benefits: ['TikTok links in reviews', 'Priority support'] },
    { name: 'Elite Critic', icon: '⭐', pointsRequired: 200, color: 'bg-purple-100 text-purple-800', benefits: ['Featured review priority', 'Exclusive events'] },
    { name: 'Master Foodie', icon: '👑', pointsRequired: 500, color: 'bg-yellow-100 text-yellow-800', benefits: ['Early access to features', 'VIP status', 'Special rewards'] }
  ];

  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchRecentActivities();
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

  const fetchRecentActivities = async () => {
    // Mock recent activities - in a real app this would come from a database
    const mockActivities: RecentActivity[] = [
      { id: '1', action: 'Left a review for Spice Route', points: 10, timestamp: '2 hours ago', icon: Star },
      { id: '2', action: 'Added 3 photos to review', points: 15, timestamp: '1 day ago', icon: Camera },
      { id: '3', action: 'Shared TikTok video', points: 15, timestamp: '2 days ago', icon: Video },
      { id: '4', action: 'Review got 5 likes', points: 15, timestamp: '3 days ago', icon: Trophy },
      { id: '5', action: 'Added new restaurant', points: 25, timestamp: '1 week ago', icon: Target }
    ];
    setRecentActivities(mockActivities);
  };

  const getCurrentLevelIndex = () => {
    if (!profile) return 0;
    const idx = levels.findIndex(level => level.name === profile.current_level);
    return idx === -1 ? 0 : idx;
  };

  const getNextLevel = () => {
    const currentIndex = getCurrentLevelIndex();
    return currentIndex < levels.length - 1 ? levels[currentIndex + 1] : null;
  };

  const getProgressToNextLevel = () => {
    if (!profile) return 0;
    const currentIndex = getCurrentLevelIndex();
    const nextLevel = getNextLevel();
    
    if (!nextLevel) return 100;
    
    const currentLevelPoints = levels[currentIndex].pointsRequired;
    const nextLevelPoints = nextLevel.pointsRequired;
    const progress = ((profile.level_points - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100;
    
    return Math.min(Math.max(progress, 0), 100);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to view your foodie level</h2>
            <Link to="/auth">
              <Button>Sign In</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const nextLevel = getNextLevel();
  const progress = getProgressToNextLevel();
  const pointsToNext = nextLevel ? nextLevel.pointsRequired - (profile?.level_points || 0) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex min-h-screen">
        <DashboardSidebar 
          userType="reviewer" 
          collapsed={sidebarCollapsed}
        />
        
        <div className="flex-1 overflow-hidden">
          <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-lg font-semibold">Foodie Levels</h1>
            <div></div>
          </div>

          <div className="p-4 lg:p-6 space-y-6">
            {/* Gamification Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Current Level Progress */}
              {loading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-48 bg-gray-200 rounded"></div>
                </div>
              ) : profile ? (
                <LevelProgressCard
                  currentLevel={profile.current_level}
                  levelPoints={profile.level_points}
                  nextLevel={nextLevel}
                  progress={progress}
                  pointsToNext={pointsToNext}
                />
              ) : null}

              {/* Recent Activities */}
              <RecentActivityCard activities={recentActivities} />
            </div>

            {/* All Levels */}
            <Card className="animate-fade-in">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-blue-500" />
                  All Foodie Levels
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {levels.map((level, index) => {
                    const isUnlocked = profile && profile.level_points >= level.pointsRequired;
                    const isCurrent = profile?.current_level === level.name;
                    
                    return (
                      <Card 
                        key={level.name}
                        className={`${
                          isCurrent ? 'border-green-500 bg-green-50 animate-pulse' : 
                          isUnlocked ? 'border-gray-300' : 'border-gray-200 opacity-75'
                        } hover:shadow-md transition-all duration-200 hover-scale`}
                      >
                        <CardContent className="p-4 text-center">
                          <div className="text-3xl mb-2 animate-bounce">
                            {isUnlocked ? level.icon : '🔒'}
                          </div>
                          <h3 className={`font-semibold ${isCurrent ? 'text-green-900' : 'text-gray-900'}`}>
                            {level.name}
                            {isCurrent && <Badge className="ml-2 bg-green-600 text-xs">Current</Badge>}
                          </h3>
                          <p className="text-xs text-gray-600 mb-3">
                            {level.pointsRequired} XP required
                          </p>
                          <div className="space-y-1">
                            {level.benefits.map((benefit, idx) => (
                              <p key={idx} className="text-xs text-gray-600 flex items-center justify-center gap-1">
                                <Star className="h-2 w-2 text-yellow-500" />
                                {benefit}
                              </p>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* How to Earn XP - Enhanced with animations */}
            <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 animate-fade-in">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-800">
                  <Target className="h-5 w-5" />
                  How to Earn XP
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { icon: Star, title: 'Write a Review', points: '+10 XP', color: 'blue' },
                    { icon: Camera, title: 'Upload Photos', points: '+5 XP each', color: 'green' },
                    { icon: Video, title: 'Add TikTok Video', points: '+15 XP', color: 'purple' },
                    { icon: Trophy, title: 'Get Review Likes', points: '+3 XP each', color: 'yellow' }
                  ].map((item, index) => (
                    <div key={index} className={`flex items-center gap-3 p-4 bg-${item.color}-50 rounded-lg border border-${item.color}-200 hover:shadow-md transition-all duration-200 hover-scale animate-fade-in`}>
                      <item.icon className={`h-6 w-6 text-${item.color}-600`} />
                      <div>
                        <p className="font-medium">{item.title}</p>
                        <p className={`text-sm text-${item.color}-600`}>{item.points}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodieLevels;
