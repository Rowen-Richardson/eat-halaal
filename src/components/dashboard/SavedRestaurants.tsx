
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bookmark, Star, MapPin, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface SavedRestaurant {
  id: string;
  created_at: string;
  restaurants: {
    id: string;
    name: string;
    city: string;
    cuisine_type: string;
    average_rating: number;
    total_reviews: number;
  };
}

const SavedRestaurants = () => {
  const { user } = useAuth();
  const [savedRestaurants, setSavedRestaurants] = useState<SavedRestaurant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchSavedRestaurants();
    }
  }, [user]);

  const fetchSavedRestaurants = async () => {
    try {
      const { data, error } = await supabase
        .from('want_to_go')
        .select(`
          id,
          created_at,
          restaurants (id, name, city, cuisine_type, average_rating, total_reviews)
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      setSavedRestaurants(data || []);
    } catch (error) {
      console.error('Error fetching saved restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Saved Restaurants</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-green-600" />
            Saved Restaurants
          </CardTitle>
          {savedRestaurants.length > 0 && (
            <Link to="/reviewer-dashboard">
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {savedRestaurants.length === 0 ? (
          <div className="text-center py-6">
            <Bookmark className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 text-sm">No saved restaurants yet</p>
            <p className="text-gray-500 text-xs mt-1">Bookmark restaurants you want to visit!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {savedRestaurants.map((saved) => (
              <div key={saved.id} className="border rounded-lg p-3 hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <Link 
                      to={`/restaurants/${saved.restaurants.id}`}
                      className="font-medium text-sm text-gray-900 hover:text-green-600 line-clamp-1"
                    >
                      {saved.restaurants.name}
                    </Link>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {saved.restaurants.cuisine_type}
                      </Badge>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 text-yellow-400 fill-current" />
                        <span className="text-xs text-gray-600">
                          {saved.restaurants.average_rating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3 text-gray-400" />
                      <span className="text-xs text-gray-500">{saved.restaurants.city}</span>
                    </div>
                  </div>
                  <Link to={`/restaurants/${saved.restaurants.id}`}>
                    <Button size="sm" variant="ghost" className="text-green-600">
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SavedRestaurants;
