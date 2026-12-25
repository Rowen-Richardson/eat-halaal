import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, MapPin, Crown, Shield } from 'lucide-react';
import { formatCuisineTypes, getHalaalStatus } from '@/utils/formatters';

interface PromotedRestaurant {
  id: string;
  name: string;
  city: string;
  province: string;
  cuisine_type: string;
  average_rating: number;
  total_reviews: number;
  description: string;
  claim_status: string;
  is_halaal_certified?: boolean;
}

const PromotedSection = () => {
  const [restaurants, setRestaurants] = useState<PromotedRestaurant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPromotedRestaurants();
  }, []);

  const fetchPromotedRestaurants = async () => {
    try {
      // Fetch restaurants with active promotions
      const { data: promotionsData, error: promotionsError } = await supabase
        .from('promotions')
        .select('restaurant_id')
        .eq('status', 'active')
        .gte('end_date', new Date().toISOString());

      if (promotionsError) throw promotionsError;

      if (promotionsData && promotionsData.length > 0) {
        const restaurantIds = promotionsData.map(p => p.restaurant_id);
        
        const { data, error } = await supabase
          .from('spots')
          .select('id, name, city, province, cuisine_type, average_rating, total_reviews, description, claim_status, is_halaal_certified')
          .eq('is_active', true)
          .in('id', restaurantIds)
          .limit(6);

        if (error) throw error;
        setRestaurants(data || []);
      }
    } catch (error) {
      console.error('Error fetching promoted restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPlaceholderImage = (restaurantId: string) => {
    // Food and restaurant related placeholder images
    const imageOptions = [
      'photo-1555396273-367ea4eb4db5', // restaurant interior
      'photo-1517248135467-4c7edcad34c4', // restaurant dining
      'photo-1414235077428-338989a2e8c0', // restaurant food
      'photo-1424847651672-bf20a4b0982b', // food plating
      'photo-1559339352-11d035aa65de', // restaurant kitchen
      'photo-1565299624946-b28f40a0ca4b', // food dishes
      'photo-1504674900247-0877df9cc836', // food photography
      'photo-1606787366850-de6330128bfc' // halal food
    ];
    
    const hash = restaurantId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    const imageIndex = Math.abs(hash) % imageOptions.length;
    return `https://images.unsplash.com/${imageOptions[imageIndex]}?w=400&h=300&fit=crop`;
  };

  if (loading || restaurants.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-gradient-to-r from-amber-50 to-orange-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Crown className="h-6 w-6 text-amber-600" />
            <h2 className="text-3xl font-bold text-gradient">Promoted Restaurants</h2>
            <Crown className="h-6 w-6 text-amber-600" />
          </div>
          <p className="text-lg text-gray-600">Featured restaurants investing in our platform</p>
        </div>
        
        <Carousel className="w-full">
          <CarouselContent className="-ml-4">
            {restaurants.map((restaurant) => {
              const halaalStatus = getHalaalStatus(restaurant);
              return (
                <CarouselItem key={restaurant.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                  <Link to={`/restaurants/${restaurant.id}`}>
                    <Card className="hover:shadow-lg transition-shadow h-full border-amber-200">
                      <div className="relative">
                        <img 
                          src={getPlaceholderImage(restaurant.id)}
                          alt={restaurant.name}
                          className="aspect-video w-full object-cover rounded-t-lg"
                        />
                        <div className="absolute top-3 right-3 flex flex-col gap-1">
                          <Badge className="bg-amber-500 text-white">
                            <Crown className="h-3 w-3 mr-1" />
                            Promoted
                          </Badge>
                          {halaalStatus.isHalaal && (
                            <Badge className={halaalStatus.badgeClass}>
                              <Shield className="h-3 w-3 mr-1" />
                              {halaalStatus.badgeText}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-3">
                          <h3 className="font-semibold text-lg text-gray-900 line-clamp-1">
                            {restaurant.name}
                          </h3>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            <span className="text-sm font-medium">{restaurant.average_rating.toFixed(1)}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-1 mb-3">
                          <MapPin className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-600">{restaurant.city}, {restaurant.province}</span>
                        </div>
                        
                        <Badge variant="secondary" className="mb-3 bg-green-100 text-green-800">
                          {formatCuisineTypes(restaurant.cuisine_type)}
                        </Badge>
                        
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {restaurant.description}
                        </p>
                        
                        <div className="mt-3 text-xs text-gray-500">
                          {restaurant.total_reviews} reviews
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </CarouselItem>
              );
            })}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </div>
    </section>
  );
};

export default PromotedSection;
