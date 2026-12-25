import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Star, X, Upload, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import FileUpload from '@/components/ui/file-upload';

interface Review {
  id: string;
  title: string;
  content: string;
  rating: number;
  photos: string[];
  tiktok_url: string;
}

interface EditReviewDialogProps {
  review: Review | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReviewUpdated: () => void;
}

const EditReviewDialog: React.FC<EditReviewDialogProps> = ({
  review,
  open,
  onOpenChange,
  onReviewUpdated,
}) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: review?.title || '',
    content: review?.body || '',
    rating: review?.rating || 5,
    tiktok_url: review?.tiktok_url || '',
  });
  const [existingPhotos, setExistingPhotos] = useState<string[]>(review?.photos || []);
  const [newPhotos, setNewPhotos] = useState<File[]>([]);
  const [newPhotoUrls, setNewPhotoUrls] = useState<string[]>([]);

  React.useEffect(() => {
    if (review) {
      setFormData({
        title: review.title || '',
        content: review.body || '',
        rating: review.rating || 5,
        tiktok_url: review.tiktok_url || '',
      });
      setExistingPhotos(review.photos || []);
      setNewPhotos([]);
      setNewPhotoUrls([]);
    }
  }, [review]);

  const handleRemoveExistingPhoto = (photoUrl: string) => {
    setExistingPhotos(prev => prev.filter(url => url !== photoUrl));
  };

  const handleAddNewPhoto = (file: File, url: string) => {
    if (file) {
      setNewPhotos(prev => [...prev, file]);
      setNewPhotoUrls(prev => [...prev, url]);
    }
  };

  const handleRemoveNewPhoto = (index: number) => {
    setNewPhotos(prev => prev.filter((_, i) => i !== index));
    setNewPhotoUrls(prev => prev.filter((_, i) => i !== index));
  };

  const uploadPhoto = async (file: File, userId: string): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;
    
    const { data, error } = await supabase.storage
      .from('review-images')
      .upload(fileName, file);

    if (error) throw error;

    return data.path;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!review) return;

    setLoading(true);
    try {
      // Upload new photos if any
      let uploadedPhotoUrls: string[] = [];
      if (newPhotos.length > 0) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        uploadedPhotoUrls = await Promise.all(
          newPhotos.map(photo => uploadPhoto(photo, user.id))
        );
      }

      const { error } = await supabase
        .from('reviews')
        .update({
          title: formData.title,
          body: formData.body,
          rating: formData.rating,
          tiktok_url: formData.tiktok_url,
          updated_at: new Date().toISOString(),
        })
        .eq('id', review.id);

      if (error) throw error;

      if (uploadedPhotoUrls.length > 0) {
        const { data: { user } } = await supabase.auth.getUser();
        const photoRows = uploadedPhotoUrls.map((storagePath) => ({
          review_id: review.id,
          uploader_id: user?.id,
          storage_path: storagePath,
        }));
        const { error: photosError } = await supabase.from('photos').insert(photoRows);
        if (photosError) throw photosError;
      }

      toast({
        title: 'Success',
        description: 'Review updated successfully!',
      });

      onReviewUpdated();
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating review:', error);
      toast({
        title: 'Error',
        description: 'Failed to update review. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Review</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="rating">Rating</Label>
            <div className="flex items-center gap-1 mt-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, rating: star }))}
                  className="p-1"
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= formData.rating
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="title">Title (optional)</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Give your review a title..."
            />
          </div>

          <div>
            <Label htmlFor="content">Review</Label>
            <Textarea
              id="content"
              value={formData.body}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              placeholder="Share your experience..."
              rows={4}
            />
          </div>

          <div>
            <Label>Photos</Label>
            
            {/* Existing Photos */}
            {existingPhotos.length > 0 && (
              <div className="mt-2">
                <p className="text-sm text-gray-600 mb-2">Current Photos:</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {existingPhotos.map((photoUrl, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={photoUrl}
                        alt={`Review photo ${index + 1}`}
                        className="w-full h-24 object-cover rounded border"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveExistingPhoto(photoUrl)}
                        className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* New Photos Preview */}
            {newPhotoUrls.length > 0 && (
              <div className="mt-2">
                <p className="text-sm text-gray-600 mb-2">New Photos to Add:</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {newPhotoUrls.map((url, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={url}
                        alt={`New photo ${index + 1}`}
                        className="w-full h-24 object-cover rounded border border-green-300"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveNewPhoto(index)}
                        className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add New Photo */}
            <div className="mt-2">
              <FileUpload
                id="new-photo"
                label="Add New Photo"
                accept="image/*"
                onChange={handleAddNewPhoto}
                className="mt-2"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="tiktok_url">TikTok URL (optional)</Label>
            <Input
              id="tiktok_url"
              value={formData.tiktok_url}
              onChange={(e) => setFormData(prev => ({ ...prev, tiktok_url: e.target.value }))}
              placeholder="https://tiktok.com/@username/video/..."
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Review'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditReviewDialog;
