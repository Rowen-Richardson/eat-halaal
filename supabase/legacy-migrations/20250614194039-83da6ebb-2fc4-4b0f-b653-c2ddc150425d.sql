
-- Create a storage bucket for restaurant documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('restaurant-documents', 'restaurant-documents', true);

-- Create storage policies for restaurant documents
CREATE POLICY "Anyone can view restaurant documents" ON storage.objects
FOR SELECT USING (bucket_id = 'restaurant-documents');

CREATE POLICY "Authenticated users can upload restaurant documents" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'restaurant-documents' AND 
  auth.role() = 'authenticated'
);

CREATE POLICY "Users can update their own restaurant documents" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'restaurant-documents' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own restaurant documents" ON storage.objects
FOR DELETE USING (
  bucket_id = 'restaurant-documents' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);
