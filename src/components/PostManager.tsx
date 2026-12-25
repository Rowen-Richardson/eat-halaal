
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Plus, Calendar, Type } from 'lucide-react';
import { toast } from 'sonner';

interface Post {
  id: string;
  title: string;
  content: string;
  image_url: string;
  post_type: string;
  is_featured: boolean;
  created_at: string;
}

const PostManager = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    image_url: '',
    post_type: 'general',
    is_featured: false
  });

  useEffect(() => {
    if (user) {
      fetchPosts();
    }
  }, [user]);

  const fetchPosts = async () => {
    try {
      const { data: restaurantData } = await supabase
        .from('spots_with_verification')
        .select('id')
        .eq('claimed_by', user?.id)
        .single();

      if (restaurantData) {
        const { data: postsData } = await supabase
          .from('posts')
          .select('*')
          .eq('spot_id', restaurantData.id)
          .order('created_at', { ascending: false });

        if (postsData) {
          setPosts(postsData);
        }
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const createPost = async () => {
    if (!newPost.body.trim()) {
      toast.error('Please enter post content');
      return;
    }

    try {
      const { data: restaurantData } = await supabase
        .from('spots_with_verification')
        .select('id')
        .eq('claimed_by', user?.id)
        .single();

      if (restaurantData) {
        const { error } = await supabase
          .from('posts')
          .insert({
            spot_id: restaurantData.id,
            title: newPost.title.trim() || null,
            content: newPost.body.trim(),
            image_url: newPost.image_url.trim() || null,
            post_type: newPost.post_type,
            is_featured: newPost.is_featured
          });

        if (error) throw error;

        toast.success('Post created successfully!');
        setShowCreateForm(false);
        setNewPost({
          title: '',
          content: '',
          image_url: '',
          post_type: 'general',
          is_featured: false
        });
        fetchPosts();
      }
    } catch (error) {
      console.error('Error creating post:', error);
      toast.error('Failed to create post');
    }
  };

  const deletePost = async (postId: string) => {
    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId);

      if (error) throw error;

      toast.success('Post deleted successfully!');
      fetchPosts();
    } catch (error) {
      console.error('Error deleting post:', error);
      toast.error('Failed to delete post');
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
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-1/4"></div>
        <div className="h-32 bg-gray-200 rounded"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Manage Posts</h3>
        <Button onClick={() => setShowCreateForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Post
        </Button>
      </div>

      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Post</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title (Optional)
              </label>
              <Input
                value={newPost.title}
                onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                placeholder="Enter post title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content *
              </label>
              <Textarea
                value={newPost.body}
                onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                placeholder="What's happening at your restaurant?"
                rows={4}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Image URL (Optional)
              </label>
              <Input
                value={newPost.image_url}
                onChange={(e) => setNewPost({ ...newPost, image_url: e.target.value })}
                placeholder="Enter image URL"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Post Type
                </label>
                <Select
                  value={newPost.post_type}
                  onValueChange={(value) => setNewPost({ ...newPost, post_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="promotion">Promotion</SelectItem>
                    <SelectItem value="menu_update">Menu Update</SelectItem>
                    <SelectItem value="event">Event</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  checked={newPost.is_featured}
                  onCheckedChange={(checked) => setNewPost({ ...newPost, is_featured: checked })}
                />
                <label className="text-sm font-medium text-gray-700">
                  Featured Post
                </label>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={createPost}>Create Post</Button>
              <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {posts.length > 0 ? (
          posts.map((post) => (
            <Card key={post.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    <Type className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">{getPostTypeLabel(post.post_type)}</span>
                    {post.is_featured && (
                      <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                        Featured
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(post.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                {post.title && (
                  <h4 className="font-medium text-gray-900 mb-2">{post.title}</h4>
                )}
                <p className="text-gray-700 mb-3">{post.body}</p>

                {post.image_url && (
                  <img 
                    src={post.image_url} 
                    alt={post.title || 'Post image'} 
                    className="w-full h-32 object-cover rounded mb-3"
                  />
                )}

                <div className="flex justify-end">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => deletePost(post.id)}
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-600">No posts yet. Create your first post to engage with customers!</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default PostManager;
