
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import RestaurantOverview from '@/components/dashboard/RestaurantOverview';
import { useSubscription } from '@/hooks/useSubscription';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Menu, Plus, Search, Building } from 'lucide-react';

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
  listing_status: string;
  claimed_by: string;
  subscription_tier: string;
}

interface RestaurantClaim {
  id: string;
  spot_id: string;
  status: string;
  created_at: string;
  restaurants?: {
    id: string;
    name: string;
    address: string;
    city: string;
  };
}

const RestaurantOwnerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ownedRestaurants, setOwnedRestaurants] = useState<Restaurant[]>([]);
  const [pendingClaims, setPendingClaims] = useState<RestaurantClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { subscription } = useSubscription();

  useEffect(() => {
    if (user) {
      fetchRestaurantsAndClaims();
    }
  }, [user]);

  const fetchRestaurantsAndClaims = async () => {
    try {
      // Fetch owned spots (verified claims)
      const { data: restaurants, error: restaurantsError } = await supabase
        .from('spots_with_verification')
        .select('*')
        .eq('claimed_by', user?.id)
        .eq('listing_status', 'verified');

      if (restaurantsError) {
        console.error('Error fetching restaurants:', restaurantsError);
      } else {
        setOwnedRestaurants(restaurants || []);
      }

      // Fetch pending claims
      const { data: claims, error: claimsError } = await supabase
        .from('claims')
        .select(`
          *,
          restaurants:spot_id (
            id,
            name,
            address,
            city
          )
        `)
        .eq('user_id', user?.id)
        .eq('status', 'pending');

      if (claimsError) {
        console.error('Error fetching claims:', claimsError);
      } else {
        setPendingClaims(claims || []);
      }
    } catch (error) {
      console.error('Error in fetchRestaurantsAndClaims:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to view your restaurant dashboard</h2>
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

  // If user has no restaurants and no pending claims, show getting started guide
  if (ownedRestaurants.length === 0 && pendingClaims.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-8">
            <Building className="h-16 w-16 text-green-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Restaurant Management</h1>
            <p className="text-gray-600 text-lg">
              To access your restaurant dashboard, you need to either add a new restaurant or claim an existing one.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="text-center">
                <Plus className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <CardTitle className="text-xl">Add New Restaurant</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600 mb-6">
                  Add your restaurant to our platform and start managing your online presence.
                </p>
                <Button 
                  onClick={() => navigate('/add-restaurant')}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Add Restaurant
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="text-center">
                <Search className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <CardTitle className="text-xl">Claim Existing Restaurant</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600 mb-6">
                  Find and claim your restaurant if it's already listed on our platform.
                </p>
                <Button 
                  onClick={() => navigate('/claim-restaurant-search')}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  Search & Claim
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="mt-12 bg-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-4">What happens after I claim a restaurant?</h3>
            <div className="space-y-2 text-blue-700">
              <p>• Submit required documentation (Halaal certificate, proof of ownership)</p>
              <p>• Our team reviews your claim within 2-3 business days</p>
              <p>• Once approved, you'll gain full access to the restaurant dashboard</p>
              <p>• Start with our Basic plan including menu management and analytics</p>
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
        <DashboardSidebar 
          userType="restaurant" 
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
            <h1 className="text-lg font-semibold">Restaurant Dashboard</h1>
            <div></div>
          </div>

          <div className="p-6">
            <RestaurantOverview 
              pendingClaims={pendingClaims}
              ownedRestaurants={ownedRestaurants}
              subscription={subscription}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantOwnerDashboard;
