
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, CheckCircle, AlertCircle, Plus, Search, Store, BarChart3, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';

interface Restaurant {
  id: string;
  name: string;
  address: string;
  city: string;
  average_rating: number;
  total_reviews: number;
  subscription_tier: string;
  is_verified: boolean;
  is_halaal_certified: boolean;
}

interface RestaurantClaim {
  id: string;
  restaurant_id: string;
  status: string;
  created_at: string;
  restaurants?: {
    id: string;
    name: string;
    address: string;
    city: string;
  };
}

interface RestaurantOverviewProps {
  pendingClaims?: RestaurantClaim[];
  ownedRestaurants?: Restaurant[];
  subscription?: any;
}

const RestaurantOverview = ({ 
  pendingClaims = [], 
  ownedRestaurants = [],
  subscription 
}: RestaurantOverviewProps) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Restaurant Dashboard</h1>
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
          {subscription?.tier || 'Basic'} Plan
        </Badge>
      </div>

      {/* Owned Restaurants Section */}
      {ownedRestaurants.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">My Restaurants</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ownedRestaurants.map((restaurant) => (
              <Card key={restaurant.id} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{restaurant.name}</h3>
                      <p className="text-sm text-gray-600">{restaurant.address}, {restaurant.city}</p>
                    </div>
                    <div className="flex gap-1">
                      {restaurant.is_verified && (
                        <Badge className="bg-blue-500 text-white text-xs">Verified</Badge>
                      )}
                      {restaurant.is_halaal_certified && (
                        <Badge className="bg-green-500 text-white text-xs">Halaal</Badge>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-center">
                      <div className="text-xl font-bold text-green-600">{restaurant.average_rating.toFixed(1)}</div>
                      <div className="text-xs text-gray-600">Rating</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-blue-600">{restaurant.total_reviews}</div>
                      <div className="text-xs text-gray-600">Reviews</div>
                    </div>
                    <div className="text-center">
                      <Badge variant="outline" className="text-xs">
                        {restaurant.subscription_tier}
                      </Badge>
                    </div>
                  </div>
                  
                  <Button 
                    onClick={() => navigate(`/restaurant/${restaurant.id}/dashboard`)}
                    className="w-full bg-green-600 hover:bg-green-700"
                    size="sm"
                  >
                    Manage Restaurant
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Pending Claims Section */}
      {pendingClaims.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Pending Claims</h2>
          {pendingClaims.map((claim) => (
            <Card key={claim.id} className="border-yellow-200 bg-yellow-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Clock className="h-5 w-5 text-yellow-600" />
                  <div>
                    <p className="font-medium text-yellow-900">Claim Under Review</p>
                    {claim.restaurants && (
                      <p className="text-sm text-yellow-700">
                        {claim.restaurants.name} - {claim.restaurants.address}, {claim.restaurants.city}
                      </p>
                    )}
                  </div>
                </div>
                <p className="text-sm text-yellow-800 mb-2">
                  Your restaurant claim is being reviewed by our team. We'll notify you once approved.
                </p>
                <p className="text-xs text-yellow-600">
                  Submitted on {new Date(claim.created_at).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Quick Actions for users with no restaurants */}
      {ownedRestaurants.length === 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-green-200 hover:border-green-300 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700">
                <Plus className="h-5 w-5" />
                Add New Restaurant
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Add a new restaurant to our platform and claim ownership.
              </p>
              <Button 
                onClick={() => navigate('/add-restaurant')}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                Add Restaurant
              </Button>
            </CardContent>
          </Card>

          <Card className="border-blue-200 hover:border-blue-300 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-700">
                <Search className="h-5 w-5" />
                Search & Claim
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Find your existing restaurant and claim ownership.
              </p>
              <Button 
                onClick={() => navigate('/claim-restaurant-search')}
                variant="outline"
                className="w-full border-blue-300 text-blue-700 hover:bg-blue-50"
              >
                Search & Claim
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Stats Overview for restaurant owners */}
      {ownedRestaurants.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <Store className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-600">{ownedRestaurants.length}</div>
              <div className="text-sm text-gray-600">Restaurant{ownedRestaurants.length !== 1 ? 's' : ''}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <BarChart3 className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-600">
                {ownedRestaurants.reduce((sum, r) => sum + r.average_rating, 0) / ownedRestaurants.length || 0}
              </div>
              <div className="text-sm text-gray-600">Avg Rating</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <Trophy className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-yellow-600">
                {ownedRestaurants.reduce((sum, r) => sum + r.total_reviews, 0)}
              </div>
              <div className="text-sm text-gray-600">Total Reviews</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-purple-600">
                {ownedRestaurants.filter(r => r.is_verified).length}
              </div>
              <div className="text-sm text-gray-600">Verified</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Welcome Message */}
      <Card>
        <CardHeader>
          <CardTitle>Welcome to Your Restaurant Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            From here you can manage your restaurant's profile, menu, reviews, and more. 
            {ownedRestaurants.length === 0 && 
              " Start by adding a restaurant or claiming an existing one to unlock all management features."
            }
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default RestaurantOverview;
