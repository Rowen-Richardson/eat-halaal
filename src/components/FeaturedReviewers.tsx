
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Quote } from 'lucide-react';

interface FeaturedReviewer {
  id: string;
  display_name: string;
  avatar_url?: string;
  review_count: number;
  average_rating: number;
  latest_review: string;
  restaurant_name: string;
}

const FeaturedReviewers = () => {
  const [reviewers, setReviewers] = useState<FeaturedReviewer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedReviewers();
  }, []);

  const fetchFeaturedReviewers = async () => {
    try {
      // Fetch actual reviewers with their reviews
      const { data: reviewsData, error } = await supabase
        .from('reviews')
        .select(`
          user_id,
          rating,
          content,
          profiles!inner(display_name, avatar_url),
          restaurants!inner(name)
        `)
        .not('content', 'is', null)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      if (reviewsData && reviewsData.length > 0) {
        // Group reviews by user and calculate stats
        const userStats = reviewsData.reduce((acc, review) => {
          const userId = review.user_id;
          if (!acc[userId]) {
            acc[userId] = {
              id: userId,
              display_name: review.profiles.display_name,
              avatar_url: review.profiles.avatar_url,
              reviews: [],
              total_rating: 0,
              review_count: 0
            };
          }
          acc[userId].reviews.push({
            rating: review.rating,
            content: review.body,
            restaurant_name: review.restaurants.name
          });
          acc[userId].total_rating += review.rating;
          acc[userId].review_count += 1;
          return acc;
        }, {} as any);

        // Convert to array and calculate averages
        const featuredReviewers = Object.values(userStats)
          .map((user: any) => ({
            id: user.id,
            display_name: user.display_name,
            avatar_url: user.avatar_url,
            review_count: user.review_count,
            average_rating: user.total_rating / user.review_count,
            latest_review: user.reviews[0].body,
            restaurant_name: user.reviews[0].restaurant_name
          }))
          .filter((reviewer: any) => reviewer.review_count >= 2) // Only show users with multiple reviews
          .sort((a: any, b: any) => b.review_count - a.review_count)
          .slice(0, 3);

        setReviewers(featuredReviewers);
      }
    } catch (error) {
      console.error('Error fetching featured reviewers:', error);
    } finally {
      setLoading(false);
    }
  };

  // Don't render the section if there are no reviewers
  if (loading) {
    return null; // Don't show loading state, just hide the section
  }

  if (reviewers.length === 0) {
    return null; // Hide the entire section when no reviews exist
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Reviewers</h2>
          <p className="text-lg text-gray-600">Our community's most trusted voices</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6">
          {reviewers.map((reviewer) => (
            <Card key={reviewer.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    {reviewer.avatar_url ? (
                      <img 
                        src={reviewer.avatar_url} 
                        alt={reviewer.display_name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <span className="font-semibold text-green-700">
                        {reviewer.display_name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{reviewer.display_name}</h3>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-sm font-medium">{reviewer.average_rating.toFixed(1)}</span>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {reviewer.review_count} reviews
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Quote className="h-6 w-6 text-gray-400 mb-2" />
                  <p className="text-gray-700 italic line-clamp-3 mb-2">
                    {reviewer.latest_review}
                  </p>
                  <p className="text-xs text-gray-500">
                    About {reviewer.restaurant_name}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedReviewers;
