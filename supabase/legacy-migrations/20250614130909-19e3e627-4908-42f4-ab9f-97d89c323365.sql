
-- Remove the unique constraint that prevents multiple reviews per user per restaurant
ALTER TABLE public.reviews DROP CONSTRAINT IF EXISTS reviews_user_id_restaurant_id_key;
