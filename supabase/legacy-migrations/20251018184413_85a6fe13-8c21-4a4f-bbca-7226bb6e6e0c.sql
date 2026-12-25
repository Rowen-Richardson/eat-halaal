-- Drop the problematic check constraint on certification_body
ALTER TABLE public.restaurant_claims 
DROP CONSTRAINT IF EXISTS certification_body_check;

-- Add a new check constraint that allows the valid certification body values
ALTER TABLE public.restaurant_claims
ADD CONSTRAINT certification_body_check CHECK (
  certification_body IN (
    'SANHA',
    'MJC', 
    'NIHT',
    'ICSA',
    'NHIF',
    'Community Certified',
    'Other'
  )
);