
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Eye, Plus, Edit2, Star, User } from 'lucide-react';

interface ReviewPhoto {
  id: string;
  photo_url: string;
  review: {
    id: string;
    title: string;
    rating: number;
    content: string;
    created_at: string;
    profiles: {
      full_name: string;
    };
  };
  inGallery?: boolean;
}

interface ReviewPhotoManagerProps {
  restaurantId: string;
}

const ReviewPhotoManager: React.FC<ReviewPhotoManagerProps> = ({ restaurantId }) => {
  const [reviewPhotos, setReviewPhotos] = useState<ReviewPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<ReviewPhoto | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [galleryData, setGalleryData] = useState({
    title: '',
    description: '',
    is_featured: false
  });

  useEffect(() => {
    fetchReviewPhotos();
  }, [restaurantId]);

  const fetchReviewPhotos = async () => {
    try {
      // Fetch reviews with photos for this restaurant
      const { data: reviews, error: reviewError } = await supabase
        .from('reviews')
        .select(`
          id,
          title,
          rating,
          content,
          created_at,
          photos,
          profiles (
            full_name
          )
        `)
        .eq('restaurant_id', restaurantId)
        .not('photos', 'is', null)
        .order('created_at', { ascending: false });

      if (reviewError) {
        console.error('Error fetching reviews with photos:', reviewError);
        return;
      }

      // Get existing gallery items from reviews
      const { data: galleryItems, error: galleryError } = await supabase
        .from('restaurant_media')
        .select('source_id, image_url')
        .eq('restaurant_id', restaurantId)
        .eq('source_type', 'review_photo');

      if (galleryError) {
        console.error('Error fetching gallery items:', galleryError);
      }

      const galleryUrls = new Set(galleryItems?.map(item => item.image_url) || []);

      // Flatten review photos and mark which ones are in gallery
      const allPhotos: ReviewPhoto[] = [];
      
      reviews?.forEach(review => {
        if (review.photos && Array.isArray(review.photos)) {
          review.photos.forEach(photoUrl => {
            allPhotos.push({
              id: `${review.id}-${photoUrl}`,
              photo_url: photoUrl,
              review: review,
              inGallery: galleryUrls.has(photoUrl)
            });
          });
        }
      });

      setReviewPhotos(allPhotos);
    } catch (error) {
      console.error('Error fetching review photos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToGallery = (photo: ReviewPhoto) => {
    setSelectedPhoto(photo);
    setGalleryData({
      title: photo.review.title || 'Review Photo',
      description: '',
      is_featured: false
    });
    setShowDialog(true);
  };

  const submitToGallery = async () => {
    if (!selectedPhoto) return;

    try {
      const { error } = await supabase
        .from('restaurant_media')
        .insert({
          restaurant_id: restaurantId,
          image_url: selectedPhoto.photo_url,
          title: galleryData.title,
          description: galleryData.description,
          source_type: 'review_photo',
          source_id: selectedPhoto.review.id,
          is_featured: galleryData.is_featured
        });

      if (error) {
        toast.error('Failed to add photo to gallery');
        console.error('Error adding to gallery:', error);
        return;
      }

      toast.success('Photo added to gallery successfully!');
      setShowDialog(false);
      setSelectedPhoto(null);
      fetchReviewPhotos(); // Refresh to update the inGallery status
    } catch (error) {
      console.error('Error adding photo to gallery:', error);
      toast.error('Failed to add photo to gallery');
    }
  };

  const removeFromGallery = async (photo: ReviewPhoto) => {
    try {
      const { error } = await supabase
        .from('restaurant_media')
        .delete()
        .eq('restaurant_id', restaurantId)
        .eq('image_url', photo.photo_url)
        .eq('source_type', 'review_photo');

      if (error) {
        toast.error('Failed to remove photo from gallery');
        console.error('Error removing from gallery:', error);
        return;
      }

      toast.success('Photo removed from gallery');
      fetchReviewPhotos(); // Refresh to update the inGallery status
    } catch (error) {
      console.error('Error removing photo from gallery:', error);
      toast.error('Failed to remove photo from gallery');
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Review Photos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Review Photos</CardTitle>
          <p className="text-sm text-gray-600">
            Manage photos from customer reviews. You can add approved photos to your media gallery.
          </p>
        </CardHeader>
        <CardContent>
          {reviewPhotos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviewPhotos.map((photo) => (
                <div key={photo.id} className="border rounded-lg p-4 space-y-3">
                  <img
                    src={photo.photo_url}
                    alt="Review photo"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 ${
                              i < photo.review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">
                        {photo.review.rating}/5
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <User className="h-3 w-3" />
                      <span>{photo.review.profiles?.full_name || 'Anonymous'}</span>
                    </div>
                    
                    {photo.review.title && (
                      <h4 className="font-medium text-sm line-clamp-2">{photo.review.title}</h4>
                    )}
                    
                    <p className="text-sm text-gray-600 line-clamp-3">{photo.review.content}</p>
                    
                    <div className="flex items-center gap-2">
                      {photo.inGallery ? (
                        <>
                          <Badge variant="secondary" className="text-green-700 bg-green-100">
                            <Eye className="h-3 w-3 mr-1" />
                            In Gallery
                          </Badge>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeFromGallery(photo)}
                          >
                            Remove
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAddToGallery(photo)}
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Add to Gallery
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No review photos available</p>
              <p className="text-sm text-gray-400 mt-2">
                Photos from customer reviews will appear here
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Photo to Gallery</DialogTitle>
          </DialogHeader>
          
          {selectedPhoto && (
            <div className="space-y-4">
              <img
                src={selectedPhoto.photo_url}
                alt="Selected photo"
                className="w-full h-48 object-cover rounded-lg"
              />
              
              <div className="space-y-3">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={galleryData.title}
                    onChange={(e) => setGalleryData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter a title for this photo"
                  />
                </div>
                
                <div>
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    value={galleryData.description}
                    onChange={(e) => setGalleryData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Add a description..."
                    rows={3}
                  />
                </div>
                
                <div>
                  <Label htmlFor="featured">Featured Photo</Label>
                  <Select 
                    value={galleryData.is_featured.toString()} 
                    onValueChange={(value) => setGalleryData(prev => ({ ...prev, is_featured: value === 'true' }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="false">Regular Photo</SelectItem>
                      <SelectItem value="true">Featured Photo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button onClick={submitToGallery} className="flex-1">
                  Add to Gallery
                </Button>
                <Button variant="outline" onClick={() => setShowDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ReviewPhotoManager;
