import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import RestaurantCard from '@/components/RestaurantCard';
import AdvancedSearch from '@/components/AdvancedSearch';
import { Button } from '@/components/ui/button';
import { Shuffle } from 'lucide-react';
import { toast } from 'sonner';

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
  showClaimableOnly?: boolean;
}

const Restaurants = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<SearchFilters>({
    searchTerm: '',
    city: '',
    cuisineType: '',
    restaurantType: '',
    priceRange: '',
    isHalaalCertified: false,
    isVerified: false,
    minRating: 0,
    showClaimableOnly: false
  });

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async (searchFilters?: SearchFilters) => {
    setLoading(true);
    try {
      let query = supabase
        .from('spots')
        .select('*')
        .eq('is_active', true);

      const activeFilters = searchFilters || filters;

      console.log('Active filters:', activeFilters);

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
      
      console.log('Fetched restaurants:', data);
      
      let filteredRestaurants = data || [];
      
      // Apply claimable filter on client side for better control
      if (activeFilters.showClaimableOnly) {
        console.log('Applying claimable filter client-side');
        filteredRestaurants = filteredRestaurants.filter(restaurant => 
          restaurant.claim_status === 'unclaimed' || 
          restaurant.claim_status === 'rejected' ||
          (!restaurant.owner_id && !['verified', 'approved', 'pending'].includes(restaurant.claim_status))
        );
        console.log('Filtered claimable restaurants:', filteredRestaurants);
      }
      
      console.log('Restaurants with rejected claim status:', filteredRestaurants.filter(r => r.claim_status === 'rejected'));
      
      setRestaurants(filteredRestaurants);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (newFilters: SearchFilters) => {
    setFilters(newFilters);
    fetchRestaurants(newFilters);
  };

  const handleRandomRestaurant = () => {
    if (restaurants.length === 0) {
      toast.error('No restaurants available for random selection');
      return;
    }
    
    const randomIndex = Math.floor(Math.random() * restaurants.length);
    const randomRestaurant = restaurants[randomIndex];
    
    toast.success(`How about trying ${randomRestaurant.name}?`, {
      description: `${randomRestaurant.address}, ${randomRestaurant.city}`,
      action: {
        label: 'View Details',
        onClick: () => window.open(`/restaurant/${randomRestaurant.id}`, '_blank')
      }
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-amber-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-1/3 space-y-6">
            <AdvancedSearch onSearch={handleSearch} initialFilters={filters} />
            
            {/* Random Restaurant Button */}
            <Button 
              onClick={handleRandomRestaurant}
              className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 py-4"
              size="lg"
            >
              <Shuffle className="h-5 w-5 mr-2" />
              Surprise Me! Pick Random Restaurant
            </Button>
          </div>

          {/* Restaurant Grid */}
          <div className="lg:w-2/3">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gradient mb-2">
                {filters.showClaimableOnly ? 'Claimable Restaurants' : 'Discover Halaal Restaurants'}
              </h1>
              <p className="text-gray-600">
                Found {restaurants.length} restaurants
                {filters.searchTerm && ` for "${filters.searchTerm}"`}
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
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">
                  {filters.showClaimableOnly 
                    ? 'No claimable restaurants found matching your criteria.'
                    : 'No restaurants found matching your criteria.'
                  }
                </p>
                <Button 
                  onClick={() => handleSearch({
                    searchTerm: '',
                    city: '',
                    cuisineType: '',
                    restaurantType: '',
                    priceRange: '',
                    isHalaalCertified: false,
                    isVerified: false,
                    minRating: 0,
                    showClaimableOnly: false
                  })}
                  className="mt-4 bg-green-600 hover:bg-green-700"
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {restaurants.map((restaurant) => (
                  <RestaurantCard key={restaurant.id} restaurant={restaurant} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Restaurants;
