
-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Restaurant owners can update their restaurants" ON public.restaurants;
DROP POLICY IF EXISTS "Restaurant owners can delete their restaurants" ON public.restaurants;
DROP POLICY IF EXISTS "Anyone can view active restaurants" ON public.restaurants;
DROP POLICY IF EXISTS "Authenticated users can insert restaurants" ON public.restaurants;

-- Add RLS policies for restaurants table to allow authenticated users to insert restaurants
CREATE POLICY "Authenticated users can insert restaurants" 
  ON public.restaurants 
  FOR INSERT 
  TO authenticated 
  WITH CHECK (true);

-- Allow authenticated users to view all active restaurants
CREATE POLICY "Anyone can view active restaurants" 
  ON public.restaurants 
  FOR SELECT 
  USING (is_active = true);

-- Allow restaurant owners to update their own restaurants
CREATE POLICY "Restaurant owners can update their restaurants" 
  ON public.restaurants 
  FOR UPDATE 
  TO authenticated 
  USING (owner_id = auth.uid() OR auth.uid() IN (
    SELECT user_id FROM public.user_roles WHERE role = 'admin'
  ));

-- Allow restaurant owners to delete their own restaurants (soft delete by setting is_active = false)
CREATE POLICY "Restaurant owners can delete their restaurants" 
  ON public.restaurants 
  FOR DELETE 
  TO authenticated 
  USING (owner_id = auth.uid() OR auth.uid() IN (
    SELECT user_id FROM public.user_roles WHERE role = 'admin'
  ));
