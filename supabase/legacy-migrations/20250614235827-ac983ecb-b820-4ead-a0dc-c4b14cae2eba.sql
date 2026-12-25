
-- Create restaurant_media table to store photos in the media gallery
CREATE TABLE public.restaurant_media (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  title TEXT,
  description TEXT,
  source_type TEXT NOT NULL DEFAULT 'restaurant_upload', -- 'restaurant_upload' or 'review_photo'
  source_id UUID, -- reference to review_id if from review
  is_featured BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0,
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add RLS policies
ALTER TABLE public.restaurant_media ENABLE ROW LEVEL SECURITY;

-- Anyone can view restaurant media
CREATE POLICY "Anyone can view restaurant media" ON public.restaurant_media
FOR SELECT USING (true);

-- Restaurant owners can manage their media
CREATE POLICY "Restaurant owners can manage their media" ON public.restaurant_media
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.restaurants r
    WHERE r.id = restaurant_id 
    AND (r.owner_id = auth.uid() OR 
         EXISTS (SELECT 1 FROM public.restaurant_claims rc 
                WHERE rc.restaurant_id = r.id 
                AND rc.user_id = auth.uid() 
                AND rc.status = 'approved'))
  )
);

-- Authenticated users can insert media (for restaurant uploads)
CREATE POLICY "Authenticated users can upload restaurant media" ON public.restaurant_media
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Create storage bucket for restaurant media
INSERT INTO storage.buckets (id, name, public)
VALUES ('restaurant-media', 'restaurant-media', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for restaurant media
CREATE POLICY "Anyone can view restaurant media files" ON storage.objects
FOR SELECT USING (bucket_id = 'restaurant-media');

CREATE POLICY "Authenticated users can upload restaurant media files" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'restaurant-media' AND 
  auth.role() = 'authenticated'
);

CREATE POLICY "Users can update their own restaurant media files" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'restaurant-media' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own restaurant media files" ON storage.objects
FOR DELETE USING (
  bucket_id = 'restaurant-media' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);
