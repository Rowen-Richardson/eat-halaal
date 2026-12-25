
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Shield, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

interface DashboardHeaderProps {
  user: any;
  isAdmin: boolean;
}

interface Profile {
  full_name: string | null;
  first_name: string | null;
  surname: string | null;
  avatar_url: string | null;
  current_level: string | null;
  level_points: number | null;
}

const DashboardHeader = ({ user, isAdmin }: DashboardHeaderProps) => {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, first_name, surname, avatar_url, current_level, level_points')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const getLevelBadgeColor = (level: string) => {
    const colors = {
      'Foodie': 'bg-gray-100 text-gray-800',
      'Food Explorer': 'bg-blue-100 text-blue-800',
      'Food Critic': 'bg-green-100 text-green-800',
      'Elite Critic': 'bg-purple-100 text-purple-800',
      'Master Foodie': 'bg-yellow-100 text-yellow-800'
    };
    return colors[level as keyof typeof colors] || colors['Foodie'];
  };

  const getDisplayName = () => {
    if (profile?.first_name && profile?.surname) {
      return `${profile.first_name} ${profile.surname}`;
    }
    if (profile?.full_name) {
      return profile.full_name;
    }
    return 'Food Lover';
  };

  const getAvatarFallback = () => {
    if (profile?.first_name) {
      return profile.first_name.charAt(0);
    }
    if (profile?.full_name) {
      return profile.full_name.charAt(0);
    }
    return user.email?.charAt(0) || '👤';
  };

  return (
    <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={profile?.avatar_url || ''} alt={getDisplayName()} />
              <AvatarFallback className="text-lg">
                {getAvatarFallback()}
              </AvatarFallback>
            </Avatar>
            
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Welcome back, {getDisplayName()}! 👋
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={getLevelBadgeColor(profile?.current_level || 'Foodie')}>
                  {profile?.current_level || 'Foodie'} • {profile?.level_points || 0} XP
                </Badge>
                {isAdmin && (
                  <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
                    <Shield className="h-3 w-3" />
                    Admin
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/profile-settings">
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Profile Settings
              </Button>
            </Link>
            {isAdmin && (
              <Link to="/admin-dashboard">
                <Button className="bg-green-600 hover:bg-green-700" size="sm">
                  <Shield className="h-4 w-4 mr-2" />
                  Admin Panel
                </Button>
                </Link>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DashboardHeader;
