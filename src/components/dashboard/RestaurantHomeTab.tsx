
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Eye, 
  Star, 
  TrendingUp, 
  Users, 
  Megaphone,
  Store,
  Menu,
  ExternalLink,
  Calendar
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface RestaurantHomeTabProps {
  restaurant: any;
}

const RestaurantHomeTab = ({ restaurant }: RestaurantHomeTabProps) => {
  const [analytics, setAnalytics] = useState({
    viewsThisMonth: 0,
    uniqueVisitors: 0,
    mostViewedDish: 'Loading...',
    activePromotion: null
  });

  useEffect(() => {
    if (restaurant?.id) {
      fetchAnalytics();
    }
  }, [restaurant?.id]);

  const fetchAnalytics = async () => {
    try {
      // Get views this month
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const { data: analyticsData } = await supabase
        .from('spot_analytics')
        .select('views, profile_visits')
        .eq('restaurant_id', restaurant.id)
        .gte('date', startOfMonth.toISOString());

      const totalViews = analyticsData?.reduce((sum, day) => sum + (day.views || 0), 0) || 0;
      const totalVisitors = analyticsData?.reduce((sum, day) => sum + (day.profile_visits || 0), 0) || 0;

      // Get most viewed dish (placeholder for now)
      const mostViewed = 'Butter Chicken'; // This would come from menu analytics

      setAnalytics({
        viewsThisMonth: totalViews,
        uniqueVisitors: totalVisitors,
        mostViewedDish: mostViewed,
        activePromotion: null // Would fetch from promotions table
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Views This Month</p>
                <p className="text-2xl font-bold text-blue-600">{analytics.viewsThisMonth}</p>
              </div>
              <Eye className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Average Rating</p>
                <p className="text-2xl font-bold text-yellow-600">{restaurant?.average_rating?.toFixed(1) || '0.0'}</p>
              </div>
              <Star className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Most Viewed Dish</p>
                <p className="text-lg font-bold text-green-600">{analytics.mostViewedDish}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Unique Visitors</p>
                <p className="text-2xl font-bold text-purple-600">{analytics.uniqueVisitors}</p>
              </div>
              <Users className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Promotion Card */}
      {analytics.activePromotion && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <Megaphone className="h-5 w-5" />
              Active Promotion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-orange-700">Your current promotion is running successfully!</p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button className="w-full justify-start" variant="default">
                <Store className="h-4 w-4 mr-2" />
                Edit Restaurant Profile
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Menu className="h-4 w-4 mr-2" />
                Manage Menu Items
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <ExternalLink className="h-4 w-4 mr-2" />
                View Your Public Page
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Subscription Status */}
        <Card>
          <CardHeader>
            <CardTitle>Subscription Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Badge variant="outline" className="w-full justify-center py-2 text-sm">
                {restaurant?.subscription_tier?.toUpperCase() || 'BASIC'} Plan
              </Badge>
              <div className="text-center text-sm text-gray-600">
                {restaurant?.subscription_tier === 'basic' && (
                  <p>Upgrade to unlock more features</p>
                )}
              </div>
              <Button variant="outline" className="w-full">
                Upgrade Plan
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-sm text-gray-600">Profile viewed 12 times today</span>
              <span className="text-xs text-gray-500">2 hours ago</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-sm text-gray-600">New review received (4 stars)</span>
              <span className="text-xs text-gray-500">5 hours ago</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-600">Menu updated successfully</span>
              <span className="text-xs text-gray-500">1 day ago</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RestaurantHomeTab;
