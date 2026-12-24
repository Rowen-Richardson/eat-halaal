
-- Create restaurant_claims table to track verification requests
CREATE TABLE public.restaurant_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES public.restaurants(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  business_email TEXT NOT NULL,
  business_phone TEXT NOT NULL,
  proof_of_ownership_url TEXT,
  halaal_certificate_url TEXT NOT NULL,
  additional_notes TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on restaurant_claims
ALTER TABLE public.restaurant_claims ENABLE ROW LEVEL SECURITY;

-- Create policies for restaurant_claims
CREATE POLICY "Users can view their own claims" ON public.restaurant_claims
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own claims" ON public.restaurant_claims
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own pending claims" ON public.restaurant_claims
  FOR UPDATE USING (auth.uid() = user_id AND status = 'pending');

CREATE POLICY "Admins can view all claims" ON public.restaurant_claims
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all claims" ON public.restaurant_claims
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

-- Add verification status to restaurants if not exists
ALTER TABLE public.restaurants 
ADD COLUMN IF NOT EXISTS claim_status TEXT DEFAULT 'unclaimed' CHECK (claim_status IN ('unclaimed', 'pending', 'verified', 'rejected'));

-- Create function to check if user can access restaurant dashboard
CREATE OR REPLACE FUNCTION public.can_access_restaurant_dashboard(_user_id UUID, _restaurant_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = _user_id
      AND ur.role = 'admin'
  ) OR EXISTS (
    SELECT 1
    FROM public.restaurants r
    WHERE r.id = _restaurant_id 
      AND r.owner_id = _user_id 
      AND r.claim_status = 'verified'
  ) OR EXISTS (
    SELECT 1
    FROM public.restaurant_claims rc
    WHERE rc.restaurant_id = _restaurant_id
      AND rc.user_id = _user_id
      AND rc.status = 'approved'
  )
$$;

-- Create notification function for claim status updates
CREATE OR REPLACE FUNCTION public.notify_claim_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.status != NEW.status THEN
    INSERT INTO public.notifications (user_id, type, title, message, data)
    VALUES (
      NEW.user_id,
      'claim_status_update',
      CASE 
        WHEN NEW.status = 'approved' THEN 'Restaurant Claim Approved!'
        WHEN NEW.status = 'rejected' THEN 'Restaurant Claim Rejected'
        ELSE 'Claim Status Updated'
      END,
      CASE 
        WHEN NEW.status = 'approved' THEN 'Your restaurant claim has been approved. You now have access to the restaurant dashboard.'
        WHEN NEW.status = 'rejected' THEN 'Your restaurant claim has been rejected. ' || COALESCE(NEW.rejection_reason, 'Please contact support for more information.')
        ELSE 'Your restaurant claim status has been updated to: ' || NEW.status
      END,
      jsonb_build_object('restaurant_id', NEW.restaurant_id, 'claim_id', NEW.id, 'status', NEW.status)
    );
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger for claim status notifications
CREATE TRIGGER restaurant_claim_status_notification
  AFTER UPDATE ON public.restaurant_claims
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_claim_status_change();
