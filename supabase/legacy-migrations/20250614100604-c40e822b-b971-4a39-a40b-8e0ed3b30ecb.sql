
-- Remove all restaurants from the database
DELETE FROM public.restaurants;

-- Also clear related data to maintain referential integrity
DELETE FROM public.restaurant_analytics;
DELETE FROM public.menu_items;
DELETE FROM public.posts;
DELETE FROM public.promotions;
DELETE FROM public.promotion_analytics;
DELETE FROM public.reviews;
DELETE FROM public.review_likes;
DELETE FROM public.restaurant_staff;
DELETE FROM public.staff_reviews;
DELETE FROM public.tips;
DELETE FROM public.user_favorites;
DELETE FROM public.user_bookmarks;
DELETE FROM public.roulette_history;
DELETE FROM public.subscriptions;
DELETE FROM public.payment_receipts;
DELETE FROM public.user_activity WHERE target_type = 'restaurant';
