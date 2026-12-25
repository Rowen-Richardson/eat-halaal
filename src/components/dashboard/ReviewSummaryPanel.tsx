
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Camera, Video, Heart, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface ReviewStats {
  total_reviews: number;
  total_photos: number;
  total_tiktoks: number;
  total_likes: number;
  impact_score: number;
}

const ReviewSummaryPanel = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<ReviewStats>({
    total_reviews: 0,
    total_photos: 0,
    total_tiktoks: 0,
    total_likes: 0,
    impact_score: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      // Get review count and photos/tiktoks
      const { data: reviews, error: reviewsError } = await supabase
        .from('reviews')
        .select('id, photos, tiktok_url')
        .eq('user_id', user?.id);

      if (reviewsError) throw reviewsError;

      // Get total likes on user's reviews
      const { data: likes, error: likesError } = await supabase
        .from('likes')
        .select('id')
        .eq('target_type', 'review').in('target_id', reviews?.map(r => r.id) || []);

      if (likesError) throw likesError;

      const totalPhotos = reviews?.reduce((acc, review) => {
        return acc + (review.photos?.length || 0);
      }, 0) || 0;

      const totalTiktoks = reviews?.filter(review => review.tiktok_url).length || 0;
      const totalLikes = likes?.length || 0;
      const impactScore = (reviews?.length || 0) * 10 + totalPhotos * 5 + totalTiktoks * 15 + totalLikes * 3;

      setStats({
        total_reviews: reviews?.length || 0,
        total_photos: totalPhotos,
        total_tiktoks: totalTiktoks,
        total_likes: totalLikes,
        impact_score: impactScore
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-32"></div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-green-600" />
          Your Impact Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <Star className="h-8 w-8 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-blue-600">{stats.total_reviews}</div>
            <div className="text-sm text-gray-600">Reviews</div>
          </div>

          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <Camera className="h-8 w-8 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-purple-600">{stats.total_photos}</div>
            <div className="text-sm text-gray-600">Photos</div>
          </div>

          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <Video className="h-8 w-8 text-orange-600" />
            </div>
            <div className="text-2xl font-bold text-orange-600">{stats.total_tiktoks}</div>
            <div className="text-sm text-gray-600">TikToks</div>
          </div>

          <div className="text-center p-4 bg-red-50 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <Heart className="h-8 w-8 text-red-600" />
            </div>
            <div className="text-2xl font-bold text-red-600">{stats.total_likes}</div>
            <div className="text-sm text-gray-600">Likes</div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-green-50 rounded-lg text-center">
          <div className="text-sm text-gray-600 mb-1">Impact Score</div>
          <div className="text-3xl font-bold text-green-600">{stats.impact_score}</div>
          <Badge className="mt-2 bg-green-100 text-green-800">
            Keep reviewing to boost your score! 🚀
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};

export default ReviewSummaryPanel;
