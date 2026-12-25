import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import RestaurantCard from '@/components/RestaurantCard';
import AdvancedSearch from '@/components/AdvancedSearch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Shield, ArrowLeft } from 'lucide-react';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  province: string;
  cuisine_type: string;
  restaurant_type: 'casual_dining' | 'fast_food' | 'fine_dining' | 'takeaway' | 'cafe' | 'bakery' | 'food_truck';
  price_range: string;
  average_rating: number;
  total_reviews: number;
  is_halaal_certified: boolean;
  is_verified: boolean;
  claim_status: string;
  owner_id?: string;
  phone: string;
  email: string;
  website: string;
  certification_body?: string;
  halaal_certificate_url?: string;
}

interface SearchFilters {
  searchTerm: string;
  city: string;
  cuisineType: string;
  restaurantType: string;
  priceRange: string;
  isHalaalCertified: boolean;
  isVerified: boolean;
  minRating: number;
}

const ClaimRestaurantSearch = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({
    searchTerm: '',
    city: '',
    cuisineType: '',
    restaurantType: '',
    priceRange: '',
    isHalaalCertified: false,
    isVerified: false,
    minRating: 0
  });

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    // Load unclaimed restaurants by default
    fetchUnclaimedRestaurants();
  }, [user, navigate]);

  const fetchUnclaimedRestaurants = async (searchFilters?: SearchFilters) => {
    setLoading(true);
    try {
      let query = supabase
        .from('spots')
        .select('*')
        .eq('is_active', true);
      
      console.log('Fetching unclaimed restaurants...');

      const activeFilters = searchFilters || filters;

      console.log('Search filters for claim page:', activeFilters);

      // Apply filters
      if (activeFilters.searchTerm) {
        query = query.or(`name.ilike.%${activeFilters.searchTerm}%,description.ilike.%${activeFilters.searchTerm}%,cuisine_type.ilike.%${activeFilters.searchTerm}%`);
      }

      if (activeFilters.city) {
        query = query.eq('city', activeFilters.city);
      }

      if (activeFilters.cuisineType) {
        query = query.eq('cuisine_type', activeFilters.cuisineType);
      }

      if (activeFilters.restaurantType) {
        query = query.eq('restaurant_type', activeFilters.restaurantType as Restaurant['restaurant_type']);
      }

      if (activeFilters.priceRange) {
        query = query.eq('price_range', activeFilters.priceRange);
      }

      if (activeFilters.isHalaalCertified) {
        query = query.eq('is_halaal_certified', true);
      }

      if (activeFilters.isVerified) {
        query = query.eq('is_verified', true);
      }

      if (activeFilters.minRating > 0) {
        query = query.gte('average_rating', activeFilters.minRating);
      }

      const { data, error } = await query.order('average_rating', { ascending: false });

      if (error) throw error;
      
      console.log('Raw data from database:', data);
      
      // Filter to only show restaurants that can be claimed
      // This includes: unclaimed, rejected, or those without proper owner assignment
      const unclaimedRestaurants = (data || []).filter(restaurant => 
        restaurant.claim_status === 'unclaimed' || 
        restaurant.claim_status === 'rejected' ||
        (!restaurant.owner_id && !['verified', 'approved', 'pending'].includes(restaurant.claim_status))
      );
      
      console.log('Filtered unclaimed restaurants:', unclaimedRestaurants);
      console.log('Restaurants with rejected status:', unclaimedRestaurants.filter(r => r.claim_status === 'rejected'));
      
      setRestaurants(unclaimedRestaurants);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (newFilters: SearchFilters) => {
    setFilters(newFilters);
    fetchUnclaimedRestaurants(newFilters);
  };

  const handleQuickSearch = () => {
    const quickFilters = { ...filters, searchTerm: quickSearch };
    setFilters(quickFilters);
    fetchUnclaimedRestaurants(quickFilters);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleQuickSearch();
    }
  };

  const handleClaimClick = (restaurantId: string) => {
    navigate(`/claim-restaurant/${restaurantId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-amber-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/restaurants')}
            className="mb-4 text-green-700 hover:bg-green-50"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to All Restaurants
          </Button>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <Shield className="h-8 w-8 text-green-600 mr-3" />
              <h1 className="text-3xl font-bold text-gradient">Claim Your Restaurant</h1>
            </div>
            <p className="text-lg text-gray-600 mb-6">
              Search for your restaurant below and claim it to unlock management features
            </p>
            
            {/* Quick Search */}
            <div className="max-w-md mx-auto mb-6">
              <div className="flex gap-2">
                <Input
                  placeholder="Quick search by restaurant name..."
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1 border-green-200 focus:border-green-400"
                />
                <Button onClick={handleQuickSearch} className="bg-green-600 hover:bg-green-700">
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar with Advanced Search */}
          <div className="lg:w-1/3">
            <AdvancedSearch 
              onSearch={handleSearch} 
              initialFilters={filters}
            />
            
            {/* Info Card */}
            <Card className="mt-6 bg-gradient-to-br from-blue-50 to-green-50 border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-900">
                  <Shield className="h-5 w-5" />
                  Claiming Requirements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm text-blue-800">
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Valid business contact email</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Proof of restaurant ownership</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Valid Halaal certification</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Review process takes 2-3 business days</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Restaurant Results */}
          <div className="lg:w-2/3">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gradient mb-2">
                Available Restaurants to Claim
              </h2>
              <p className="text-gray-600">
                Found {restaurants.length} unclaimed restaurants
                {filters.searchTerm && ` matching "${filters.searchTerm}"`}
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-gray-200 rounded-lg h-48"></div>
                  </div>
                ))}
              </div>
            ) : restaurants.length === 0 ? (
              <Card className="border-green-100">
                <CardContent className="text-center py-12">
                  <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No unclaimed restaurants found
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Try adjusting your search criteria or check back later for new listings.
                  </p>
                  <Button 
                    onClick={() => {
                      setFilters({
                        searchTerm: '',
                        city: '',
                        cuisineType: '',
                        restaurantType: '',
                        priceRange: '',
                        isHalaalCertified: false,
                        isVerified: false,
                        minRating: 0
                      });
                      setQuickSearch('');
                      fetchUnclaimedRestaurants();
                    }}
                    variant="outline"
                    className="border-green-300 text-green-700 hover:bg-green-50"
                  >
                    Clear All Filters
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {restaurants.map((restaurant) => (
                  <RestaurantCard 
                    key={restaurant.id} 
                    restaurant={restaurant} 
                    showClaimButton={true}
                    onClaimClick={handleClaimClick}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClaimRestaurantSearch;
