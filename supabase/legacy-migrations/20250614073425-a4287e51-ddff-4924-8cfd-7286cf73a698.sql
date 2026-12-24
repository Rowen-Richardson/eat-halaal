
-- Create notifications system
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('review_like', 'new_restaurant', 'review_reply', 'promotion', 'system')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  data JSONB DEFAULT '{}',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create user follows system
CREATE TABLE public.user_follows (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  follower_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  following_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(follower_id, following_id)
);

-- Create review likes system
CREATE TABLE public.review_likes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  review_id UUID REFERENCES public.reviews(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, review_id)
);

-- Create payment receipts table
CREATE TABLE public.payment_receipts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES public.restaurants(id) ON DELETE CASCADE NOT NULL,
  amount NUMERIC NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('subscription', 'promotion')),
  description TEXT NOT NULL,
  payment_reference TEXT,
  receipt_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add menu visibility toggles to restaurants
ALTER TABLE public.restaurants 
ADD COLUMN menu_sections_visibility JSONB DEFAULT '{"appetizers": true, "mains": true, "desserts": true, "beverages": true}';

-- Add view counts to menu items (if not exists)
ALTER TABLE public.menu_items 
ADD COLUMN IF NOT EXISTS view_count INTEGER DEFAULT 0;

-- Enable RLS on new tables
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_receipts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for notifications
CREATE POLICY "Users can view their own notifications" 
  ON public.notifications 
  FOR SELECT 
  USING (user_id = auth.uid());

CREATE POLICY "Users can update their own notifications" 
  ON public.notifications 
  FOR UPDATE 
  USING (user_id = auth.uid());

CREATE POLICY "System can insert notifications" 
  ON public.notifications 
  FOR INSERT 
  WITH CHECK (true);

-- RLS Policies for user follows
CREATE POLICY "Users can manage their follows" 
  ON public.user_follows 
  FOR ALL 
  USING (follower_id = auth.uid() OR following_id = auth.uid());

-- RLS Policies for review likes
CREATE POLICY "Users can manage their review likes" 
  ON public.review_likes 
  FOR ALL 
  USING (user_id = auth.uid());

CREATE POLICY "Anyone can view review likes" 
  ON public.review_likes 
  FOR SELECT 
  USING (true);

-- RLS Policies for payment receipts
CREATE POLICY "Restaurant owners can view their receipts" 
  ON public.payment_receipts 
  FOR SELECT 
  USING (restaurant_id IN (
    SELECT id FROM public.restaurants WHERE owner_id = auth.uid()
  ));

-- Create trigger for review likes notifications
CREATE OR REPLACE FUNCTION public.notify_review_like()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  review_author_id UUID;
  reviewer_name TEXT;
BEGIN
  -- Get the review author and liker's name
  SELECT r.user_id, p.full_name INTO review_author_id, reviewer_name
  FROM public.reviews r
  JOIN public.profiles p ON p.id = NEW.user_id
  WHERE r.id = NEW.review_id;
  
  -- Don't notify if user likes their own review
  IF review_author_id != NEW.user_id THEN
    INSERT INTO public.notifications (user_id, type, title, message, data)
    VALUES (
      review_author_id,
      'review_like',
      'Someone liked your review!',
      reviewer_name || ' liked your review',
      jsonb_build_object('review_id', NEW.review_id, 'liker_id', NEW.user_id)
    );
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_review_like_created
  AFTER INSERT ON public.review_likes
  FOR EACH ROW EXECUTE FUNCTION public.notify_review_like();
