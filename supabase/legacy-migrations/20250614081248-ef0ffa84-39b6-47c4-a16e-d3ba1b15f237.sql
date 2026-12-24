
-- Add Halaal certification fields to restaurants table
ALTER TABLE public.restaurants 
ADD COLUMN halaal_certificate_image_url text,
ADD COLUMN verification_status text DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
ADD COLUMN verification_notes text;

-- Add TikTok embed support to reviews (column already exists, just ensure it's there)
-- ALTER TABLE public.reviews ADD COLUMN tiktok_url text; -- Already exists

-- Add gamification fields to profiles
ALTER TABLE public.profiles
ADD COLUMN review_count integer DEFAULT 0,
ADD COLUMN level_points integer DEFAULT 0,
ADD COLUMN current_level text DEFAULT 'Foodie' CHECK (current_level IN ('Foodie', 'Food Explorer', 'Food Critic', 'Elite Critic', 'Master Foodie'));

-- Create a table for user favorites/bookmarks
CREATE TABLE IF NOT EXISTS public.user_bookmarks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  restaurant_id uuid REFERENCES public.restaurants(id) ON DELETE CASCADE,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(user_id, restaurant_id)
);

-- Enable RLS on bookmarks
ALTER TABLE public.user_bookmarks ENABLE ROW LEVEL SECURITY;

-- Create policies for bookmarks
CREATE POLICY "Users can view their own bookmarks" ON public.user_bookmarks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own bookmarks" ON public.user_bookmarks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own bookmarks" ON public.user_bookmarks
  FOR DELETE USING (auth.uid() = user_id);

-- Add promotion management fields (tables already exist, add missing columns)
ALTER TABLE public.promotions
ADD COLUMN IF NOT EXISTS image_url text,
ADD COLUMN IF NOT EXISTS click_count integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS view_count integer DEFAULT 0;

-- Create a trigger to update profile review_count when reviews are added/deleted
CREATE OR REPLACE FUNCTION update_user_review_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.profiles 
    SET review_count = review_count + 1,
        level_points = level_points + 10
    WHERE id = NEW.user_id;
    
    -- Update level based on points
    UPDATE public.profiles 
    SET current_level = CASE 
      WHEN level_points >= 500 THEN 'Master Foodie'
      WHEN level_points >= 200 THEN 'Elite Critic'
      WHEN level_points >= 100 THEN 'Food Critic'
      WHEN level_points >= 50 THEN 'Food Explorer'
      ELSE 'Foodie'
    END
    WHERE id = NEW.user_id;
    
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.profiles 
    SET review_count = GREATEST(0, review_count - 1),
        level_points = GREATEST(0, level_points - 10)
    WHERE id = OLD.user_id;
    
    -- Update level based on points
    UPDATE public.profiles 
    SET current_level = CASE 
      WHEN level_points >= 500 THEN 'Master Foodie'
      WHEN level_points >= 200 THEN 'Elite Critic'
      WHEN level_points >= 100 THEN 'Food Critic'
      WHEN level_points >= 50 THEN 'Food Explorer'
      ELSE 'Foodie'
    END
    WHERE id = OLD.user_id;
    
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create the trigger
DROP TRIGGER IF EXISTS update_review_count_trigger ON public.reviews;
CREATE TRIGGER update_review_count_trigger
  AFTER INSERT OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION update_user_review_count();

-- Create a table for the roulette game history
CREATE TABLE IF NOT EXISTS public.roulette_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  restaurant_id uuid REFERENCES public.restaurants(id) ON DELETE CASCADE,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on roulette history
ALTER TABLE public.roulette_history ENABLE ROW LEVEL SECURITY;

-- Create policies for roulette history
CREATE POLICY "Users can view their own roulette history" ON public.roulette_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own roulette history" ON public.roulette_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);
