
-- Drop existing policy if it exists to avoid conflicts
DROP POLICY IF EXISTS "Restaurant owners can view their analytics" ON public.restaurant_analytics;

-- Create the policy again
CREATE POLICY "Restaurant owners can view their analytics" 
ON public.restaurant_analytics 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.restaurants r 
    WHERE r.id = restaurant_analytics.restaurant_id 
    AND r.owner_id = auth.uid()
  )
);

-- Add missing columns that might not exist
ALTER TABLE public.restaurant_claims 
ADD COLUMN IF NOT EXISTS reviewed_by uuid REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS reviewed_at timestamp with time zone;

ALTER TABLE public.restaurants 
ADD COLUMN IF NOT EXISTS subscription_tier text DEFAULT 'basic';

ALTER TABLE public.menu_items 
ADD COLUMN IF NOT EXISTS view_count integer DEFAULT 0;

-- Ensure restaurant_analytics table exists with all needed columns
CREATE TABLE IF NOT EXISTS public.restaurant_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid REFERENCES public.restaurants(id) ON DELETE CASCADE,
  date date NOT NULL,
  views integer DEFAULT 0,
  profile_visits integer DEFAULT 0,
  menu_views integer DEFAULT 0,
  contact_clicks integer DEFAULT 0,
  website_clicks integer DEFAULT 0,
  phone_clicks integer DEFAULT 0,
  direction_clicks integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(restaurant_id, date)
);

-- Enable RLS if not already enabled
ALTER TABLE public.restaurant_analytics ENABLE ROW LEVEL SECURITY;
