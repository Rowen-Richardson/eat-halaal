
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Header from '@/components/Header';
import RestaurantDashboardTabs from '@/components/dashboard/RestaurantDashboardTabs';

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

const RestaurantManagementDashboard = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    if (id && user) {
      checkAccessAndFetchRestaurant();
    }
  }, [id, user]);

  const checkAccessAndFetchRestaurant = async () => {
    try {
      // Check if user has access to this restaurant
      const { data: accessData, error: accessError } = await supabase
        .rpc('can_access_restaurant_dashboard', {
          _user_id: user?.id,
          _restaurant_id: id
        });

      if (accessError) {
        console.error('Access check error:', accessError);
        setHasAccess(false);
        setLoading(false);
        return;
      }

      setHasAccess(accessData);

      if (accessData) {
        // Fetch restaurant details
        const { data: restaurantData, error: restaurantError } = await supabase
          .from('spots')
          .select('*')
          .eq('id', id)
          .single();

        if (restaurantError) {
          console.error('Restaurant fetch error:', restaurantError);
        } else {
          setRestaurant(restaurantData);
        }
      }
    } catch (error) {
      console.error('Error in checkAccessAndFetchRestaurant:', error);
      setHasAccess(false);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  if (!hasAccess || !restaurant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-4">
              You don't have permission to manage this restaurant or it doesn't exist.
            </p>
            <Button onClick={() => navigate('/restaurant-dashboard')}>
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate('/restaurant-dashboard')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{restaurant.name}</h1>
              <p className="text-gray-600">{restaurant.address}, {restaurant.city}</p>
            </div>
            <div className="flex gap-2">
              {restaurant.is_verified && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  Verified
                </span>
              )}
              {restaurant.is_halaal_certified && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Halaal Certified
                </span>
              )}
            </div>
          </div>
        </div>

        <RestaurantDashboardTabs restaurant={restaurant} />
      </div>
    </div>
  );
};

export default RestaurantManagementDashboard;
