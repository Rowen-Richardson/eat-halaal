
import React, { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface ReviewLikeButtonProps {
  reviewId: string;
  className?: string;
}

const ReviewLikeButton = ({ reviewId, className = '' }: ReviewLikeButtonProps) => {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLikeStatus();
  }, [reviewId, user]);

  const fetchLikeStatus = async () => {
    if (!user || !reviewId) return;

    try {
      const { data, error } = await supabase
        .from('likes')
        .select('user_id')
        .eq('user_id', user.id)
        .eq('target_type', 'review')
        .eq('target_id', reviewId)
        .maybeSingle();

      if (error) throw error;
      setIsLiked(!!data);
    } catch (error) {
      console.error('Error fetching like status:', error);
    }
  };

  const handleToggleLike = async () => {
    if (!user) {
      toast.error('Please sign in to like reviews');
      return;
    }

    if (loading) return;
    setLoading(true);

    try {
      if (isLiked) {
        // Unlike
        const { error } = await supabase
          .from('likes')
          .delete()
          .eq('user_id', user.id)
          .eq('target_type', 'review')
          .eq('target_id', reviewId);

        if (error) throw error;
        setIsLiked(false);
      } else {
        // Like
        const { error } = await supabase
          .from('likes')
          .insert({
            user_id: user.id,
            target_type: 'review',
            target_id: reviewId
          });

        if (error) throw error;
        setIsLiked(true);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      toast.error('Failed to update like status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleToggleLike}
      disabled={loading}
      className={`p-2 ${className}`}
    >
      <Heart 
        className={`h-4 w-4 ${isLiked ? 'fill-red-500 text-red-500' : 'text-gray-500'}`} 
      />
    </Button>
  );
};

export default ReviewLikeButton;
