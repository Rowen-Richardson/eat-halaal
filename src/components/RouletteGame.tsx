
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shuffle, MapPin, Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

interface Restaurant {
  id: string;
  name: string;
  address: string;
  city: string;
  cuisine_type: string;
  average_rating: number;
  total_reviews: number;
}

const RouletteGame = () => {
  const { user } = useAuth();
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);

  const spinRoulette = async () => {
    setIsSpinning(true);
    
    try {
      // Fetch random restaurant
      const { data, error } = await supabase
        .from('spots_with_verification')
        .select('id, name, address, city, cuisine_type, average_rating, total_reviews')
        .eq('is_active', true)
        .limit(50);

      if (error) throw error;

      if (data && data.length > 0) {
        // Simulate spinning animation
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const randomIndex = Math.floor(Math.random() * data.length);
        const restaurant = data[randomIndex];
        setSelectedRestaurant(restaurant);

        // Save to roulette history if user is logged in
        if (user) {
          await supabase
            .from('roulette_history')
            .insert({
              user_id: user.id,
              spot_id: spot.id
            });
        }

        toast.success('Found your next food adventure!');
      } else {
        toast.error('No restaurants found. Try again later!');
      }
    } catch (error) {
      console.error('Error spinning roulette:', error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsSpinning(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <Shuffle className="h-6 w-6 text-orange-500" />
            Messy Foodie Roulette
          </CardTitle>
          <p className="text-gray-600">
            Can't decide where to eat? Let us pick for you!
          </p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="text-center">
            <Button
              onClick={spinRoulette}
              disabled={isSpinning}
              size="lg"
              className="w-full"
            >
              {isSpinning ? (
                <>
                  <Shuffle className="h-5 w-5 mr-2 animate-spin" />
                  Spinning...
                </>
              ) : (
                <>
                  <Shuffle className="h-5 w-5 mr-2" />
                  Spin the Wheel!
                </>
              )}
            </Button>
          </div>

          {selectedRestaurant && (
            <Card className="border-orange-200 bg-orange-50">
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-2">{selectedRestaurant.name}</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {selectedRestaurant.address}, {selectedRestaurant.city}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span>{selectedRestaurant.average_rating.toFixed(1)}</span>
                    </div>
                    <span>•</span>
                    <span>{selectedRestaurant.cuisine_type}</span>
                    <span>•</span>
                    <span>{selectedRestaurant.total_reviews} reviews</span>
                  </div>
                </div>
                <Link to={`/restaurants/${selectedRestaurant.id}`}>
                  <Button className="w-full mt-4">
                    View Restaurant
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default RouletteGame;
