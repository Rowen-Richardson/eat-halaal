
-- Create review likes table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.review_likes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  review_id UUID REFERENCES public.reviews(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, review_id)
);

-- Create user follows table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.user_follows (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  follower_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  following_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(follower_id, following_id)
);

-- Enable RLS on review_likes if not already enabled
ALTER TABLE public.review_likes ENABLE ROW LEVEL SECURITY;

-- Enable RLS on user_follows if not already enabled
ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist and recreate them
DROP POLICY IF EXISTS "Users can manage their review likes" ON public.review_likes;
DROP POLICY IF EXISTS "Anyone can view review likes" ON public.review_likes;
DROP POLICY IF EXISTS "Users can manage their follows" ON public.user_follows;

-- RLS Policies for review_likes
CREATE POLICY "Users can manage their review likes" 
  ON public.review_likes 
  FOR ALL 
  USING (user_id = auth.uid());

CREATE POLICY "Anyone can view review likes" 
  ON public.review_likes 
  FOR SELECT 
  USING (true);

-- RLS Policies for user_follows
CREATE POLICY "Users can manage their follows" 
  ON public.user_follows 
  FOR ALL 
  USING (follower_id = auth.uid() OR following_id = auth.uid());

-- Create or replace function to get review like counts
CREATE OR REPLACE FUNCTION get_review_like_count(review_uuid UUID)
RETURNS INTEGER
LANGUAGE sql
STABLE
AS $$
  SELECT COUNT(*)::INTEGER 
  FROM public.review_likes 
  WHERE review_id = review_uuid;
$$;

-- Create or replace function to check if user liked a review
CREATE OR REPLACE FUNCTION user_liked_review(review_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.review_likes 
    WHERE review_id = review_uuid AND user_id = user_uuid
  );
$$;

-- Create or replace function to check if user follows another user
CREATE OR REPLACE FUNCTION user_follows_user(follower_uuid UUID, following_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.user_follows 
    WHERE follower_id = follower_uuid AND following_id = following_uuid
  );
$$;

-- Create or replace function to get follower count
CREATE OR REPLACE FUNCTION get_follower_count(user_uuid UUID)
RETURNS INTEGER
LANGUAGE sql
STABLE
AS $$
  SELECT COUNT(*)::INTEGER 
  FROM public.user_follows 
  WHERE following_id = user_uuid;
$$;

-- Create or replace function to get following count
CREATE OR REPLACE FUNCTION get_following_count(user_uuid UUID)
RETURNS INTEGER
LANGUAGE sql
STABLE
AS $$
  SELECT COUNT(*)::INTEGER 
  FROM public.user_follows 
  WHERE follower_id = user_uuid;
$$;
