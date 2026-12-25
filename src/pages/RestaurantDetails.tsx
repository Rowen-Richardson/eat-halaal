import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  MapPin,
  Phone,
  Globe,
  Star,
  Clock,
  Shield,
  CheckCircle,
  Share2,
  Heart,
  MessageSquare,
  Menu,
  Navigation,
  PhoneCall
} from 'lucide-react';
import { toast } from 'sonner';
import ReviewCard from '@/components/ReviewCard';
import StarRating from '@/components/StarRating';
import { formatCuisineTypes, formatPriceRange, formatRestaurantType, getHalaalStatus } from '@/utils/formatters';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  province: string;
  phone: string;
  email: string;
  website: string;
  restaurant_type: string;
  cuisine_type: string;
  price_range: string;
  is_verified: boolean;
  average_rating: number;
  total_reviews: number;
  listing_status: string;
  claimed_by: string | null;
  opening_hours: any;
}

interface Review {
  id: string;
  rating: number;
  title: string;
  body: string | null;
  created_at: string;
  photos: string[];
  tiktok_url: string;
  profiles: {
    display_name: string;
    avatar_url: string;
  };
}

const RestaurantDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [newReview, setNewReview] = useState({ rating: 0, title: '', content: '' });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [hasMenuItems, setHasMenuItems] = useState(false);

  useEffect(() => {
    if (id) {
      fetchRestaurant();
      fetchReviews();
      checkMenuItems();
    }
  }, [id]);

  const fetchRestaurant = async () => {
    try {
      const { data, error } = await supabase
        .from('spots_with_verification')
        .select('*')
        .eq('id', id)
        .eq('is_active', true)
        .single();

      if (error) throw error;
      setRestaurant(data);

      // Track view
      await supabase.rpc('track_spot_view', {
        p_spot_id: id,
        p_activity: 'views'
      });
    } catch (error) {
      console.error('Error fetching restaurant:', error);
      toast.error('Failed to load restaurant details');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('spot_id', id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      const reviewRows = data || [];
      const userIds = [...new Set(reviewRows.map((review) => review.user_id))];
      const { data: profileRows } = await supabase
        .from('profiles')
        .select('id, display_name, avatar_url')
        .in('id', userIds);
      const { data: photoRows } = await supabase
        .from('photos')
        .select('review_id, storage_path')
        .in('review_id', reviewRows.map((review) => review.id));
      const profilesById = new Map((profileRows || []).map((profile) => [profile.id, profile]));
      setReviews(reviewRows.map((review) => ({
        ...review,
        photos: (photoRows || [])
          .filter((photo) => photo.review_id === review.id)
          .map((photo) => photo.storage_path),
        profiles: {
          display_name: profilesById.get(review.user_id)?.display_name || '',
          avatar_url: profilesById.get(review.user_id)?.avatar_url || '',
        },
      })));
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setReviewsLoading(false);
    }
  };

  const checkMenuItems = async () => {
    try {
      const { data, error } = await supabase
        .from('menu_items')
        .select('id')
        .eq('spot_id', id)
        .eq('is_available', true)
        .limit(1);

      if (error) throw error;
      setHasMenuItems(data && data.length > 0);
    } catch (error) {
      console.error('Error checking menu items:', error);
      setHasMenuItems(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        toast.error('Please sign in to leave a review');
        return;
      }

      const { error } = await supabase
        .from('reviews')
        .insert({
          spot_id: id,
          user_id: user.id,
          rating: newReview.rating,
          title: newReview.title,
          body: newReview.content
        });

      if (error) throw error;

      toast.success('Review submitted successfully!');
      setNewReview({ rating: 0, title: '', content: '' });
      setShowReviewForm(false);
      fetchReviews();
      fetchRestaurant(); // Refresh to update average rating
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review');
    }
  };

  const getPlaceholderImage = (restaurantId: string) => {
    const imageOptions = [
      'photo-1555396273-367ea4eb4db5',
      'photo-1517248135467-4c7edcad34c4',
      'photo-1414235077428-338989a2e8c0',
      'photo-1424847651672-bf20a4b0982b',
      'photo-1559339352-11d035aa65de',
      'photo-1565299624946-b28f40a0ca4b'
    ];

    const hash = restaurantId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);

    const imageIndex = Math.abs(hash) % imageOptions.length;
    return `https://images.unsplash.com/${imageOptions[imageIndex]}?w=800&h=400&fit=crop`;
  };

  const handleDirections = () => {
    if (restaurant?.address) {
      const address = encodeURIComponent(`${restaurant.address}, ${restaurant.city}, ${restaurant.province}`);
      window.open(`https://www.google.com/maps/search/?api=1&query=${address}`, '_blank');

      // Track analytics
      supabase.rpc('track_spot_view', {
        p_spot_id: id,
        p_activity: 'direction_clicks'
      });
    }
  };

  const handlePhoneCall = () => {
    if (restaurant?.phone) {
      window.location.href = `tel:${restaurant.phone}`;

      // Track analytics
      supabase.rpc('track_spot_view', {
        p_spot_id: id,
        p_activity: 'phone_clicks'
      });
    }
  };

  const handleWebsiteClick = () => {
    if (restaurant?.website) {
      window.open(restaurant.website, '_blank');

      // Track analytics
      supabase.rpc('track_spot_view', {
        p_spot_id: id,
        p_activity: 'website_clicks'
      });
    }
  };

  const handleMenuView = () => {
    // Track analytics
    supabase.rpc('track_spot_view', {
      p_spot_id: id,
      p_activity: 'menu_views'
    });

    // Scroll to menu section or navigate to menu page
    const menuSection = document.getElementById('menu-section');
    if (menuSection) {
      menuSection.scrollIntoView({ behavior: 'smooth' });
    } else {
      // If no menu section exists, show message
      toast.info('Menu coming soon! Restaurant owner can add menu items from their dashboard.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="text-center py-16">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Restaurant not found</h1>
          <Link to="/restaurants">
            <Button>Browse Restaurants</Button>
          </Link>
        </div>
      </div>
    );
  }

  const halaalStatus = getHalaalStatus(restaurant);
  const hasBusinessHours = restaurant.listing_status === 'claimed' && restaurant.claimed_by && restaurant.opening_hours;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Restaurant Hero */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-8">
          <div className="relative h-64 md:h-80">
            <img
              src={getPlaceholderImage(restaurant.id)}
              alt={restaurant.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 right-4 flex flex-col gap-2">
              {halaalStatus.isHalaal && (
                <Badge className={halaalStatus.badgeClass}>
                  <Shield className="h-3 w-3 mr-1" />
                  {halaalStatus.badgeText}
                </Badge>
              )}
              {restaurant.is_verified && (
                <Badge className="bg-blue-100 text-blue-800">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
              )}
            </div>
          </div>

          <div className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{restaurant.name}</h1>
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-5 w-5 ${
                          i < Math.floor(restaurant.average_rating || 0)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-sm text-gray-600">
                      {restaurant.average_rating.toFixed(1)} ({restaurant.total_reviews} reviews)
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <Heart className="h-4 w-4 mr-1" />
                  Save
                </Button>
                <Button variant="outline" size="sm">
                  <Share2 className="h-4 w-4 mr-1" />
                  Share
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              <Badge variant="outline">{formatRestaurantType(restaurant.restaurant_type)}</Badge>
              <Badge variant="outline">{formatCuisineTypes(restaurant.cuisine_type)}</Badge>
              {restaurant.price_range && (
                <Badge variant="outline">{formatPriceRange(restaurant.price_range)}</Badge>
              )}
            </div>

            {restaurant.description && (
              <p className="text-gray-600 mb-6">{restaurant.description}</p>
            )}

            <div className="mb-6">
              <div className="flex flex-wrap gap-3">
                {hasMenuItems && (
                  <Button
                    onClick={handleMenuView}
                    className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-md hover:shadow-lg transition-all duration-200"
                  >
                    <Menu className="h-4 w-4 mr-2" />
                    View Menu
                  </Button>
                )}

                <Button
                  onClick={handleDirections}
                  variant="outline"
                  className="border-primary text-primary hover:bg-primary hover:text-primary-foreground shadow-sm hover:shadow-md transition-all duration-200"
                >
                  <Navigation className="h-4 w-4 mr-2" />
                  Get Directions
                </Button>

                {restaurant.phone && (
                  <Button
                    onClick={handlePhoneCall}
                    variant="outline"
                    className="border-primary text-primary hover:bg-primary hover:text-primary-foreground shadow-sm hover:shadow-md transition-all duration-200"
                  >
                    <PhoneCall className="h-4 w-4 mr-2" />
                    Call Now
                  </Button>
                )}

                {restaurant.website && (
                  <Button
                    onClick={handleWebsiteClick}
                    variant="outline"
                    className="border-primary text-primary hover:bg-primary hover:text-primary-foreground shadow-sm hover:shadow-md transition-all duration-200"
                  >
                    <Globe className="h-4 w-4 mr-2" />
                    Visit Website
                  </Button>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900">Contact Information</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span>{restaurant.address}, {restaurant.city}, {restaurant.province}</span>
                  </div>
                  {restaurant.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-gray-500" />
                      <span>{restaurant.phone}</span>
                    </div>
                  )}
                  {restaurant.website && (
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-gray-500" />
                      <span className="text-green-600 break-all">
                        {restaurant.website}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {hasBusinessHours && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Business Hours</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <span>Monday - Sunday: 11:00 AM - 10:00 PM</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Menu Section - Only show if restaurant is claimed and has menu items */}
        {restaurant.listing_status === 'claimed' && restaurant.claimed_by && hasMenuItems && (
          <div id="menu-section" className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Menu</h2>
            <div className="text-center py-8">
              <Menu className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Menu items will be displayed here.</p>
              <p className="text-sm text-gray-400">
                Full menu functionality coming soon!
              </p>
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Reviews ({restaurant.total_reviews})
            </h2>
            <Button onClick={() => setShowReviewForm(!showReviewForm)}>
              <MessageSquare className="h-4 w-4 mr-2" />
              Write Review
            </Button>
          </div>

          {showReviewForm && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Write a Review</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rating
                    </label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewReview(prev => ({ ...prev, rating: star }))}
                          className="focus:outline-none"
                        >
                          <Star
                            className={`h-6 w-6 ${
                              star <= newReview.rating
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      id="title"
                      value={newReview.title}
                      onChange={(e) => setNewReview(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="Give your review a title"
                    />
                  </div>
                  <div>
                    <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
                      Review
                    </label>
                    <textarea
                      id="content"
                      rows={4}
                      value={newReview.content}
                      onChange={(e) => setNewReview(prev => ({ ...prev, content: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="Share your experience..."
                      required
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" disabled={!newReview.rating || !newReview.content}>
                      Submit Review
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowReviewForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {reviewsLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            </div>
          ) : reviews.length > 0 ? (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div key={review.id} className="border-b border-gray-200 pb-6 last:border-b-0">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <span className="text-green-600 font-medium">
                          {review.profiles?.display_name?.charAt(0) || 'U'}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium text-gray-900">
                          {review.profiles?.display_name || 'Anonymous User'}
                        </h4>
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < review.rating
                                  ? 'text-yellow-400 fill-current'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-500">
                          {new Date(review.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      {review.title && (
                        <h5 className="font-medium text-gray-800 mb-2">{review.title}</h5>
                      )}
                      {review.body && (
                        <p className="text-gray-700">{review.body}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No reviews yet. Be the first to review this restaurant!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetails;
