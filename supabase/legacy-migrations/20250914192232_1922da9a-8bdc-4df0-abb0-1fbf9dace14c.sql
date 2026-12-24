-- Add image_url field to restaurants table to store restaurant preview images
ALTER TABLE public.restaurants 
ADD COLUMN image_url text;