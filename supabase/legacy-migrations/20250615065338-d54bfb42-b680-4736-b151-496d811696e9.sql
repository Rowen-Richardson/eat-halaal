
-- Update the restaurant claims table to ensure proper status workflow
ALTER TABLE public.restaurant_claims 
ADD COLUMN IF NOT EXISTS approved_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS rejected_at timestamp with time zone;

-- Update the restaurants table to ensure proper claim status tracking
ALTER TABLE public.restaurants 
ALTER COLUMN claim_status SET DEFAULT 'unclaimed';

-- Create or replace function to handle claim approval workflow
CREATE OR REPLACE FUNCTION public.approve_restaurant_claim(claim_id uuid, admin_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  claim_record RECORD;
  restaurant_record RECORD;
BEGIN
  -- Get the claim record
  SELECT * INTO claim_record 
  FROM public.restaurant_claims 
  WHERE id = claim_id AND status = 'pending';
  
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  
  -- Update the claim status to approved
  UPDATE public.restaurant_claims 
  SET 
    status = 'approved',
    reviewed_by = admin_user_id,
    reviewed_at = now(),
    approved_at = now()
  WHERE id = claim_id;
  
  -- Update the restaurant with the claim information
  UPDATE public.restaurants 
  SET 
    claim_status = 'verified',
    owner_id = claim_record.user_id,
    is_verified = true,
    is_halaal_certified = true,
    halaal_certificate_url = claim_record.halaal_certificate_url,
    halaal_certificate_expiry_date = claim_record.halaal_certificate_expiry_date,
    verification_status = 'verified',
    subscription_tier = 'basic'
  WHERE id = claim_record.restaurant_id;
  
  RETURN true;
END;
$$;

-- Create or replace function to handle claim rejection
CREATE OR REPLACE FUNCTION public.reject_restaurant_claim(claim_id uuid, admin_user_id uuid, rejection_reason text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  claim_record RECORD;
BEGIN
  -- Get the claim record
  SELECT * INTO claim_record 
  FROM public.restaurant_claims 
  WHERE id = claim_id AND status = 'pending';
  
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  
  -- Update the claim status to rejected
  UPDATE public.restaurant_claims 
  SET 
    status = 'rejected',
    reviewed_by = admin_user_id,
    reviewed_at = now(),
    rejected_at = now(),
    rejection_reason = rejection_reason
  WHERE id = claim_id;
  
  -- Ensure restaurant remains unclaimed
  UPDATE public.restaurants 
  SET 
    claim_status = 'unclaimed',
    owner_id = NULL
  WHERE id = claim_record.restaurant_id;
  
  RETURN true;
END;
$$;

-- Create or replace function to revoke restaurant ownership
CREATE OR REPLACE FUNCTION public.revoke_restaurant_ownership(restaurant_id uuid, admin_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update restaurant to unclaimed status
  UPDATE public.restaurants 
  SET 
    claim_status = 'unclaimed',
    owner_id = NULL,
    verification_status = 'pending'
  WHERE id = restaurant_id;
  
  -- Update any approved claims for this restaurant to revoked
  UPDATE public.restaurant_claims 
  SET 
    status = 'revoked',
    reviewed_by = admin_user_id,
    reviewed_at = now()
  WHERE restaurant_id = restaurant_id AND status = 'approved';
  
  RETURN true;
END;
$$;

-- Update the can_access_restaurant_dashboard function to be more precise
CREATE OR REPLACE FUNCTION public.can_access_restaurant_dashboard(_user_id uuid, _restaurant_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
AS $$
  SELECT EXISTS (
    -- Admin users can access any restaurant dashboard
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = _user_id
      AND ur.role = 'admin'
  ) OR EXISTS (
    -- Restaurant owners with verified claim status can access
    SELECT 1
    FROM public.restaurants r
    WHERE r.id = _restaurant_id 
      AND r.owner_id = _user_id 
      AND r.claim_status = 'verified'
  ) OR EXISTS (
    -- Users with approved restaurant claims can access
    SELECT 1
    FROM public.restaurant_claims rc
    WHERE rc.restaurant_id = _restaurant_id
      AND rc.user_id = _user_id
      AND rc.status = 'approved'
  )
$$;

-- Add RLS policies for restaurant analytics
DROP POLICY IF EXISTS "Restaurant owners can view their analytics" ON public.restaurant_analytics;
CREATE POLICY "Restaurant owners can view their analytics" 
ON public.restaurant_analytics 
FOR ALL 
USING (
  public.can_access_restaurant_dashboard(auth.uid(), restaurant_id)
);

-- Add RLS policies for menu items
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Restaurant owners can manage menu items" ON public.menu_items;
CREATE POLICY "Restaurant owners can manage menu items" 
ON public.menu_items 
FOR ALL 
USING (
  public.can_access_restaurant_dashboard(auth.uid(), restaurant_id)
);

-- Allow public to view available menu items
DROP POLICY IF EXISTS "Public can view available menu items" ON public.menu_items;
CREATE POLICY "Public can view available menu items" 
ON public.menu_items 
FOR SELECT 
USING (is_available = true);
