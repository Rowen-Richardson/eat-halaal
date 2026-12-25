import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Star, MapPin, Users, UserPlus, UserMinus, ArrowLeft, Heart } from 'lucide-react';
import { toast } from 'sonner';
import Header from '@/components/Header';
import RestaurantCard from '@/components/RestaurantCard';

interface UserProfile {
  id: string;
  display_name: string;
  first_name: string;
  surname: string;
  avatar_url: string;
  current_level: string;
  points: number;
  review_count: number;
  bio: string;
  location: string;
}

interface Review {
  id: string;
  rating: number;
  title: string;
  content: string;
  created_at: string;
  spot: {
    id: string;
    name: string;
    city: string;
    province: string;
    cuisine_type: string;
    average_rating: number;
  };
}

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  province: string;
  cuisine_type: string;
  restaurant_type: string;
  price_range: string;
  average_rating: number;
  total_reviews: number;
  is_halaal_certified: boolean;
  is_verified: boolean;
  phone: string;
  email: string;
  website: string;
  certification_body?: string;
  halaal_certificate_url?: string;
}

const UserProfile = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [favoriteRestaurants, setFavoriteRestaurants] = useState<Restaurant[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('reviews');

  const isOwnProfile = user?.id === id;

  useEffect(() => {
    if (id) {
      fetchUserProfile();
      fetchUserReviews();
      fetchFavoriteRestaurants();
      if (user && !isOwnProfile) {
        checkFollowStatus();
      }
      fetchFollowCounts();
    }
  }, [id, user, isOwnProfile]);

  const fetchUserProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load user profile');
    }
  };

  const fetchUserReviews = async () => {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select(`
          *,
          spot:restaurants!inner(
            id, name, city, province, cuisine_type, average_rating
          )
        `)
        .eq('user_id', id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const fetchFavoriteRestaurants = async () => {
    try {
      const { data, error } = await supabase
        .from('want_to_go')
        .select(`
          spot:spots(*)
        `)
        .eq('user_id', id);

      if (error) throw error;
      const restaurants = data?.map(item => item.restaurant).filter(Boolean) || [];
      setFavoriteRestaurants(spots);
    } catch (error) {
      console.error('Error fetching favorite restaurants:', error);
    }
  };

  const checkFollowStatus = async () => {
    if (!user || !id) return;

    try {
      const { data, error } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', user.id)
        .eq('followee_id', id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setIsFollowing(!!data);
    } catch (error) {
      console.error('Error checking follow status:', error);
    }
  };

  const fetchFollowCounts = async () => {
    if (!id) return;

    try {
      const [followersResult, followingResult] = await Promise.all([
        supabase.from('follows').select('follower_id', { count: 'exact', head: true }).eq('followee_id', id),
        supabase.from('follows').select('followee_id', { count: 'exact', head: true }).eq('follower_id', id)
      ]);

      if (followersResult.error) throw followersResult.error;
      if (followingResult.error) throw followingResult.error;

      setFollowerCount(followersResult.count || 0);
      setFollowingCount(followingResult.count || 0);
    } catch (error) {
      console.error('Error fetching follow counts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!user || !id) {
      toast.error('Please sign in to follow users');
      return;
    }

    try {
      if (isFollowing) {
        const { error } = await supabase
          .from('follows')
          .delete()
          .eq('follower_id', user.id)
          .eq('followee_id', id);

        if (error) throw error;
        setIsFollowing(false);
        setFollowerCount(prev => prev - 1);
        toast.success('Unfollowed user');
      } else {
        const { error } = await supabase
          .from('follows')
          .insert({
            follower_id: user.id,
            followee_id: id
          });

        if (error) throw error;
        setIsFollowing(true);
        setFollowerCount(prev => prev + 1);
        toast.success('Following user');
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
      toast.error('Failed to update follow status');
    }
  };

  const getLevelBadgeColor = (level: string) => {
    const colors = {
      'Foodie': 'bg-gray-100 text-gray-800',
      'Food Explorer': 'bg-blue-100 text-blue-800',
      'Food Critic': 'bg-green-100 text-green-800',
      'Elite Critic': 'bg-purple-100 text-purple-800',
      'Master Foodie': 'bg-yellow-100 text-yellow-800'
    };
    return colors[level as keyof typeof colors] || colors['Foodie'];
  };

  const getDisplayName = () => {
    if (profile?.first_name && profile?.surname) {
      return `${profile.first_name} ${profile.surname}`;
    }
    if (profile?.display_name) {
      return profile.display_name;
    }
    return 'Food Lover';
  };

  const getAvatarFallback = () => {
    if (profile?.first_name) {
      return profile.first_name.charAt(0);
    }
    if (profile?.display_name) {
      return profile.display_name.charAt(0);
    }
    return '👤';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-amber-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-amber-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">User not found</h2>
            <Link to="/restaurants">
              <Button>Back to Restaurants</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-amber-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/restaurants" className="inline-flex items-center text-green-600 mb-6 hover:text-green-700">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Restaurants
        </Link>

        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <Avatar className="h-32 w-32 mx-auto md:mx-0">
                <AvatarImage src={profile.avatar_url || ''} alt={getDisplayName()} />
                <AvatarFallback className="text-2xl">
                  {getAvatarFallback()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {getDisplayName()}
                </h1>
                
                <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-4">
                  <Badge className={getLevelBadgeColor(profile.current_level || 'Foodie')}>
                    {profile.current_level || 'Foodie'} • {profile.points || 0} XP
                  </Badge>
                  {profile.location && (
                    <Badge variant="outline" className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {profile.location}
                    </Badge>
                  )}
                </div>

                {profile.bio && (
                  <p className="text-gray-600 mb-4">{profile.bio}</p>
                )}

                <div className="flex flex-wrap justify-center md:justify-start gap-6 mb-4">
                  <div className="text-center">
                    <div className="font-bold text-lg">{profile.review_count || 0}</div>
                    <div className="text-sm text-gray-600">Reviews</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg">{followerCount}</div>
                    <div className="text-sm text-gray-600">Followers</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg">{followingCount}</div>
                    <div className="text-sm text-gray-600">Following</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg">{favoriteRestaurants.length}</div>
                    <div className="text-sm text-gray-600">Favorites</div>
                  </div>
                </div>

                {!isOwnProfile && user && (
                  <Button
                    onClick={handleFollowToggle}
                    className={isFollowing ? 'bg-gray-500 hover:bg-gray-600' : 'bg-green-600 hover:bg-green-700'}
                  >
                    {isFollowing ? (
                      <>
                        <UserMinus className="h-4 w-4 mr-2" />
                        Unfollow
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4 mr-2" />
                        Follow
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
            <TabsTrigger value="favorites">Favorite Places ({favoriteRestaurants.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="reviews" className="mt-6">
            <div className="space-y-6">
              {reviews.length > 0 ? (
                reviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <Link 
                            to={`/restaurants/${review.spot.id}`}
                            className="font-semibold text-lg text-green-600 hover:text-green-700"
                          >
                            {review.spot.name}
                          </Link>
                          <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                            <MapPin className="h-3 w-3" />
                            {review.spot.city}, {review.spot.province}
                            <span>•</span>
                            <span>{review.spot.cuisine_type}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      
                      {review.title && (
                        <h4 className="font-medium text-gray-900 mb-2">{review.title}</h4>
                      )}
                      
                      {review.body && (
                        <p className="text-gray-700 mb-3">{review.body}</p>
                      )}
                      
                      <div className="text-sm text-gray-500">
                        {new Date(review.created_at).toLocaleDateString()}
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500">No reviews yet</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="favorites" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {favoriteRestaurants.length > 0 ? (
                favoriteRestaurants.map((restaurant) => (
                  <RestaurantCard key={spot.id} restaurant={restaurant} />
                ))
              ) : (
                <div className="col-span-2 text-center py-12">
                  <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No favorite restaurants yet</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default UserProfile;
