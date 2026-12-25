import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useSubscription } from '@/hooks/useSubscription';
import AnalyticsChart from '@/components/AnalyticsChart';
import QuickStatsCard from '@/components/dashboard/QuickStatsCard';
import { 
  BarChart3, 
  TrendingUp, 
  Eye, 
  MousePointer, 
  Phone, 
  MapPin, 
  Menu,
  Calendar,
  Download,
  Share
} from 'lucide-react';
import { Link } from 'react-router-dom';

const RestaurantAnalytics = () => {
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [analyticsRange, setAnalyticsRange] = useState('30');
  
  const { hasFeature } = useSubscription();
  const { data: analyticsData, loading: analyticsLoading } = useAnalytics(
    restaurant?.id || '', 
    parseInt(analyticsRange)
  );

  useEffect(() => {
    if (user) {
      fetchRestaurantData();
    }
  }, [user]);

  const fetchRestaurantData = async () => {
    if (!user?.id) return;

    try {
      // Check for claimed restaurant first
      const { data: claimData } = await supabase
        .from('claims')
        .select('*, spots(*)')
        .eq('user_id', user.id)
        .eq('status', 'approved')
        .maybeSingle();

      if (claimData) {
        setRestaurant(claimData.spots);
        return;
      }

      // Otherwise check owned restaurant
      const { data: restaurantData } = await supabase
        .from('spots_with_verification')
        .select('*')
        .eq('claimed_by', user.id)
        .maybeSingle();

      if (restaurantData) {
        setRestaurant(restaurantData);
      }
    } catch (error) {
      console.error('Error fetching restaurant data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTotalViews = () => {
    if (!analyticsData || analyticsData.length === 0) return 0;
    return analyticsData.reduce((sum, day) => sum + day.views, 0);
  };

  const getTotalEngagement = () => {
    if (!analyticsData || analyticsData.length === 0) return 0;
    return analyticsData.reduce((sum, day) => 
      sum + day.profile_visits + day.menu_views + day.contact_clicks + 
      day.website_clicks + day.phone_clicks + day.direction_clicks, 0
    );
  };

  const getEngagementRate = () => {
    const views = getTotalViews();
    const engagement = getTotalEngagement();
    return views > 0 ? ((engagement / views) * 100).toFixed(1) : '0.0';
  };

  const getMostPopularAction = () => {
    if (!analyticsData || analyticsData.length === 0) return 'Profile Views';
    
    const totals = analyticsData.reduce((acc, day) => ({
      profile_visits: acc.profile_visits + day.profile_visits,
      menu_views: acc.menu_views + day.menu_views,
      contact_clicks: acc.contact_clicks + day.contact_clicks,
      phone_clicks: acc.phone_clicks + day.phone_clicks,
      direction_clicks: acc.direction_clicks + day.direction_clicks
    }), {
      profile_visits: 0,
      menu_views: 0,
      contact_clicks: 0,
      phone_clicks: 0,
      direction_clicks: 0
    });

    const max = Math.max(...Object.values(totals));
    const action = Object.entries(totals).find(([_, value]) => value === max);
    
    const actionLabels: Record<string, string> = {
      profile_visits: 'Profile Views',
      menu_views: 'Menu Views', 
      contact_clicks: 'Contact Clicks',
      phone_clicks: 'Phone Calls',
      direction_clicks: 'Directions'
    };

    return action ? actionLabels[action[0]] : 'Profile Views';
  };

  if (!user || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No Restaurant Found</h2>
            <p className="text-gray-600 mb-6">You need a verified restaurant to access analytics.</p>
            <Link to="/restaurant-dashboard">
              <Button>Go to Dashboard</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Check if user has analytics access
  if (!hasFeature('hasAdvancedAnalytics')) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        
        <div className="flex">
          <DashboardSidebar userType="restaurant" collapsed={sidebarCollapsed} />
          
          <div className="flex-1 overflow-hidden">
            <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              <h1 className="text-lg font-semibold">Analytics</h1>
              <div></div>
            </div>

            <div className="p-6">
              <Card className="max-w-2xl mx-auto">
                <CardContent className="p-8 text-center">
                  <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Advanced Analytics</h2>
                  <p className="text-gray-600 mb-6">
                    Upgrade to <Badge className="bg-orange-100 text-orange-800">Sizzlin'</Badge> or{' '}
                    <Badge className="bg-red-100 text-red-800">Super Hot</Badge> to access detailed analytics and insights.
                  </p>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Eye className="h-4 w-4" />
                        <span>Detailed view tracking</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MousePointer className="h-4 w-4" />
                        <span>Engagement metrics</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4" />
                        <span>Performance trends</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>Historical data</span>
                      </div>
                    </div>
                    <Link to="/restaurant-dashboard">
                      <Button className="bg-green-600 hover:bg-green-700">
                        Upgrade Subscription
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex">
        <DashboardSidebar userType="restaurant" collapsed={sidebarCollapsed} />
        
        <div className="flex-1 overflow-hidden">
          {/* Mobile Header */}
          <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-lg font-semibold">Analytics</h1>
            <div></div>
          </div>

          <div className="p-6 space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
                <p className="text-gray-600 mt-1">Track your restaurant's performance and engagement</p>
              </div>
              
              <div className="flex items-center gap-3">
                <Select value={analyticsRange} onValueChange={setAnalyticsRange}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">Last 7 days</SelectItem>
                    <SelectItem value="30">Last 30 days</SelectItem>
                    <SelectItem value="90">Last 90 days</SelectItem>
                  </SelectContent>
                </Select>
                
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
                
                <Button variant="outline" size="sm">
                  <Share className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <QuickStatsCard
                title="Total Views"
                value={getTotalViews()}
                change="+12%"
                changeType="positive"
                icon={Eye}
                iconColor="text-blue-600"
                loading={analyticsLoading}
              />
              
              <QuickStatsCard
                title="Total Engagement"
                value={getTotalEngagement()}
                change="+8%"
                changeType="positive"
                icon={MousePointer}
                iconColor="text-green-600"
                loading={analyticsLoading}
              />
              
              <QuickStatsCard
                title="Engagement Rate"
                value={`${getEngagementRate()}%`}
                change="+2.1%"
                changeType="positive"
                icon={TrendingUp}
                iconColor="text-purple-600"
                loading={analyticsLoading}
              />
              
              <QuickStatsCard
                title="Top Action"
                value={getMostPopularAction()}
                icon={MapPin}
                iconColor="text-orange-600"
                loading={analyticsLoading}
              />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AnalyticsChart
                data={analyticsData}
                type="line"
                title="Daily Views"
                dataKey="views"
                color="#3b82f6"
              />
              
              <AnalyticsChart
                data={analyticsData}
                type="bar"
                title="Profile Visits"
                dataKey="profile_visits"
                color="#10b981"
              />
              
              <AnalyticsChart
                data={analyticsData}
                type="line"
                title="Menu Views"
                dataKey="menu_views"
                color="#f59e0b"
              />
              
              <AnalyticsChart
                data={analyticsData}
                type="bar"
                title="Contact Actions"
                dataKey="contact_clicks"
                color="#ef4444"
              />
            </div>

            {/* Additional Metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AnalyticsChart
                data={analyticsData}
                type="bar"
                title="Phone Clicks"
                dataKey="phone_clicks"
                color="#8b5cf6"
              />
              
              <AnalyticsChart
                data={analyticsData}
                type="line"
                title="Direction Requests"
                dataKey="direction_clicks"
                color="#06b6d4"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantAnalytics;
