
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Home, 
  Store, 
  Menu, 
  Megaphone, 
  MessageSquare, 
  BarChart3, 
  Users, 
  CreditCard, 
  Settings,
  Eye,
  Star,
  TrendingUp,
  Calendar
} from 'lucide-react';
import AnalyticsChart from '@/components/AnalyticsChart';
import MenuTab from '@/components/dashboard/MenuTab';
import ReviewsTab from '@/components/dashboard/ReviewsTab';
import StaffTab from '@/components/dashboard/StaffTab';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  province: string;
  phone: string;
  email: string;
  website: string;
  restaurant_type: string;
  cuisine_type: string;
  price_range: string;
  is_verified: boolean;
  is_halaal_certified: boolean;
  average_rating: number;
  total_reviews: number;
  opening_hours: any;
  claim_status: string;
  owner_id: string;
  subscription_tier: string;
}

interface RestaurantTabsSectionProps {
  restaurant: Restaurant;
  hasFeature: (feature: string) => boolean;
  analyticsRange: string;
  setAnalyticsRange: (value: string) => void;
  analyticsData: any[];
  receipts: any[];
}

const RestaurantTabsSection = ({ 
  restaurant, 
  hasFeature, 
  analyticsRange, 
  setAnalyticsRange, 
  analyticsData, 
  receipts 
}: RestaurantTabsSectionProps) => {
  const [activeTab, setActiveTab] = useState('home');

  const monthlyViews = analyticsData.reduce((sum, day) => sum + day.views, 0);
  const avgRating = restaurant.average_rating;
  const totalReviews = restaurant.total_reviews;
  const mostViewedDish = "Butter Chicken"; // This would come from menu analytics

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
      <TabsList className="grid w-full grid-cols-9">
        <TabsTrigger value="home" className="flex items-center gap-1">
          <Home className="h-4 w-4" />
          <span className="hidden sm:inline">Home</span>
        </TabsTrigger>
        <TabsTrigger value="restaurant" className="flex items-center gap-1">
          <Store className="h-4 w-4" />
          <span className="hidden sm:inline">My Restaurant</span>
        </TabsTrigger>
        <TabsTrigger value="menu" className="flex items-center gap-1">
          <Menu className="h-4 w-4" />
          <span className="hidden sm:inline">Menu</span>
        </TabsTrigger>
        <TabsTrigger value="promotions" className="flex items-center gap-1">
          <Megaphone className="h-4 w-4" />
          <span className="hidden sm:inline">Promotions</span>
        </TabsTrigger>
        <TabsTrigger value="reviews" className="flex items-center gap-1">
          <MessageSquare className="h-4 w-4" />
          <span className="hidden sm:inline">Reviews</span>
        </TabsTrigger>
        <TabsTrigger value="analytics" className="flex items-center gap-1">
          <BarChart3 className="h-4 w-4" />
          <span className="hidden sm:inline">Analytics</span>
        </TabsTrigger>
        <TabsTrigger value="staff" className="flex items-center gap-1">
          <Users className="h-4 w-4" />
          <span className="hidden sm:inline">Staff</span>
        </TabsTrigger>
        <TabsTrigger value="payments" className="flex items-center gap-1">
          <CreditCard className="h-4 w-4" />
          <span className="hidden sm:inline">Payments</span>
        </TabsTrigger>
        <TabsTrigger value="settings" className="flex items-center gap-1">
          <Settings className="h-4 w-4" />
          <span className="hidden sm:inline">Settings</span>
        </TabsTrigger>
      </TabsList>

      {/* Home Tab */}
      <TabsContent value="home" className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Eye className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold text-blue-600">{monthlyViews}</p>
                  <p className="text-sm text-gray-600">Views This Month</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Star className="h-8 w-8 text-yellow-600" />
                <div>
                  <p className="text-2xl font-bold text-yellow-600">{avgRating.toFixed(1)}</p>
                  <p className="text-sm text-gray-600">Average Rating</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <TrendingUp className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-lg font-bold text-green-600">{mostViewedDish}</p>
                  <p className="text-sm text-gray-600">Most Viewed Dish</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <MessageSquare className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-2xl font-bold text-purple-600">{totalReviews}</p>
                  <p className="text-sm text-gray-600">Total Reviews</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full justify-start" onClick={() => setActiveTab('restaurant')}>
                  <Store className="h-4 w-4 mr-2" />
                  Edit Restaurant Profile
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => setActiveTab('menu')}>
                  <Menu className="h-4 w-4 mr-2" />
                  Manage Menu
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Eye className="h-4 w-4 mr-2" />
                  View Public Page
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Subscription Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Badge variant="outline" className="w-full justify-center py-2">
                  {restaurant.subscription_tier} Plan
                </Badge>
                <Button variant="outline" className="w-full">
                  Upgrade Plan
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* My Restaurant Tab */}
      <TabsContent value="restaurant" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Restaurant Profile</CardTitle>
            <p className="text-gray-600">Edit your restaurant information and settings</p>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Restaurant profile editing interface will be implemented here.</p>
            <Button className="mt-4">Edit Profile</Button>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Menu Tab */}
      <TabsContent value="menu" className="space-y-6">
        <MenuTab restaurantId={restaurant.id} />
      </TabsContent>

      {/* Promotions Tab */}
      <TabsContent value="promotions" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Promotions</CardTitle>
            <p className="text-gray-600">Create and manage your restaurant promotions</p>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Promotions management interface will be implemented here.</p>
            <Button className="mt-4">Create Promotion</Button>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Reviews Tab */}
      <TabsContent value="reviews" className="space-y-6">
        <ReviewsTab restaurantId={restaurant.id} />
      </TabsContent>

      {/* Analytics Tab */}
      <TabsContent value="analytics" className="space-y-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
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
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AnalyticsChart
            data={analyticsData}
            type="line"
            title="Daily Views"
            dataKey="views"
            color="#22c55e"
          />
          <AnalyticsChart
            data={analyticsData}
            type="bar"
            title="Profile Visits"
            dataKey="profile_visits"
            color="#3b82f6"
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
            title="Contact Clicks"
            dataKey="contact_clicks"
            color="#ef4444"
          />
        </div>
      </TabsContent>

      {/* Staff Tab */}
      <TabsContent value="staff" className="space-y-6">
        <StaffTab restaurantId={restaurant.id} />
      </TabsContent>

      {/* Payments Tab */}
      <TabsContent value="payments" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Payments & Subscriptions</CardTitle>
            <p className="text-gray-600">Manage your subscription and view payment history</p>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Payment management interface will be implemented here.</p>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Settings Tab */}
      <TabsContent value="settings" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Restaurant Settings</CardTitle>
            <p className="text-gray-600">Configure your restaurant preferences and integrations</p>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Settings interface will be implemented here.</p>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
};

export default RestaurantTabsSection;
