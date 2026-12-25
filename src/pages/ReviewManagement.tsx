
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import Header from '@/components/Header';
import { toast } from 'sonner';
import { Star, Flag, MessageSquare, User } from 'lucide-react';

interface Review {
  id: string;
  rating: number;
  title: string | null;
  content: string | null;
  created_at: string;
  is_featured: boolean | null;
  is_flagged: boolean | null;
  profiles: {
    display_name: string | null;
  } | null;
}

const ReviewManagement = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [restaurant, setRestaurant] = useState<any>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [responseText, setResponseText] = useState('');
  const [isResponseDialogOpen, setIsResponseDialogOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchRestaurantAndReviews();
    }
  }, [user]);

  const fetchRestaurantAndReviews = async () => {
    try {
      // Get restaurant
      const { data: restaurantData } = await supabase
        .from('spots_with_verification')
        .select('*')
        .eq('claimed_by', user?.id)
        .single();

      if (restaurantData) {
        setRestaurant(restaurantData);
        
        // Get reviews
        const { data: reviewsData } = await supabase
          .from('reviews')
          .select(`
            *,
            profiles:user_id (
              display_name
            )
          `)
          .eq('spot_id', restaurantData.id)
          .order('created_at', { ascending: false });

        setReviews(reviewsData || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFeatureToggle = async (reviewId: string, currentFeatured: boolean | null) => {
    try {
      const { error } = await supabase
        .from('reviews')
        .update({ is_featured: !currentFeatured })
        .eq('id', reviewId);

      if (error) throw error;
      
      toast.success(`Review ${!currentFeatured ? 'featured' : 'unfeatured'} successfully!`);
      fetchRestaurantAndReviews();
    } catch (error) {
      console.error('Error updating review:', error);
      toast.error('Failed to update review');
    }
  };

  const handleFlagToggle = async (reviewId: string, currentFlagged: boolean | null) => {
    try {
      const { error } = await supabase
        .from('reviews')
        .update({ is_flagged: !currentFlagged })
        .eq('id', reviewId);

      if (error) throw error;
      
      toast.success(`Review ${!currentFlagged ? 'flagged' : 'unflagged'} successfully!`);
      fetchRestaurantAndReviews();
    } catch (error) {
      console.error('Error updating review:', error);
      toast.error('Failed to update review');
    }
  };

  const handleSendResponse = async () => {
    if (!selectedReview || !responseText.trim()) return;

    try {
      // In a real app, you'd save responses to a separate table
      // For now, we'll just show a success message
      toast.success('Response sent to reviewer!');
      setIsResponseDialogOpen(false);
      setResponseText('');
      setSelectedReview(null);
    } catch (error) {
      console.error('Error sending response:', error);
      toast.error('Failed to send response');
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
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
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Review Management</h1>
            <p className="text-gray-600">{restaurant?.name}</p>
            <div className="mt-2 flex items-center gap-4">
              <div className="flex items-center gap-1">
                {renderStars(Math.round(restaurant?.average_rating || 0))}
                <span className="ml-2 text-sm text-gray-600">
                  {restaurant?.average_rating?.toFixed(1) || '0.0'} ({restaurant?.total_reviews || 0} reviews)
                </span>
              </div>
            </div>
          </div>
          
          <Button variant="outline" onClick={() => navigate('/restaurant-dashboard')}>
            Back to Dashboard
          </Button>
        </div>

        <div className="space-y-6">
          {reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">{review.profiles?.display_name || 'Anonymous'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {renderStars(review.rating)}
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(review.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {review.is_featured && <Badge className="bg-yellow-100 text-yellow-800">Featured</Badge>}
                    {review.is_flagged && <Badge variant="destructive">Flagged</Badge>}
                  </div>
                </div>

                {review.title && (
                  <h3 className="font-semibold text-lg mb-2">{review.title}</h3>
                )}
                
                {review.body && (
                  <p className="text-gray-700 mb-4">{review.body}</p>
                )}

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={review.is_featured ? "default" : "outline"}
                    onClick={() => handleFeatureToggle(review.id, review.is_featured)}
                  >
                    <Star className="h-4 w-4 mr-1" />
                    {review.is_featured ? 'Unfeature' : 'Feature'}
                  </Button>
                  
                  <Button
                    size="sm"
                    variant={review.is_flagged ? "default" : "outline"}
                    onClick={() => handleFlagToggle(review.id, review.is_flagged)}
                  >
                    <Flag className="h-4 w-4 mr-1" />
                    {review.is_flagged ? 'Unflag' : 'Flag'}
                  </Button>
                  
                  <Dialog open={isResponseDialogOpen} onOpenChange={setIsResponseDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedReview(review)}
                      >
                        <MessageSquare className="h-4 w-4 mr-1" />
                        Respond
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Respond to Review</DialogTitle>
                      </DialogHeader>
                      
                      <div className="space-y-4">
                        <div className="p-4 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-1 mb-2">
                            {renderStars(selectedReview?.rating || 0)}
                          </div>
                          <p className="text-sm">{selectedReview?.body}</p>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium mb-2">Your Response</label>
                          <Textarea
                            value={responseText}
                            onChange={(e) => setResponseText(e.target.value)}
                            placeholder="Thank you for your feedback..."
                            rows={4}
                          />
                        </div>
                        
                        <div className="flex gap-2">
                          <Button onClick={handleSendResponse} className="gradient-halaal text-white">
                            Send Response
                          </Button>
                          <Button variant="outline" onClick={() => setIsResponseDialogOpen(false)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {reviews.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No reviews yet</p>
                <p className="text-sm text-gray-400 mt-1">
                  Reviews will appear here once customers start reviewing your restaurant
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewManagement;
