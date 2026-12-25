# Database migration and application compatibility plan

## Scope and safety

This document inventories the existing `main` application, the database schema it
uses, and the redesigned Supabase schema now on `reskin`. It is a planning
document: no migration was applied and no application code was changed.

- The old `main` SQL must not be pushed to the new hosted database.
- Redesigned migrations `001-004` are treated as applied and immutable.
- Migration `005` was not applied and may be changed.
- The redesigned `supabase/legacy-migrations/` directory is reference-only and
  must not be in the normal apply/push path.

## Inventory method

The application inventory is based on static references in `src/`:
`supabase.from(...)`, `supabase.rpc(...)`, `supabase.storage.from(...)`, and
Supabase/auth calls. The old-schema inventory is based on `main`'s Supabase
migrations (now removed from the reskin Supabase apply tree). The new-schema
inventory is based on redesigned migrations `001-005`.

## Application tables and columns

The following are tables referenced by the existing app. “Old schema columns”
lists migration-defined columns; later migrations may alter or add columns.
“New match” is a schema/semantic match, not proof that hosted migration 005 or
later migrations are applied.

### Core profile and identity

| App table | Old schema columns | New database match | Status / missing work |
|---|---|---|---|
| `profiles` | `id`, `full_name`, `user_type`, `avatar_url`, `reviewer_level`, `review_score`, `location`, `bio`, `created_at`, `updated_at` (202605 migration also shows/redefines the table; verify hosted history) | `profiles`: `id`, `display_name`, `bio`, `avatar_url`, `points`, `created_at`, `updated_at`, `onboarding_complete` in 005 | Partial semantic match. Names/types differ: `full_name` vs `display_name`, no old `user_type`, `reviewer_level`, `review_score`, or `location`. App files that select/update these fields need changes. |
| `user_roles` | `id`, `user_id`, `role`, `restaurant_id`, `created_at`; old enum roles include admin, restaurant_owner, reviewer, user | `user_roles`: `user_id`, `role`; 005 expands role check to diner/owner/staff/admin | Missing `id`, `restaurant_id`, `created_at` and old app role enum compatibility. New roles differ. App role checks/functions and 005 fixed-role/claims work need reconciliation. |

### Restaurant and content

| App table | Old schema columns | New database match | Status / missing work |
|---|---|---|---|
| `restaurants` | `id`, `name`, `description`, `address`, `city`, `province`, `postal_code`, `phone`, `email`, `website`, `instagram`, `facebook`, `tiktok`, `restaurant_type`, `cuisine_type`, `price_range`, `is_verified`, `is_halaal_certified`, `halaal_certificate_url`, `owner_id`, `latitude`, `longitude`, `opening_hours`, `delivery_services`, `average_rating`, `total_reviews`, `is_active`, `created_at`, `updated_at` | `spots`: `id`, `name`, `description`, `address`, `city`, `latitude`, `longitude`, `listing_status`, `suggested_by`, `claimed_by`, `created_at`, `updated_at` | No compatible full table name. Missing province/postal/social/contact/category/certification/rating/activity/menu ownership fields used by the app. Requires explicit migration/model decision or app remapping. |
| `reviews` | `id`, `user_id`, `restaurant_id`, `rating`, `title`, `content`, `photos`, `tiktok_url`, `is_featured`, `is_flagged`, `created_at`, `updated_at` | `reviews`: `id`, `spot_id`, `user_id`, `rating`, `body`, `is_hidden`, `created_at`, `updated_at` | Partial. Restaurant-to-spot and content/title/photos/social fields differ or are missing. |
| `menu_items` | `id`, `restaurant_id`, `name`, `description`, `price`, `category`, `spice_level`, `is_available`, `image_url`, `allergens`, `view_count`, `created_at`, `updated_at` | No table | Missing. |
| `restaurant_claims` | `id`, `restaurant_id`, `user_id`, `business_email`, `business_phone`, `proof_of_ownership_url`, `halaal_certificate_url`, `additional_notes`, `status`, `reviewed_by`, `reviewed_at`, `rejection_reason`, `created_at`, `updated_at` | `claims`: `id`, `spot_id`, `claimant_id`, `status`, `note`, `created_at`, `updated_at`, plus 005 `contact_name`, `position`, `phone` | Partial semantic match. Naming and ownership/contact/proof/review fields differ. |
| `posts` | `id`, `restaurant_id`, `title`, `content`, `image_url`, `post_type`, `is_featured`, `created_at`, `updated_at` | `posts`: `id`, `user_id`, `spot_id`, `body`, `is_hidden`, `created_at`, `updated_at` | Partial. No title/image/post_type/is_featured and app/restaurant ownership differs. |
| `restaurant_media` | `id`, `restaurant_id`, `image_url`, `title`, `description`, `source_type`, `source_id`, `is_featured`, `display_order`, `uploaded_by`, `created_at`, `updated_at` | `photos`: `id`, `spot_id`, `review_id`, `post_id`, `uploader_id`, `storage_path`, `caption`, `is_hidden`, `created_at` | Partial. Media naming/source fields differ and `photos.post_id` is linked via 001. |

### Social/activity

| App table | Old schema columns | New database match | Status / missing work |
|---|---|---|---|
| `user_favorites` | `id`, `user_id`, `restaurant_id`, `created_at` | No exact table | Missing. |
| `review_likes` | `id`, `user_id`, `review_id`, `created_at` | `likes`: `user_id`, `target_type`, `target_id`, `created_at` | Partial generic redesign for spot/review/post, but app naming/API and composite key differ. |
| `user_follows` | `id`, `follower_id`, `following_id`, `created_at` | `follows`: `follower_id`, `followee_id`, `created_at` | Close semantic match; rename and no `id`. |
| `notifications` | `id`, `user_id`, `type`, `title`, `message`, `data`, `is_read`, `created_at` | No table | Missing. |
| `saved_searches` | `id`, `user_id`, `name`, `search_criteria`, `is_alert_enabled`, `created_at`, `updated_at` | No table | Missing. |
| `roulette_history` | `id`, `user_id`, `restaurant_id`, `created_at` | No table | Missing. |

### Business/operations

| App table | Old schema columns | New database match | Status / missing work |
|---|---|---|---|
| `restaurant_staff` | `id`, `restaurant_id`, `name`, `role`, `photo_url`, `bio`, `tip_enabled`, `created_at` | No table | Missing. |
| `promotions` | `id`, `restaurant_id`, `title`, `description`, `content_url`, `target_region`, `start_date`, `end_date`, `budget`, `status`, `created_at`, `updated_at`, plus later `image_url`, `click_count`, `view_count` | No table | Missing. |
| `promotion_analytics` | `id`, `promotion_id`, `views`, `clicks`, `conversions`, `date`, `created_at` | No table | Missing. |
| `staff_reviews` | `id`, `staff_id`, `user_id`, `rating`, `comment`, `created_at` | `reviews` is spot/review content, not staff reviews | Missing dedicated staff review table/model. |
| `tips` | `id`, `staff_id`, `user_id`, `amount`, `payment_reference`, `status`, `created_at` | No table | Missing. |
| `subscribers` | `id`, `user_id`, `email`, `stripe_customer_id`, `subscribed`, `subscription_tier`, `subscription_end`, `updated_at`, `created_at` | No table | Missing. |
| `restaurant_analytics` | `id`, `restaurant_id`, `date`, `views`, `profile_visits`, `menu_views`, `contact_clicks`, `website_clicks`, `phone_clicks`, `direction_clicks`, `created_at` | No table | Missing. |

## Redesigned database tables

The 001-005 public tables and columns are:

| Table | Columns |
|---|---|
| `profiles` | `id`, `display_name`, `bio`, `avatar_url`, `points`, `created_at`, `updated_at`; 005: `onboarding_complete` |
| `user_roles` | `user_id`, `role` |
| `spots` | `id`, `name`, `description`, `address`, `city`, `latitude`, `longitude`, `listing_status`, `suggested_by`, `claimed_by`, `created_at`, `updated_at` |
| `certificates` | `id`, `spot_id`, `uploader_id`, `certifier`, `document_path`, `expiry_date`, `date_checked`, `status`, `created_at`, `updated_at` |
| `claims` | `id`, `spot_id`, `claimant_id`, `status`, `note`, `created_at`, `updated_at`; 005: `contact_name`, `position`, `phone` |
| `reviews` | `id`, `spot_id`, `user_id`, `rating`, `body`, `is_hidden`, `created_at`, `updated_at` |
| `photos` | `id`, `spot_id`, `review_id`, `post_id`, `uploader_id`, `storage_path`, `caption`, `is_hidden`, `created_at` |
| `likes` | `user_id`, `target_type`, `target_id`, `created_at` |
| `want_to_go` | `user_id`, `spot_id`, `created_at` |
| `visits` | `id`, `user_id`, `spot_id`, `visited_at`, `note`, `created_at` |
| `follows` | `follower_id`, `followee_id`, `created_at` |
| `posts` | `id`, `user_id`, `spot_id`, `body`, `is_hidden`, `created_at`, `updated_at` |
| `reports` | `id`, `reporter_id`, `target_type`, `target_id`, `reason`, `status`, `created_at` |
| `blocks` | `blocker_id`, `blocked_id`, `created_at` |

Additional objects are functions/views/triggers/policies described below.

## Functions and RPCs

### App RPCs used by `main`

| App RPC | App call(s) | New match |
|---|---|---|
| `can_access_restaurant_dashboard(_user_id, _restaurant_id)` | `RestaurantManagementDashboard.tsx` | No redesigned match. `is_owner`, `is_staff`, `is_admin`, and 005 role/claim work are different signatures/authorization. Missing/must be remapped. |
| `get_follower_count(user_uuid)` | `UserProfile.tsx` | No match; `follows` exists. Missing RPC or app query. |
| `get_following_count(user_uuid)` | `UserProfile.tsx` | No match; `follows` exists. Missing RPC or app query. |
| `track_restaurant_view(restaurant_uuid, activity_type default)` | `RestaurantDetails.tsx` | No match; redesigned analytics table absent. Missing or intentional removal. |
| `user_liked_review(review_uuid, user_uuid)` | likely review/social components | No exact match; redesigned `likes` is generic and no app RPC. Missing or app query change. |

### Redesigned functions/views

- `is_admin()`, `handle_new_user()`, `prevent_email_display_name()`,
  `prevent_user_content_hidden()`, `remove_follows_on_block()`.
- `spot_is_verified(uuid)`, `spot_has_claim_or_certificate(uuid)`,
  `users_block_each_other(uuid)`, `approve_certificate(uuid)`,
  `reject_certificate(uuid)`, `approve_claim(uuid)`, `reject_claim(uuid)`,
  `set_spot_listing_status(uuid, text)`, `touch_updated_at()`.
- `spots_with_verification` view.
- 005: `is_staff()`, `is_owner()`, `assign_user_role(uuid, text)`;
  005 replaces `handle_new_user` and `approve_claim`.
- App files that call old `main` RPC names need changes or migrations to provide
  compatible new RPCs. Exact app files:
  `src/pages/RestaurantManagementDashboard.tsx`,
  `src/pages/UserProfile.tsx`, `src/pages/RestaurantDetails.tsx`, and
  review/social components that call `user_liked_review`.

## Storage buckets

| Bucket | Old app/main database status | Redesigned database status | Required work |
|---|---|---|---|
| `certificates` | No main app reference found for this exact bucket | Private bucket created in 003; documents in `<uid>/<file>` | App-side certificate upload/read mapping is required. |
| `restaurant-documents` | App uses it in `AddRestaurant.tsx` and `ClaimRestaurant.tsx`; old migrations create/public bucket | No match | Missing or rename/migration/app change. |
| `review-images` | App uses it in review/edit flows; old migrations create public bucket | No match; redesigned `photos.storage_path` has no designated bucket | Missing or app/storage-policy change. |
| `avatars` | App uses `ProfileSettings.tsx`; no bucket creation found in referenced old migrations | No match in 001-004 | Confirm hosted bucket exists or add an appropriately secured bucket/policy. |
| `restaurant-media` | Old migrations create public bucket; app table `restaurant_media` may use it | No match | Missing or remap to redesigned `photos`/storage. |

## App files needing database changes

At minimum, review/change these files (and their imported/shared helpers):

- Supabase client/type source: `src/integrations/supabase/client.ts`,
  `src/integrations/supabase/types.ts`, and environment variable setup.
- Auth/profile/role: `src/contexts/AuthContext.tsx`,
  `src/pages/ProfileSettings.tsx`, `src/pages/Auth.tsx`,
  `src/components/AdminPanel.tsx`, `src/pages/AdminDashboard.tsx`,
  `src/pages/AdminSetup.tsx`, `src/components/AdminSetup.tsx`.
- Restaurants/spots: all files with `from('restaurants')`:
  `src/pages/Restaurants.tsx`, `RestaurantDetails.tsx`, `AddRestaurant.tsx`,
  `EditRestaurant.tsx`, `RestaurantDashboard.tsx`,
  `RestaurantOwnerDashboard.tsx`, `RestaurantManagementDashboard.tsx`,
  `RestaurantAnalytics.tsx`, `MenuManagement.tsx`,
  `MenuManagementDashboard.tsx`, `PromotionsManager.tsx`,
  `ReviewManagement.tsx`, `ClaimRestaurant.tsx`, `ClaimRestaurantSearch.tsx`,
  plus their imported restaurant/card/filter/dashboard components.
- Claims: `src/pages/ClaimRestaurant.tsx`, `ClaimRestaurantSearch.tsx`,
  `src/pages/AdminDashboard.tsx`, `src/components/RestaurantClaimForm.tsx`,
  `RestaurantClaimBanner.tsx`, `AdminClaimsManager.tsx`,
  `AdminOwnershipManager.tsx`, and owner/management dashboards.
- Reviews/photos/social: review, feed, profile and dashboard files that use
  `reviews`, `review_likes`, `user_follows`, `user_favorites`, `posts`,
  `restaurant_media`, `notifications`, and the four storage buckets.
- Analytics/menu/promotions/subscriptions:
  `src/hooks/useAnalytics.ts`, restaurant analytics/dashboard components,
  menu management components/pages, promotions components/pages,
  `src/components/SubscriptionManager.tsx`, and related staff/tipping components.
- Legacy generated type declarations are incomplete and must not be treated as
  authoritative for the redesigned schema.

## Migration work (planning only)

1. Do not edit 001-004.
2. Complete/fix roles and claims in a new migration (005 may be edited while
   unapplied, later corrective migrations are preferred once applied).
3. Decide whether to preserve old app names and compatibility views/functions
   or migrate app code to redesigned names. This plan does not assume which
   route is chosen.
4. If compatibility is chosen, migrations should provide explicit,
   least-privilege views/functions and not broad table aliases with weak RLS.
5. Add missing redesign tables/buckets/policies only through new migrations
   and storage migration/config mechanisms, preserving 001-004 and redesign
   RLS/grant intent.
6. Keep fixed roles and claims work from granting users the ability to
   self-assign admin/owner/staff roles. Test role assignment, claim approval,
   owner/staff access, RLS, and storage paths.

## Google Places

- The existing app invokes the `google-places-search` Edge Function from
  `src/components/GooglePlacesSearch.tsx`.
- Keep Google Places server-side: the function should receive provider secrets
  from Supabase secrets/environment and should not expose a Google API key to
  the browser.
- The plan is to use provider place identity/search results for place
  discovery and duplicate detection, then persist canonical app records in
  `spots` only after application validation.
- Store only provider identifiers and fields needed for provenance; do not copy
  restricted/provider-incompatible content or credentials.
- Document provider quota/rate-limit behavior and Edge Function logging
  without logging addresses, contact details, or API keys unnecessarily.
- Add Google Places integration tests around the Edge Function response
  boundary and app duplicate/place-selection flows once 006+ schema work is
  applied locally.

## 006 app compatibility and feature migration

Migration `202612250006_app_compat_and_features.sql` adds redesigned-schema
support for kept app features and incremental compatibility:

- restaurant details and `price_range` on `spots` (no editable verification or
  certification column);
- `menu_items`, `promotions`, `staff`, `promotion_analytics`,
  `spot_analytics`, `notifications`, `saved_searches`, and
  `roulette_history`;
- private `ownership-documents` and `certificates` buckets; public media/avatar
  buckets may be narrowed later by storage policies;
- database-triggered points for review and visit inserts;
- compatibility identifiers for the incremental main-app remap to
  `spots`, `claims`, `want_to_go`, `likes`, `follows`, `spot_analytics`, and
  `staff`.

It does not add tips or subscriptions until payment processing is chosen.

## Reviewed 006 migration gaps to resolve

The reviewed 006 migration is canonical-name-only and no compatibility columns
are acceptable. The following should be recorded for later migrations or
storage-policy work:

- Public `avatars`, `review-images`, and `restaurant-media` buckets are marked
  public, but 006's Storage policies only grant authenticated reads/updates;
  add intended anonymous/public read policies if those assets are public.
- The private `certificates` bucket from 003 has no 006 policy changes; retain
  its private access and signed-URL requirements.
- App review-image URLs should come from the canonical `photos` table and
  private/public storage policy decisions should be explicit.
- 006 does not add `tip_enabled` to `staff` and deliberately does not add tips
  or subscriptions; tip/subscription UI should remain hidden until those
  products are chosen.

## Believed unused inventory

Nothing in this list is to be deleted.

### Pages

No top-level page is identified as unreachable from `src/App.tsx` in a static
route/import check. `src/pages/RestaurantDashboard.tsx` is believed route-unused
because `App.tsx` imports it but routes `/restaurant-dashboard` to
`RestaurantOwnerDashboard.tsx`, while `/restaurant/:id/dashboard` and
`/restaurant-management-dashboard` use `RestaurantManagementDashboard.tsx`.
Confirm reachability before any change. `src/pages/AdminSetup.tsx` and
`src/components/AdminSetup.tsx` overlap/duplicate setup surfaces; usage should
be confirmed rather than deleted.

### Components (static reachability suspects)

The following top-level components were not found reachable from an
`App.tsx`/`main.tsx` import traversal: `AdvancedFilters.tsx`, `CTASection.tsx`,
`FeaturedSection.tsx`, `HalaalVerification.tsx`, `MenuAnalytics.tsx`,
`MenuVisibilitySettings.tsx`, `MostViewedDishes.tsx`,
`MultiSelectDropdown.tsx`, `NotificationCenter.tsx`, `PostManager.tsx`,
`PricingPreview.tsx`, `RestaurantClaimBanner.tsx`, `RestaurantClaimForm.tsx`,
`ReviewLikeButton.tsx`, `SavedSearches.tsx`, `SocialFeed.tsx`, `StaffCard.tsx`,
`StaffManagement.tsx`, `StaffTipping.tsx`, `SubscriptionManager.tsx`,
`TikTokEmbed.tsx`, `UserFeed.tsx`. Reasons: no static reachability path found;
dynamic imports, string routes, or nested traversal gaps require confirmation.
Many UI primitives under `src/components/ui/` may be generated/scaffold-only;
usage should be package/import audited rather than assumed.

### Packages (suspects, not conclusions)

Run a source import/package audit before removing:
`@radix-ui/react-aspect-ratio`, `react-resizable-panels`, `vaul`,
`input-otp`, `embla-carousel-react`, `next-themes`, `react-day-picker`,
`cmdk`, or `@types/google.maps` if unused. Reasons: dependencies that appear
scaffolding-oriented or may have no direct source import. Conversely, Radix
packages can be indirect through local UI wrappers and must be checked
package-by-package.

### Database objects/files

Not deleted:

- New-schema tables that the existing app does not reference in static
  Supabase calls: `certificates`, `claims`, `want_to_go`, `visits`, `reports`,
  `blocks`, and some redesigned `photos/follows/posts/likes/profiles/spots`
  features. Reason: no direct app table call found, although redesigned/new
  pages or 005 may use them indirectly or not yet be wired.
- Old app tables absent in redesigned migrations:
  `menu_items`, `restaurant_claims`, `user_favorites`, `restaurant_staff`,
  `promotions`, `promotion_analytics`, `posts` (old shape), `staff_reviews`,
  `tips`, `subscribers`, `restaurant_analytics`, `notifications`,
  `saved_searches`, `roulette_history`, `restaurant_media`, and
  `review_likes`/`user_follows` (old shape). Reason: no redesigned match.
- Supabase legacy migrations and old SQL: considered unused for normal
  redesigned deploys, reference-only only. Reason: 001-004/005 are the new
  apply path and old SQL is explicitly not to be pushed.
- `phase1-redesign/` if present in the worktree: not part of requested reskin
  replacement and should remain untouched pending a separate inventory.
- Supabase `.temp/`: local tooling metadata, not source and must not be
  committed. It is not a feature/database object.
