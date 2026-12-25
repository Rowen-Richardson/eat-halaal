
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, Image, Video, Edit, Trash2, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import EditReviewDialog from './EditReviewDialog';
import DeleteReviewDialog from './DeleteReviewDialog';

interface Review {
  id: string;
  title: string;
  content: string;
  rating: number;
  photos: string[];
  tiktok_url: string;
  created_at: string;
  restaurants: {
    id: string;
    name: string;
  };
  likes_count: number;
}

const MyReviews = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [deletingReview, setDeletingReview] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    if (user) {
      fetchReviews();
    }
  }, [user]);

  const fetchReviews = async () => {
    try {
      const { data: reviewsData, error } = await supabase
        .from('reviews')
        .select(`
          id,
          title,
          content,
          rating,
          photos,
          tiktok_url,
          created_at,
          spots (id, name)
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get likes count for each review
      const reviewsWithLikes = await Promise.all(
        (reviewsData || []).map(async (review) => {
          const { data: likes } = await supabase
            .from('likes')
            .select('id')
            .eq('target_type', 'review').eq('target_id', review.id);

          return {
            ...review,
            likes_count: likes?.length || 0
          };
        })
      );

      setReviews(reviewsWithLikes);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (review: Review) => {
    setEditingReview(review);
  };

  const handleDeleteClick = (review: Review) => {
    setDeletingReview({ id: review.id, name: review.restaurants.name });
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>My Reviews</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-green-600" />
              My Reviews ({reviews.length})
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                Grid
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                List
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {reviews.length === 0 ? (
            <div className="text-center py-8">
              <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
              <p className="text-gray-600 mb-4">Share your dining experiences with the community!</p>
              <Link to="/restaurants">
                <Button>Discover Restaurants</Button>
              </Link>
            </div>
          ) : (
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4'}>
              {reviews.map((review) => (
                <div key={review.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <Link 
                        to={`/restaurants/${review.restaurants.id}`}
                        className="font-medium text-green-600 hover:text-green-700"
                      >
                        {review.restaurants.name}
                      </Link>
                      <div className="flex items-center gap-2 mt-1">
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
                        <div className="flex items-center gap-2">
                          {review.photos?.length > 0 && (
                            <Badge variant="outline" className="text-xs">
                              <Image className="h-3 w-3 mr-1" />
                              {review.photos.length}
                            </Badge>
                          )}
                          {review.tiktok_url && (
                            <Badge variant="outline" className="text-xs">
                              <Video className="h-3 w-3 mr-1" />
                              TikTok
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {review.title && (
                    <h4 className="font-medium mb-2">{review.title}</h4>
                  )}

                  {review.body && (
                    <p className="text-gray-700 text-sm mb-3 line-clamp-2">
                      {review.body}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{new Date(review.created_at).toLocaleDateString()}</span>
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {review.likes_count} likes
                      </span>
                      <div className="flex gap-1">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleEditClick(review)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-red-600 hover:text-red-700 h-8 w-8 p-0"
                          onClick={() => handleDeleteClick(review)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <EditReviewDialog
        review={editingReview}
        open={!!editingReview}
        onOpenChange={(open) => !open && setEditingReview(null)}
        onReviewUpdated={fetchReviews}
      />

      <DeleteReviewDialog
        reviewId={deletingReview?.id || null}
        restaurantName={deletingReview?.name || ''}
        open={!!deletingReview}
        onOpenChange={(open) => !open && setDeletingReview(null)}
        onReviewDeleted={fetchReviews}
      />
    </>
  );
};

export default MyReviews;
