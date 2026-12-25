
-- Create promotions table for Phase 4
CREATE TABLE public.promotions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES public.restaurants(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  content_url TEXT, -- For ad content upload
  target_region TEXT, -- Region-based targeting
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  budget DECIMAL(10,2),
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create promotion analytics table
CREATE TABLE public.promotion_analytics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  promotion_id UUID REFERENCES public.promotions(id) ON DELETE CASCADE NOT NULL,
  views INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(promotion_id, date)
);

-- Create posts table for Phase 5 (Social Feed)
CREATE TABLE public.posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES public.restaurants(id) ON DELETE CASCADE NOT NULL,
  title TEXT,
  content TEXT NOT NULL,
  image_url TEXT,
  post_type TEXT DEFAULT 'general' CHECK (post_type IN ('general', 'promotion', 'menu_update', 'event')),
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create staff reviews table for Phase 5 (Staff Reviews & Tipping)
CREATE TABLE public.staff_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  staff_id UUID REFERENCES public.restaurant_staff(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create tips table for staff tipping
CREATE TABLE public.tips (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  staff_id UUID REFERENCES public.restaurant_staff(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_reference TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotion_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tips ENABLE ROW LEVEL SECURITY;

-- RLS Policies for promotions
CREATE POLICY "Restaurant owners can manage their promotions" 
  ON public.promotions 
  FOR ALL 
  USING (restaurant_id IN (
    SELECT id FROM public.restaurants WHERE owner_id = auth.uid()
  ));

CREATE POLICY "Public can view active promotions" 
  ON public.promotions 
  FOR SELECT 
  USING (status = 'active' AND start_date <= now() AND end_date >= now());

-- RLS Policies for promotion analytics
CREATE POLICY "Restaurant owners can view their promotion analytics" 
  ON public.promotion_analytics 
  FOR SELECT 
  USING (promotion_id IN (
    SELECT id FROM public.promotions WHERE restaurant_id IN (
      SELECT id FROM public.restaurants WHERE owner_id = auth.uid()
    )
  ));

-- RLS Policies for posts
CREATE POLICY "Restaurant owners can manage their posts" 
  ON public.posts 
  FOR ALL 
  USING (restaurant_id IN (
    SELECT id FROM public.restaurants WHERE owner_id = auth.uid()
  ));

CREATE POLICY "Public can view posts" 
  ON public.posts 
  FOR SELECT 
  USING (true);

-- RLS Policies for staff reviews
CREATE POLICY "Users can create staff reviews" 
  ON public.staff_reviews 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own staff reviews" 
  ON public.staff_reviews 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Restaurant owners can view reviews for their staff" 
  ON public.staff_reviews 
  FOR SELECT 
  USING (staff_id IN (
    SELECT id FROM public.restaurant_staff WHERE restaurant_id IN (
      SELECT id FROM public.restaurants WHERE owner_id = auth.uid()
    )
  ));

CREATE POLICY "Public can view staff reviews" 
  ON public.staff_reviews 
  FOR SELECT 
  USING (true);

-- RLS Policies for tips
CREATE POLICY "Users can create tips" 
  ON public.tips 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own tips" 
  ON public.tips 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Staff can view tips for themselves" 
  ON public.tips 
  FOR SELECT 
  USING (staff_id IN (
    SELECT id FROM public.restaurant_staff WHERE restaurant_id IN (
      SELECT id FROM public.restaurants WHERE owner_id = auth.uid()
    )
  ));
