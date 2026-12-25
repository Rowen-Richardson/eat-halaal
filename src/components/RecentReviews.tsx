import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Heart, MessageSquare, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { formatCuisineTypes } from '@/utils/formatters';

interface Review {
  id: string;
  title: string;
  body: string | null;
  rating: number;
  photos: string[];
  created_at: string;
  user: {
    id: string;
    display_name: string;
    avatar_url?: string;
  };
  restaurant: {
    id: string;
    name: string;
    city: string;
    cuisine_type?: string;
  };
  likes_count: number;
}

const RecentReviews = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecentReviews();
  }, []);

  const fetchRecentReviews = async () => {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('id, title, body, rating, created_at, user_id, spot_id')
        .order('created_at', { ascending: false })
        .limit(3);

      if (error) throw error;
      const reviewRows = data || [];
      const userIds = [...new Set(reviewRows.map((review) => review.user_id))];
      const spotIds = [...new Set(reviewRows.map((review) => review.spot_id))];
      const [profilesResult, spotsResult, photosResult] = await Promise.all([
        supabase.from('profiles').select('id, display_name, avatar_url').in('id', userIds),
        supabase.from('spots').select('id, name, city, cuisine_type').in('id', spotIds),
        supabase.from('photos').select('review_id, storage_path').in('review_id', reviewRows.map((review) => review.id)),
      ]);
      const profilesById = new Map((profilesResult.data || []).map((profile) => [profile.id, profile]));
      const spotsById = new Map((spotsResult.data || []).map((spot) => [spot.id, spot]));
      const photosByReview = new Map<string, string[]>();
      (photosResult.data || []).forEach((photo) => {
        if (!photo.review_id) return;
        photosByReview.set(photo.review_id, [...(photosByReview.get(photo.review_id) || []), photo.storage_path]);
      });
      const reviewsWithLikes = await Promise.all(
        reviewRows.map(async (review) => {
          const { data: likesData } = await supabase
            .from('likes')
            .select('user_id')
            .eq('target_type', 'review')
            .eq('target_id', review.id);

          return {
            ...review,
            body: review.body,
            photos: photosByReview.get(review.id) || [],
            user: {
              id: review.user_id,
              display_name: profilesById.get(review.user_id)?.display_name || '',
              avatar_url: profilesById.get(review.user_id)?.avatar_url || undefined,
            },
            restaurant: spotsById.get(review.spot_id) || { id: review.spot_id, name: '', city: '' },
            likes_count: likesData?.length || 0
          };
        })
      );

      setReviews(reviewsWithLikes);
    } catch (error) {
      console.error('Error fetching recent reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gradient">Recent Reviews</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-lg animate-pulse"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (reviews.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gradient mb-4">Recent Reviews</h2>
          <p className="text-gray-600">See what our community is saying about their latest dining experiences</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((review) => (
            <Card key={review.id} className="hover:shadow-lg transition-all duration-200">
              <CardContent className="p-6">
                {/* User and Restaurant Info */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-green-400 to-amber-400 flex items-center justify-center text-white font-semibold">
                      {review.user.display_name?.[0] || 'U'}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{review.user.display_name}</p>
                      <p className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Restaurant Link */}
                <Link 
                  to={`/restaurant/${review.restaurant.id}`}
                  className="block mb-3"
                >
                  <h3 className="font-semibold text-green-600 hover:text-green-700 line-clamp-1">
                    {review.restaurant.name}
                  </h3>
                  <p className="text-sm text-gray-500">{review.restaurant.city}</p>
                </Link>

                {/* Review Title */}
                {review.title && (
                  <h4 className="font-medium mb-2 line-clamp-1 text-gradient">
                    {review.title}
                  </h4>
                )}

                {/* Review Content */}
                {review.body && (
                  <p className="text-gray-700 text-sm mb-3 line-clamp-3">
                    {review.body}
                  </p>
                )}

                {/* Review Photos Preview */}
                {review.photos && review.photos.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {review.photos.slice(0, 3).map((photo, index) => (
                      <img
                        key={index}
                        src={photo}
                        alt={`Review photo ${index + 1}`}
                        className="w-full h-20 object-cover rounded-md"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Review Stats */}
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    {review.photos?.length > 0 && (
                      <span className="flex items-center gap-1 text-gray-500">
                        <ImageIcon className="h-4 w-4" />
                        {review.photos.length}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-gray-500">
                      <Heart className="h-4 w-4" />
                      {review.likes_count}
                    </span>
                  </div>
                  {review.restaurant.cuisine_type && (
                    <Badge variant="outline" className="text-xs">
                      {formatCuisineTypes(review.restaurant.cuisine_type)}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-8">
          <Link to="/restaurants">
            <Badge className="bg-green-600 hover:bg-green-700 cursor-pointer px-6 py-2">
              View All Reviews
            </Badge>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default RecentReviews;