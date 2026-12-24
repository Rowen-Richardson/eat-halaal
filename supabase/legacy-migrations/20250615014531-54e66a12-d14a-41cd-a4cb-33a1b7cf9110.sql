
-- Add certification_body column to restaurant_claims table
ALTER TABLE public.restaurant_claims 
ADD COLUMN IF NOT EXISTS certification_body TEXT NOT NULL DEFAULT 'SANHA';

-- Update the column to allow the certification body options
ALTER TABLE public.restaurant_claims 
ADD CONSTRAINT certification_body_check 
CHECK (certification_body IN ('SANHA', 'MJC', 'NIHT', 'ICSA', 'NHIF', 'Other'));
