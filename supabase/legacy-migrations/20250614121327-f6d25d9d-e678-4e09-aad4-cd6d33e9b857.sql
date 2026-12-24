
-- Add halal certificate expiration date to restaurant_claims table
ALTER TABLE public.restaurant_claims 
ADD COLUMN IF NOT EXISTS halaal_certificate_expiry_date DATE;

-- Add halal certificate expiration date to restaurants table as well
ALTER TABLE public.restaurants 
ADD COLUMN IF NOT EXISTS halaal_certificate_expiry_date DATE;

-- Update the claim approval trigger to also copy the expiry date to restaurants
CREATE OR REPLACE FUNCTION public.update_restaurant_on_claim_approval()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  -- Only update when status changes to approved
  IF OLD.status != 'approved' AND NEW.status = 'approved' THEN
    UPDATE public.restaurants
    SET 
      halaal_certificate_expiry_date = NEW.halaal_certificate_expiry_date
    WHERE id = NEW.restaurant_id;
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger for updating restaurant expiry date on claim approval
DROP TRIGGER IF EXISTS update_restaurant_expiry_on_approval ON public.restaurant_claims;
CREATE TRIGGER update_restaurant_expiry_on_approval
  AFTER UPDATE ON public.restaurant_claims
  FOR EACH ROW
  EXECUTE FUNCTION public.update_restaurant_on_claim_approval();
