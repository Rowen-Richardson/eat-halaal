
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, Heart, MessageSquare, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

interface FeedItem {
  id: string;
  title: string;
  content: string;
  rating: number;
  created_at: string;
  user: {
    id: string;
    display_name: string;
  };
  spot: {
    id: string;
    name: string;
    city: string;
  };
  likes_count: number;
  user_has_liked: boolean;
}

const UserFeed = () => {
  const { user } = useAuth();
  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [followingCount, setFollowingCount] = useState(0);

  useEffect(() => {
    if (user) {
      fetchFeed();
      fetchFollowingCount();
    }
  }, [user]);

  const fetchFeed = async () => {
    try {
      // First get the user IDs that the current user follows
      const { data: followingData, error: followingError } = await supabase
        .from('follows')
        .select('followee_id')
        .eq('follower_id', user?.id);

      if (followingError) throw followingError;

      const followingIds = followingData?.map(f => f.followee_id) || [];

      if (followingIds.length === 0) {
        setFeedItems([]);
        setLoading(false);
        return;
      }

      // Get reviews from users that the current user follows
      const { data, error } = await supabase
        .from('reviews')
        .select(`
          id,
          title,
          content,
          rating,
          created_at,
          user:profiles!reviews_user_id_fkey(id, display_name),
          spot:spots(id, name, city)
        `)
        .in('user_id', followingIds)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      // Get like counts and user's like status for each review
      const reviewsWithLikes = await Promise.all(
        (data || []).map(async (review) => {
          const { data: likesData } = await supabase
            .from('likes')
            .select('user_id')
            .eq('target_type', 'review').eq('target_id', review.id);

          const likes_count = likesData?.length || 0;
          const user_has_liked = likesData?.some(like => like.user_id === user?.id) || false;

          return {
            ...review,
            likes_count,
            user_has_liked
          };
        })
      );

      setFeedItems(reviewsWithLikes);
    } catch (error) {
      console.error('Error fetching feed:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFollowingCount = async () => {
    try {
      const { count } = await supabase
        .from('follows')
        .select('*', { count: 'exact' })
        .eq('follower_id', user?.id);

      setFollowingCount(count || 0);
    } catch (error) {
      console.error('Error fetching following count:', error);
    }
  };

  const toggleLike = async (reviewId: string) => {
    try {
      const item = feedItems.find(item => item.id === reviewId);
      if (!item) return;

      if (item.user_has_liked) {
        // Unlike
        await supabase
          .from('likes')
          .delete()
          .eq('target_type', 'review').eq('target_id', reviewId)
          .eq('user_id', user?.id);

        setFeedItems(prev => prev.map(item => 
          item.id === reviewId 
            ? { ...item, likes_count: item.likes_count - 1, user_has_liked: false }
            : item
        ));
      } else {
        // Like
        await supabase
          .from('likes')
          .insert({ target_type: 'review', target_id: reviewId, user_id: user?.id });

        setFeedItems(prev => prev.map(item => 
          item.id === reviewId 
            ? { ...item, likes_count: item.likes_count + 1, user_has_liked: true }
            : item
        ));
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your Feed</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Your Feed</span>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Users className="h-4 w-4" />
            Following {followingCount}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {feedItems.length === 0 ? (
          <div className="text-center py-8">
            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Your feed is empty</h3>
            <p className="text-gray-600 mb-4">Follow other users to see their reviews here!</p>
            <Link to="/restaurants">
              <Button>Discover Restaurants</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {feedItems.map((item) => (
              <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium text-gray-900">{item.user.display_name}</p>
                    <Link 
                      to={`/restaurant/${item.spot.id}`}
                      className="text-green-600 hover:text-green-700"
                    >
                      {item.spot.name}, {item.spot.city}
                    </Link>
                  </div>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < item.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                
                {item.title && (
                  <h4 className="font-medium text-gray-900 mb-2">{item.title}</h4>
                )}
                
                {item.body && (
                  <p className="text-gray-700 mb-3">{item.body}</p>
                )}
                
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>{formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleLike(item.id)}
                    className={item.user_has_liked ? 'text-red-600' : 'text-gray-600'}
                  >
                    <Heart className={`h-4 w-4 mr-1 ${item.user_has_liked ? 'fill-current' : ''}`} />
                    {item.likes_count}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default UserFeed;
