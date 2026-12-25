
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, MessageSquare, Share2, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Post {
  id: string;
  title: string;
  content: string;
  image_url: string;
  post_type: string;
  is_featured: boolean;
  created_at: string;
  restaurant: {
    id: string;
    name: string;
    city: string;
    is_verified: boolean;
  };
}

const SocialFeed = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const { data: postsData } = await supabase
        .from('posts')
        .select(`
          id,
          title,
          content,
          image_url,
          post_type,
          is_featured,
          created_at,
          restaurant:restaurants(
            id,
            name,
            city,
            is_verified
          )
        `)
        .order('created_at', { ascending: false })
        .limit(20);

      if (postsData) {
        setPosts(postsData);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPostTypeColor = (type: string) => {
    switch (type) {
      case 'promotion': return 'bg-yellow-100 text-yellow-800';
      case 'menu_update': return 'bg-green-100 text-green-800';
      case 'event': return 'bg-purple-100 text-purple-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const getPostTypeLabel = (type: string) => {
    switch (type) {
      case 'promotion': return 'Promotion';
      case 'menu_update': return 'Menu Update';
      case 'event': return 'Event';
      default: return 'General';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-20 bg-gray-200 rounded mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Restaurant Updates</h2>
      
      {posts.length > 0 ? (
        posts.map((post) => (
          <Card key={post.id} className={post.is_featured ? 'ring-2 ring-green-500' : ''}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 font-semibold">
                      {post.restaurant.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{post.restaurant.name}</h3>
                      {post.restaurant.is_verified && (
                        <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <MapPin className="h-3 w-3" />
                      <span>{post.restaurant.city}</span>
                      <span>•</span>
                      <span>{new Date(post.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <Badge className={getPostTypeColor(post.post_type)}>
                  {getPostTypeLabel(post.post_type)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {post.title && (
                <h4 className="font-medium text-gray-900 mb-2">{post.title}</h4>
              )}
              <p className="text-gray-700 mb-4">{post.content}</p>
              
              {post.image_url && (
                <div className="mb-4">
                  <img 
                    src={post.image_url} 
                    alt={post.title || 'Post image'} 
                    className="w-full h-64 object-cover rounded-lg"
                  />
                </div>
              )}

              <div className="flex items-center gap-6 pt-3 border-t border-gray-200">
                <Button variant="ghost" size="sm" className="text-gray-600 hover:text-red-600">
                  <Heart className="h-4 w-4 mr-1" />
                  Like
                </Button>
                <Button variant="ghost" size="sm" className="text-gray-600 hover:text-blue-600">
                  <MessageSquare className="h-4 w-4 mr-1" />
                  Comment
                </Button>
                <Button variant="ghost" size="sm" className="text-gray-600 hover:text-green-600">
                  <Share2 className="h-4 w-4 mr-1" />
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>
        ))
      ) : (
        <Card>
          <CardContent className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
            <p className="text-gray-600">Check back later for restaurant updates and news!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SocialFeed;
