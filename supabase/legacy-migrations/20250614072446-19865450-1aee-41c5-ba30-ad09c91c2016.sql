
-- Create analytics tables for Phase 6
CREATE TABLE public.restaurant_analytics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES public.restaurants(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  views INTEGER DEFAULT 0,
  profile_visits INTEGER DEFAULT 0,
  menu_views INTEGER DEFAULT 0,
  contact_clicks INTEGER DEFAULT 0,
  website_clicks INTEGER DEFAULT 0,
  phone_clicks INTEGER DEFAULT 0,
  direction_clicks INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(restaurant_id, date)
);

-- Create search analytics table
CREATE TABLE public.search_analytics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  search_term TEXT NOT NULL,
  filters_used JSONB DEFAULT '{}',
  results_count INTEGER DEFAULT 0,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create user activity tracking
CREATE TABLE public.user_activity (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('view', 'search', 'review', 'favorite', 'share')),
  target_type TEXT NOT NULL CHECK (target_type IN ('restaurant', 'menu_item', 'review', 'post')),
  target_id UUID NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create saved searches for advanced filtering
CREATE TABLE public.saved_searches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  search_criteria JSONB NOT NULL,
  is_alert_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on new tables
ALTER TABLE public.restaurant_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.search_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_searches ENABLE ROW LEVEL SECURITY;

-- RLS Policies for restaurant analytics
CREATE POLICY "Restaurant owners can view their analytics" 
  ON public.restaurant_analytics 
  FOR SELECT 
  USING (restaurant_id IN (
    SELECT id FROM public.restaurants WHERE owner_id = auth.uid()
  ));

CREATE POLICY "System can insert analytics" 
  ON public.restaurant_analytics 
  FOR INSERT 
  WITH CHECK (true);

-- RLS Policies for search analytics
CREATE POLICY "System can insert search analytics" 
  ON public.search_analytics 
  FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Users can view their search history" 
  ON public.search_analytics 
  FOR SELECT 
  USING (user_id = auth.uid());

-- RLS Policies for user activity
CREATE POLICY "Users can view their own activity" 
  ON public.user_activity 
  FOR SELECT 
  USING (user_id = auth.uid());

CREATE POLICY "System can insert user activity" 
  ON public.user_activity 
  FOR INSERT 
  WITH CHECK (true);

-- RLS Policies for saved searches
CREATE POLICY "Users can manage their saved searches" 
  ON public.saved_searches 
  FOR ALL 
  USING (user_id = auth.uid());

-- Create function to update restaurant analytics
CREATE OR REPLACE FUNCTION public.track_restaurant_view(restaurant_uuid UUID, activity_type TEXT DEFAULT 'views')
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.restaurant_analytics (restaurant_id, date, views)
  VALUES (restaurant_uuid, CURRENT_DATE, 1)
  ON CONFLICT (restaurant_id, date) 
  DO UPDATE SET 
    views = restaurant_analytics.views + 1,
    profile_visits = CASE WHEN activity_type = 'profile_visits' THEN restaurant_analytics.profile_visits + 1 ELSE restaurant_analytics.profile_visits END,
    menu_views = CASE WHEN activity_type = 'menu_views' THEN restaurant_analytics.menu_views + 1 ELSE restaurant_analytics.menu_views END,
    contact_clicks = CASE WHEN activity_type = 'contact_clicks' THEN restaurant_analytics.contact_clicks + 1 ELSE restaurant_analytics.contact_clicks END,
    website_clicks = CASE WHEN activity_type = 'website_clicks' THEN restaurant_analytics.website_clicks + 1 ELSE restaurant_analytics.website_clicks END,
    phone_clicks = CASE WHEN activity_type = 'phone_clicks' THEN restaurant_analytics.phone_clicks + 1 ELSE restaurant_analytics.phone_clicks END,
    direction_clicks = CASE WHEN activity_type = 'direction_clicks' THEN restaurant_analytics.direction_clicks + 1 ELSE restaurant_analytics.direction_clicks END;
END;
$$;
