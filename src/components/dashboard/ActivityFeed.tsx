
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Heart, Bookmark, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';

interface ActivityItem {
  id: string;
  type: 'review' | 'like' | 'bookmark';
  created_at: string;
  restaurant_name: string;
  restaurant_id: string;
  rating?: number;
  title?: string;
  likes_count?: number;
}

const ActivityFeed = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchActivities();
    }
  }, [user]);

  const fetchActivities = async () => {
    try {
      // Get recent reviews
      const { data: reviews, error: reviewsError } = await supabase
        .from('reviews')
        .select(`
          id,
          title,
          rating,
          created_at,
          restaurants (id, name)
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (reviewsError) throw reviewsError;

      // Get recent bookmarks
      const { data: bookmarks, error: bookmarksError } = await supabase
        .from('want_to_go')
        .select(`
          id,
          created_at,
          restaurants (id, name)
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(3);

      if (bookmarksError) throw bookmarksError;

      // Combine and sort activities
      const allActivities: ActivityItem[] = [
        ...(reviews?.map(review => ({
          id: review.id,
          type: 'review' as const,
          created_at: review.created_at,
          restaurant_name: review.restaurants.name,
          restaurant_id: review.restaurants.id,
          rating: review.rating,
          title: review.title
        })) || []),
        ...(bookmarks?.map(bookmark => ({
          id: bookmark.id,
          type: 'bookmark' as const,
          created_at: bookmark.created_at,
          restaurant_name: bookmark.restaurants.name,
          restaurant_id: bookmark.restaurants.id
        })) || [])
      ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      setActivities(allActivities.slice(0, 10));
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'review':
        return <Star className="h-4 w-4 text-yellow-500" />;
      case 'bookmark':
        return <Bookmark className="h-4 w-4 text-blue-500" />;
      default:
        return <Heart className="h-4 w-4 text-red-500" />;
    }
  };

  const getActivityText = (activity: ActivityItem) => {
    switch (activity.type) {
      case 'review':
        return `Reviewed ${activity.restaurant_name}`;
      case 'bookmark':
        return `Bookmarked ${activity.restaurant_name}`;
      default:
        return `Activity at ${activity.restaurant_name}`;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-3 animate-pulse">
                <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2 mt-1"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-green-600" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No recent activity</p>
            <p className="text-sm text-gray-500 mt-1">Start reviewing restaurants to see your activity here!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex-shrink-0">
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <Link 
                    to={`/restaurants/${activity.restaurant_id}`}
                    className="text-sm font-medium text-gray-900 hover:text-green-600"
                  >
                    {getActivityText(activity)}
                  </Link>
                  {activity.rating && (
                    <div className="flex items-center gap-1 mt-1">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 ${
                              i < activity.rating! ? 'text-yellow-400 fill-current' : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      {activity.title && (
                        <span className="text-xs text-gray-500">• {activity.title}</span>
                      )}
                    </div>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ActivityFeed;
