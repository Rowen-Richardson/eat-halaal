
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Search, Edit, Eye, MapPin, Phone, Mail, ExternalLink, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdminMenuManager from './AdminMenuManager';

interface Restaurant {
  id: string;
  name: string;
  address: string;
  city: string;
  province: string;
  cuisine_type?: string;
  phone?: string;
  email?: string;
  website?: string;
  is_verified: boolean;
  is_halaal_certified: boolean;
  claim_status: string;
  restaurant_type: string;
  price_range?: string;
  total_reviews: number;
  average_rating: number;
  owner_id?: string;
}

const AdminRestaurantManager = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredRestaurants, setFilteredRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [activeTab, setActiveTab] = useState<'list' | 'menu'>('list');
  const navigate = useNavigate();

  useEffect(() => {
    fetchRestaurants();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredRestaurants(restaurants);
    } else {
      const filtered = restaurants.filter(restaurant =>
        restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        restaurant.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        restaurant.cuisine_type?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredRestaurants(filtered);
    }
  }, [searchTerm, restaurants]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('spots')
        .select('*')
        .order('name');

      if (error) {
        console.error('Error fetching restaurants:', error);
        toast.error('Failed to fetch restaurants');
        return;
      }

      setRestaurants(data || []);
      setFilteredRestaurants(data || []);
    } catch (error) {
      console.error('Error in fetchRestaurants:', error);
      toast.error('Failed to load restaurants');
    } finally {
      setLoading(false);
    }
  };

  const handleEditRestaurant = (restaurantId: string) => {
    navigate(`/restaurant/edit/${restaurantId}`);
  };

  const handleViewRestaurant = (restaurantId: string) => {
    navigate(`/restaurants/${restaurantId}`);
  };

  const handleManageMenu = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    setActiveTab('menu');
  };

  const handleBackToList = () => {
    setActiveTab('list');
    setSelectedRestaurant(null);
    fetchRestaurants(); // Refresh the list
  };

  const getStatusBadge = (restaurant: Restaurant) => {
    const badges = [];
    
    if (restaurant.is_verified) {
      badges.push(
        <Badge key="verified" className="bg-blue-100 text-blue-800">
          Verified
        </Badge>
      );
    }
    
    if (restaurant.is_halaal_certified) {
      badges.push(
        <Badge key="halaal" className="bg-green-100 text-green-800">
          Halaal Certified
        </Badge>
      );
    }
    
    if (restaurant.claim_status === 'verified') {
      badges.push(
        <Badge key="claimed" className="bg-purple-100 text-purple-800">
          Claimed
        </Badge>
      );
    }
    
    return badges;
  };

  if (activeTab === 'menu' && selectedRestaurant) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={handleBackToList}>
            ← Back to Restaurants
          </Button>
          <h2 className="text-xl font-semibold">
            Managing Menu for {selectedRestaurant.name}
          </h2>
        </div>
        <AdminMenuManager restaurant={selectedRestaurant} />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-32 bg-gray-200 rounded"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search restaurants by name, city, or cuisine..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="text-sm text-gray-500">
          {filteredRestaurants.length} restaurants found
        </div>
      </div>

      {filteredRestaurants.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">
            {searchTerm ? 'No restaurants found matching your search.' : 'No restaurants found.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredRestaurants.map((restaurant) => (
            <Card key={restaurant.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">{restaurant.name}</h3>
                          <div className="flex gap-1">
                            {getStatusBadge(restaurant)}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 text-gray-600 mb-2">
                          <MapPin className="h-4 w-4" />
                          <span className="text-sm">
                            {restaurant.address}, {restaurant.city}, {restaurant.province}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="font-medium">Cuisine:</span> {restaurant.cuisine_type || 'Not specified'}
                          </div>
                          <div>
                            <span className="font-medium">Type:</span> {restaurant.restaurant_type}
                          </div>
                          <div>
                            <span className="font-medium">Price Range:</span> {restaurant.price_range || 'Not specified'}
                          </div>
                          <div>
                            <span className="font-medium">Reviews:</span> {restaurant.total_reviews} ({restaurant.average_rating.toFixed(1)}★)
                          </div>
                          {restaurant.phone && (
                            <div className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              <span>{restaurant.phone}</span>
                            </div>
                          )}
                          {restaurant.email && (
                            <div className="flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              <span>{restaurant.email}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 ml-4">
                    <Button
                      onClick={() => handleEditRestaurant(restaurant.id)}
                      size="sm"
                      className="flex items-center gap-1"
                    >
                      <Edit className="h-3 w-3" />
                      Edit
                    </Button>
                    <Button
                      onClick={() => handleViewRestaurant(restaurant.id)}
                      size="sm"
                      variant="outline"
                      className="flex items-center gap-1"
                    >
                      <Eye className="h-3 w-3" />
                      View
                    </Button>
                    <Button
                      onClick={() => handleManageMenu(restaurant)}
                      size="sm"
                      variant="outline"
                      className="flex items-center gap-1"
                    >
                      <Menu className="h-3 w-3" />
                      Menu
                    </Button>
                    {restaurant.website && (
                      <Button
                        onClick={() => window.open(restaurant.website, '_blank')}
                        size="sm"
                        variant="outline"
                        className="flex items-center gap-1"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Website
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminRestaurantManager;
