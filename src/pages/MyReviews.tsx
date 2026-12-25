
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import ReviewCard from '@/components/ReviewCard';
import EditReviewDialog from '@/components/dashboard/EditReviewDialog';
import DeleteReviewDialog from '@/components/dashboard/DeleteReviewDialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';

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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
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

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to view your reviews</h2>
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
      
      <div className="flex min-h-screen">
        <DashboardSidebar 
          userType="reviewer" 
          collapsed={sidebarCollapsed}
        />
        
        <div className="flex-1 overflow-hidden">
          <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-lg font-semibold">My Reviews</h1>
            <div></div>
          </div>

          <div className="p-4 lg:p-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-green-600" />
                  My Restaurant Reviews ({reviews.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="h-24 bg-gray-200 rounded animate-pulse"></div>
                    ))}
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="text-center py-12">
                    <Star className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-medium text-gray-900 mb-2">No reviews yet</h3>
                    <p className="text-gray-600 mb-6">Share your dining experiences with the community!</p>
                    <Link to="/restaurants">
                      <Button className="bg-green-600 hover:bg-green-700">
                        Discover Restaurants
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                    {reviews.map((review) => (
                      <ReviewCard
                        key={review.id}
                        review={review}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <EditReviewDialog
        review={editingReview}
        open={!!editingReview}
        onOpenChange={(open) => !open && setEditingReview(null)}
        onReviewUpdated={() => {}}
      />

      <DeleteReviewDialog
        reviewId={deletingReview?.id || null}
        restaurantName={deletingReview?.name || ''}
        open={!!deletingReview}
        onOpenChange={(open) => !open && setDeletingReview(null)}
        onReviewDeleted={() => {}}
      />
    </div>
  );
};

export default MyReviews;
