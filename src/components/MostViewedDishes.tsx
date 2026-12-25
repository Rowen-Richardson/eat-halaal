
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye, TrendingUp } from 'lucide-react';

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  view_count: number;
  image_url: string;
}

interface MostViewedDishesProps {
  restaurantId: string;
}

const MostViewedDishes = ({ restaurantId }: MostViewedDishesProps) => {
  const [dishes, setDishes] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (restaurantId) {
      fetchMostViewedDishes();
    }
  }, [restaurantId]);

  const fetchMostViewedDishes = async () => {
    try {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_available', true)
        .order('view_count', { ascending: false })
        .limit(5);

      if (error) throw error;
      setDishes(data || []);
    } catch (error) {
      console.error('Error fetching most viewed dishes:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Most Viewed Dishes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gray-200 rounded"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Most Viewed Dishes
        </CardTitle>
      </CardHeader>
      <CardContent>
        {dishes.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No menu items available</p>
          </div>
        ) : (
          <div className="space-y-4">
            {dishes.map((dish, index) => (
              <div key={dish.id} className="flex items-center gap-4 p-3 border border-gray-200 rounded-lg">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                    {dish.image_url ? (
                      <img 
                        src={dish.image_url} 
                        alt={dish.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <span className="text-2xl">🍽️</span>
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">{dish.name}</h4>
                      <p className="text-sm text-gray-600 line-clamp-2">{dish.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline">{dish.category}</Badge>
                        <span className="text-sm font-medium text-green-600">
                          R{dish.price?.toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Eye className="h-4 w-4" />
                      {dish.view_count}
                    </div>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <Badge variant={index < 3 ? 'default' : 'secondary'}>
                    #{index + 1}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MostViewedDishes;
