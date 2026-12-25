
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MapPin, Loader2 } from 'lucide-react';
import { geolocationService } from '@/services/geolocation';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Restaurant {
  id: string;
  name: string;
  address: string;
  city: string;
  province: string;
  cuisine_type: string;
  average_rating: number;
  total_reviews: number;
  is_halaal_certified: boolean;
}

interface NearMeButtonProps {
  onRestaurantsFound: (restaurants: Restaurant[]) => void;
  className?: string;
}

const NearMeButton = ({ onRestaurantsFound, className }: NearMeButtonProps) => {
  const [loading, setLoading] = useState(false);

  const findNearbyRestaurants = async () => {
    setLoading(true);
    
    try {
      // Get user location using the correct method
      const location = await geolocationService.getCurrentLocation();
      
      if (!location) {
        toast.error('Location access is required to find nearby restaurants');
        setLoading(false);
        return;
      }

      console.log('User location:', location);

      // Query restaurants within 10km radius
      // Using Haversine formula approximation for 10km (roughly 0.09 degrees at most latitudes)
      const radius = 0.09;
      
      const { data: restaurants, error } = await supabase
        .from('spots_with_verification')
        .select('*')
        .eq('is_active', true)
        .gte('latitude', location.lat - radius)
        .lte('latitude', location.lat + radius)
        .gte('longitude', location.lng - radius)
        .lte('longitude', location.lng + radius)
        .limit(20);

      if (error) {
        console.error('Error fetching nearby restaurants:', error);
        toast.error('Failed to find nearby restaurants');
        setLoading(false);
        return;
      }

      console.log('Found nearby restaurants:', spots);
      onRestaurantsFound(restaurants || []);
      
      if (!restaurants || restaurants.length === 0) {
        toast.info('No restaurants found within 10km of your location');
      } else {
        toast.success(`Found ${restaurants.length} restaurants near you`);
      }
      
    } catch (error) {
      console.error('Error in findNearbyRestaurants:', error);
      toast.error('Failed to find nearby restaurants');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={findNearbyRestaurants}
      disabled={loading}
      variant="outline"
      className={`border-2 hover:bg-green-50 transition-colors ${className}`}
    >
      {loading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <MapPin className="mr-2 h-4 w-4" />
      )}
      {loading ? 'Finding...' : 'Near Me'}
    </Button>
  );
};

export default NearMeButton;
