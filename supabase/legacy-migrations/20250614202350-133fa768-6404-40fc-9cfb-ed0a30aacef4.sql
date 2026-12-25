
-- Update the notifications table check constraint to include claim_status_update
ALTER TABLE public.notifications 
DROP CONSTRAINT IF EXISTS notifications_type_check;

-- Add the updated check constraint with the missing notification type
ALTER TABLE public.notifications 
ADD CONSTRAINT notifications_type_check 
CHECK (type IN ('review_like', 'new_review', 'restaurant_follow', 'claim_status_update', 'general'));
