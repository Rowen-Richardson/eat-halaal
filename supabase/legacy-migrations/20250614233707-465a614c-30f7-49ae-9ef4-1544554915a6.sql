
-- Update the check constraint to allow 'revoked' status
ALTER TABLE public.restaurant_claims 
DROP CONSTRAINT IF EXISTS restaurant_claims_status_check;

-- Add the updated constraint with 'revoked' status included
ALTER TABLE public.restaurant_claims 
ADD CONSTRAINT restaurant_claims_status_check 
CHECK (status IN ('pending', 'approved', 'rejected', 'revoked', 'admin_claimed'));
