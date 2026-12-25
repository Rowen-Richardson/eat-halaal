
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import ReviewerProfile from '@/components/ReviewerProfile';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, Heart, BookOpen, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Review {
  id: string;
  rating: number;
  title: string;
  content: string;
  created_at: string;
  restaurants: {
    name: string;
    id: string;
  };
}

interface FavoriteRestaurant {
  id: string;
  restaurant_id: string;
  created_at: string;
  restaurants: {
    id: string;
    name: string;
    city: string;
    cuisine_type: string;
    average_rating: number;
  };
}

const ReviewerDashboard = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [favorites, setFavorites] = useState<FavoriteRestaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'reviews' | 'favorites'>('reviews');

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);

  const fetchUserData = async () => {
    try {
      // Fetch reviews
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('reviews')
        .select(`
          *,
          restaurants (name, id)
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (reviewsError) throw reviewsError;

      // Fetch favorites
      const { data: favoritesData, error: favoritesError } = await supabase
        .from('want_to_go')
        .select(`
          *,
          restaurants (id, name, city, cuisine_type, average_rating)
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (favoritesError) throw favoritesError;

      setReviews(reviewsData || []);
      setFavorites(favoritesData || []);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-ZA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Please Sign In</h2>
            <p className="text-gray-600 mb-4">You need to be signed in to view your dashboard</p>
            <Link to="/auth">
              <Button>Sign In</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Sidebar */}
          <div className="lg:col-span-1">
            <ReviewerProfile />
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Navigation Tabs */}
            <div className="flex gap-4">
              <Button
                variant={activeTab === 'reviews' ? 'default' : 'outline'}
                onClick={() => setActiveTab('reviews')}
                className="flex items-center gap-2"
              >
                <BookOpen className="h-4 w-4" />
                My Reviews ({reviews.length})
              </Button>
              <Button
                variant={activeTab === 'favorites' ? 'default' : 'outline'}
                onClick={() => setActiveTab('favorites')}
                className="flex items-center gap-2"
              >
                <Heart className="h-4 w-4" />
                Favorites ({favorites.length})
              </Button>
            </div>

            {/* Content */}
            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <div className="animate-pulse space-y-3">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        <div className="h-3 bg-gray-200 rounded w-full"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : activeTab === 'reviews' ? (
              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
                      <p className="text-gray-600 mb-4">
                        Start reviewing restaurants to build your foodie profile!
                      </p>
                      <Link to="/restaurants">
                        <Button>Discover Restaurants</Button>
                      </Link>
                    </CardContent>
                  </Card>
                ) : (
                  reviews.map((review) => (
                    <Card key={review.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">
                              <Link 
                                to={`/restaurants/${review.restaurants.id}`}
                                className="hover:text-green-600 transition-colors"
                              >
                                {review.restaurants.name}
                              </Link>
                            </CardTitle>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-sm text-gray-500">
                                {formatDate(review.created_at)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {review.title && (
                          <h4 className="font-medium mb-2">{review.title}</h4>
                        )}
                        {review.content && (
                          <p className="text-gray-700">{review.content}</p>
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {favorites.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No favorites yet</h3>
                      <p className="text-gray-600 mb-4">
                        Heart restaurants you love to keep track of them here!
                      </p>
                      <Link to="/restaurants">
                        <Button>Browse Restaurants</Button>
                      </Link>
                    </CardContent>
                  </Card>
                ) : (
                  favorites.map((favorite) => (
                    <Card key={favorite.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">
                              <Link 
                                to={`/restaurants/${favorite.restaurants.id}`}
                                className="hover:text-green-600 transition-colors"
                              >
                                {favorite.restaurants.name}
                              </Link>
                            </CardTitle>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline">{favorite.restaurants.cuisine_type}</Badge>
                              <span className="text-sm text-gray-500">•</span>
                              <span className="text-sm text-gray-500">{favorite.restaurants.city}</span>
                              <span className="text-sm text-gray-500">•</span>
                              <div className="flex items-center gap-1">
                                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                <span className="text-sm">{favorite.restaurants.average_rating.toFixed(1)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-sm text-gray-500">
                            Added {formatDate(favorite.created_at)}
                          </div>
                        </div>
                      </CardHeader>
                    </Card>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewerDashboard;
