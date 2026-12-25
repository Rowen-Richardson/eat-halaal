import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Header from '@/components/Header';
import { toast } from 'sonner';

type RestaurantType = 'casual_dining' | 'fast_food' | 'fine_dining' | 'takeaway' | 'cafe' | 'bakery' | 'food_truck';

const EditRestaurant = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [restaurant, setRestaurant] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    province: '',
    postal_code: '',
    phone: '',
    email: '',
    website: '',
    cuisine_type: '',
    price_range: '',
    restaurant_type: 'casual_dining' as RestaurantType
  });

  useEffect(() => {
    if (user && id) {
      fetchRestaurant();
    }
  }, [user, id]);

  const fetchRestaurant = async () => {
    try {
      const { data, error } = await supabase
        .from('spots')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      
      if (data) {
        setRestaurant({
          name: data.name || '',
          description: data.description || '',
          address: data.address || '',
          city: data.city || '',
          province: data.province || '',
          postal_code: data.postal_code || '',
          phone: data.phone || '',
          email: data.email || '',
          website: data.website || '',
          cuisine_type: data.cuisine_type || '',
          price_range: data.price_range || '',
          restaurant_type: data.restaurant_type as RestaurantType
        });
      }
    } catch (error) {
      console.error('Error fetching restaurant:', error);
      toast.error('Failed to load restaurant data');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { error } = await supabase
        .from('spots')
        .update({
          name: restaurant.name,
          description: restaurant.description || null,
          address: restaurant.address,
          city: restaurant.city,
          province: restaurant.province,
          postal_code: restaurant.postal_code || null,
          phone: restaurant.phone || null,
          email: restaurant.email || null,
          website: restaurant.website || null,
          cuisine_type: restaurant.cuisine_type || null,
          price_range: restaurant.price_range || null,
          restaurant_type: restaurant.restaurant_type
        })
        .eq('id', id);

      if (error) throw error;

      toast.success('Restaurant updated successfully!');
      navigate('/restaurant-dashboard');
    } catch (error) {
      console.error('Error updating restaurant:', error);
      toast.error('Failed to update restaurant');
    } finally {
      setSaving(false);
    }
  };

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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Edit Restaurant Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Restaurant Name</label>
                  <Input
                    value={restaurant.name}
                    onChange={(e) => setRestaurant({...restaurant, name: e.target.value})}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Cuisine Type</label>
                  <Input
                    value={restaurant.cuisine_type || ''}
                    onChange={(e) => setRestaurant({...restaurant, cuisine_type: e.target.value})}
                    placeholder="e.g., Indian, Italian, Fast Food"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Restaurant Type</label>
                  <Select value={restaurant.restaurant_type} onValueChange={(value: RestaurantType) => setRestaurant({...restaurant, restaurant_type: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="casual_dining">Casual Dining</SelectItem>
                      <SelectItem value="fast_food">Fast Food</SelectItem>
                      <SelectItem value="fine_dining">Fine Dining</SelectItem>
                      <SelectItem value="takeaway">Takeaway</SelectItem>
                      <SelectItem value="cafe">Cafe</SelectItem>
                      <SelectItem value="bakery">Bakery</SelectItem>
                      <SelectItem value="food_truck">Food Truck</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Price Range</label>
                  <Select value={restaurant.price_range || ''} onValueChange={(value) => setRestaurant({...restaurant, price_range: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select price range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="R0-R100">R0-R100</SelectItem>
                      <SelectItem value="R100-R250">R100-R250</SelectItem>
                      <SelectItem value="R250-R500">R250-R500</SelectItem>
                      <SelectItem value="R500+">R500+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <Textarea
                  value={restaurant.description || ''}
                  onChange={(e) => setRestaurant({...restaurant, description: e.target.value})}
                  rows={4}
                  placeholder="Tell customers about your restaurant..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Address</label>
                  <Input
                    value={restaurant.address}
                    onChange={(e) => setRestaurant({...restaurant, address: e.target.value})}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">City</label>
                  <Input
                    value={restaurant.city}
                    onChange={(e) => setRestaurant({...restaurant, city: e.target.value})}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Province</label>
                  <Input
                    value={restaurant.province}
                    onChange={(e) => setRestaurant({...restaurant, province: e.target.value})}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Postal Code</label>
                  <Input
                    value={restaurant.postal_code || ''}
                    onChange={(e) => setRestaurant({...restaurant, postal_code: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Phone</label>
                  <Input
                    value={restaurant.phone || ''}
                    onChange={(e) => setRestaurant({...restaurant, phone: e.target.value})}
                    type="tel"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Email</label>
                  <Input
                    value={restaurant.email || ''}
                    onChange={(e) => setRestaurant({...restaurant, email: e.target.value})}
                    type="email"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Website</label>
                  <Input
                    value={restaurant.website || ''}
                    onChange={(e) => setRestaurant({...restaurant, website: e.target.value})}
                    type="url"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <Button type="submit" disabled={saving} className="gradient-halaal text-white">
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => navigate('/restaurant-dashboard')}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EditRestaurant;
