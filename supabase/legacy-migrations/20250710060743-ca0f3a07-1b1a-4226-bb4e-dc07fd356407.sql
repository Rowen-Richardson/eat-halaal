-- Fix restaurant ratings and review counts by recalculating them
UPDATE public.restaurants 
SET 
  average_rating = (
    SELECT COALESCE(AVG(rating), 0) 
    FROM public.reviews 
    WHERE restaurant_id = restaurants.id
  ),
  total_reviews = (
    SELECT COUNT(*) 
    FROM public.reviews 
    WHERE restaurant_id = restaurants.id
  )
WHERE id IN (
  SELECT DISTINCT restaurant_id 
  FROM public.reviews
);

-- Ensure the trigger function is working correctly
CREATE OR REPLACE FUNCTION public.update_restaurant_rating()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    UPDATE public.restaurants
    SET 
      average_rating = (
        SELECT COALESCE(AVG(rating), 0) 
        FROM public.reviews 
        WHERE restaurant_id = NEW.restaurant_id
      ),
      total_reviews = (
        SELECT COUNT(*) 
        FROM public.reviews 
        WHERE restaurant_id = NEW.restaurant_id
      )
    WHERE id = NEW.restaurant_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.restaurants
    SET 
      average_rating = (
        SELECT COALESCE(AVG(rating), 0) 
        FROM public.reviews 
        WHERE restaurant_id = OLD.restaurant_id
      ),
      total_reviews = (
        SELECT COUNT(*) 
        FROM public.reviews 
        WHERE restaurant_id = OLD.restaurant_id
      )
    WHERE id = OLD.restaurant_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- Recreate the trigger to ensure it's active
DROP TRIGGER IF EXISTS update_restaurant_rating_trigger ON public.reviews;
CREATE TRIGGER update_restaurant_rating_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.update_restaurant_rating();