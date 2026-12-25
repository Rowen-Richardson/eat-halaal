import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import ActivityFeed from '@/components/dashboard/ActivityFeed';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Menu, Plus, Award, Dice6, MapPin, Trophy } from 'lucide-react';

interface Profile {
  first_name: string | null;
  surname: string | null;
  full_name: string | null;
  current_level: string;
  level_points: number;
  review_count: number;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (user) {
      fetchUserRoles();
      fetchProfile();
    }
  }, [user]);

  const fetchUserRoles = async () => {
    try {
      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user?.id);

      const roles = data?.map(r => r.role) || [];
      setUserRoles(roles);
    } catch (error) {
      console.error('Error fetching user roles:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('first_name, surname, full_name, current_level, level_points, review_count')
        .eq('id', user?.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching profile:', error);
        return;
      }
      
      if (data) {
        setProfile(data);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const levels = [
    { name: 'Foodie', pointsRequired: 0, color: 'bg-gray-100 text-gray-800' },
    { name: 'Food Explorer', pointsRequired: 50, color: 'bg-blue-100 text-blue-800' },
    { name: 'Food Critic', pointsRequired: 100, color: 'bg-green-100 text-green-800' },
    { name: 'Elite Critic', pointsRequired: 200, color: 'bg-purple-100 text-purple-800' },
    { name: 'Master Foodie', pointsRequired: 500, color: 'bg-yellow-100 text-yellow-800' }
  ];

  const getCurrentLevelProgress = () => {
    if (!profile) return { progress: 0, nextLevel: null, pointsToNext: 0 };
    
    const currentIndex = levels.findIndex(level => level.name === profile.current_level);
    const nextLevel = currentIndex < levels.length - 1 ? levels[currentIndex + 1] : null;
    
    if (!nextLevel) return { progress: 100, nextLevel: null, pointsToNext: 0 };
    
    const currentLevelPoints = levels[currentIndex].pointsRequired;
    const nextLevelPoints = nextLevel.pointsRequired;
    const progress = ((profile.level_points - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100;
    
    return {
      progress: Math.min(Math.max(progress, 0), 100),
      nextLevel,
      pointsToNext: nextLevelPoints - profile.level_points
    };
  };

  const isProfileIncomplete = !profile?.first_name || !profile?.surname;

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to view your dashboard</h2>
            <Link to="/auth">
              <Button>Sign In</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  const levelProgress = getCurrentLevelProgress();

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
            <h1 className="text-lg font-semibold">Dashboard</h1>
            <div></div>
          </div>

          <div className="p-4 lg:p-6 space-y-6">
            {/* Welcome Header */}
            <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
              {isProfileIncomplete ? (
                <>
                  <h1 className="text-xl lg:text-2xl font-bold text-gray-900 mb-2">
                    Welcome back! 👋
                  </h1>
                  <p className="text-gray-600">
                    Please update your profile to get started!
                  </p>
                </>
              ) : (
                <>
                  <h1 className="text-xl lg:text-2xl font-bold text-gray-900 mb-2">
                    Welcome back, {profile?.first_name} {profile?.surname}! 👋
                  </h1>
                  <p className="text-gray-600">
                    Ready to discover amazing halaal restaurants and share your experiences?
                  </p>
                </>
              )}
            </div>

            {/* Main Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Expanded Foodie Level Progress */}
              <Card className="border-green-200 bg-gradient-to-br from-green-50 to-green-100">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-800">
                    <Trophy className="h-5 w-5" />
                    Foodie Level Progress
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Badge className={levels.find(l => l.name === profile?.current_level)?.color || 'bg-gray-100'}>
                        {profile?.current_level || 'Foodie'}
                      </Badge>
                      <p className="text-sm text-green-700 mt-1">{profile?.level_points || 0} XP total</p>
                    </div>
                    {levelProgress.nextLevel && (
                      <div className="text-right">
                        <p className="text-sm font-medium text-green-800">Next: {levelProgress.nextLevel.name}</p>
                        <p className="text-xs text-green-600">{levelProgress.pointsToNext} XP to go</p>
                      </div>
                    )}
                  </div>
                  
                  {levelProgress.nextLevel && (
                    <div className="space-y-2">
                      <Progress value={levelProgress.progress} className="h-3" />
                      <p className="text-sm text-center text-green-700">
                        {Math.ceil(levelProgress.pointsToNext / 10)} more reviews to level up!
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Quick Add Restaurant */}
              <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-blue-800">
                    <Plus className="h-5 w-5" />
                    Quick Add Restaurant
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-blue-700">
                    Know a great halaal spot that's not listed? Add it to help the community!
                  </p>
                  <Link to="/add-restaurant">
                    <Button className="w-full bg-blue-600 hover:bg-blue-700">
                      <MapPin className="h-4 w-4 mr-2" />
                      Add New Restaurant
                    </Button>
                  </Link>
                  <div className="text-xs text-center text-blue-600">
                    💡 Earn 25 XP for each restaurant you add!
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Discovery Tools */}
            <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-purple-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-800">
                  <Award className="h-5 w-5" />
                  Discovery Tools
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col gap-2 border-purple-300 hover:bg-purple-100"
                  >
                    <MapPin className="h-6 w-6 text-purple-600" />
                    <span className="font-medium">New Table for Foodie</span>
                    <span className="text-xs text-purple-600">Discover nearby gems</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col gap-2 border-purple-300 hover:bg-purple-100"
                  >
                    <Dice6 className="h-6 w-6 text-purple-600" />
                    <span className="font-medium">Foodie Roulette</span>
                    <span className="text-xs text-purple-600">Random restaurant picker</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Activity Feed */}
            <ActivityFeed />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
