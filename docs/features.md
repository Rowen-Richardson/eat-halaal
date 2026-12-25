# Feature Inventory and Migration Plan

## Phase 3A redesign authentication and ownership

Disposition: Keep.

- One shared sign-in/sign-up page for diners and restaurant owners/managers, reachable from every page.
- Password reset and sign-out flows.
- First sign-up onboarding choice: "I'm here to eat" or "I own or manage a restaurant". Owner choices enter the restaurant claim flow.
- Roles: diner (default), owner (granted only after an approved claim), staff, and admin.
- Only an admin may assign staff or admin roles. Roles are never inferred or granted from email addresses.
- Claim search/add flow, claimant name, position and phone number, and pending status.
- Claim contact details are visible only to the claimant and admins.
- Certificate upload is opened only after claim approval.
- Admin claim/certificate approval and rejection.
- Staff can view and handle reports; staff cannot perform admin role assignment or claim/certificate approval.
- Persistent footer on every web page, with links only to implemented routes.
- Responsive treatment remains: phone layouts below 768px and web layouts above 768px.

### Phase 3B items

Disposition: Keep for a later phase.

- Real spot data, replacing placeholder spot data in production paths.
- Price bands R, RR, RRR and RRRR.
- Google Places autofill that stores only the Google place ID (not place payloads or map-service data as the source of truth).
- Mini map on spot pages.
- Directions to spots.
- Owner menus on the main spot page.

## Scope and confidence

This inventory is based on the checked-out source, Supabase migrations/functions, and a production build. Repository instructions are maintained at `.github/copilot-instructions.md`.

- **Current workability is assessed as:** `Yes` = UI and backend wiring appear implemented and the app builds; runtime/service behavior was not end-to-end tested. `Partial` = substantial code exists but a flow or integration is incomplete. `No` = placeholder, mock-only, or explicitly unavailable. `Unknown` = cannot be established from the repository alone.
- A `Yes` result is not a claim that the deployed site, Supabase project, credentials, or external services are working.
- `Keep`, `Later`, and `Drop` are proposed decisions based on the stated product direction and should be confirmed during migration approval.

Current validation (2026-12-24): `npm run build` passes (large-chunk warning). `npm run lint` fails with 145 existing problems (87 errors and 58 warnings).

## Feature inventory

| Area | Feature | Works now (source/build evidence) | Proposed disposition |
|---|---|---|---|
| Discovery | Home/feed landing page | Yes, compiles; data depends on backend | Keep |
| Discovery | Restaurant list/browse page | Yes, code present | Keep |
| Discovery | Restaurant search and text/name/cuisine filters | Partial: implemented UI/search code; runtime backend unknown | Keep |
| Discovery | Advanced filters (city, cuisine, type, price, rating) | Partial: component and page wiring need runtime verification | Keep |
| Discovery | Quick filters | Partial/Unknown | Keep |
| Discovery | Near me / geolocation within radius | Partial: geolocation and radius code present; permissions/APIs runtime-dependent | Keep |
| Discovery | Google Places/Maps place search | Partial: fallback mock data exists and external API/function runtime-dependent | Keep, replace mock fallback |
| Discovery | Trending and promoted restaurant sections | Partial/Unknown; backend promotion data and placeholder images | Keep |
| Discovery | Featured/recent reviews | Partial/Unknown | Keep |
| Discovery | Featured reviewers | Partial/Unknown | Keep |
| Discovery | Restaurant badges | Partial/Unknown | Keep |
| Discovery | Roulette/discovery game | Partial: restaurant and history code present | Later |
| Discovery | Saved searches | Partial: backend table/wiring present | Later |
| Discovery | Duplicate restaurant detection/management | Partial: UI and utility code present | Keep |
| Spot pages | Restaurant details | Yes, code present; some menu/detail areas explicitly partial | Keep |
| Spot pages | Spot menus | Partial: owner CRUD and public menu code exist, public detail says “coming soon” in places | Keep |
| Spot pages | Menu item categories, allergens, spice level, availability, price, image | Partial/Unknown: CRUD code present | Keep |
| Spot pages | Menu item view tracking and analytics | Partial/Unknown | Later |
| Spot pages | Menu visibility settings | Partial/Unknown | Later |
| Spot pages | Reviews and ratings on spot page | Partial/Unknown | Keep |
| Spot pages | Review photo/media management | Partial/Unknown | Keep |
| Spot pages | Review likes | Partial/Unknown | Keep |
| Spot contribution | Suggest/add restaurant | Partial/Unknown: substantial form/backend code; Google Places/fallback runtime-dependent | Keep |
| Spot contribution | Edit restaurant | Partial/Unknown | Keep |
| Spot contribution | Claim restaurant search and claim flow | Partial/Unknown | Keep |
| Spot contribution | Certificate/document upload and verification UI | Partial: placeholder URL/storage flow in Halaal verification | Keep, rebuild securely |
| Verification | Halaal verification status/management | Partial: UI and restaurant fields exist; certificate flow is incomplete/placeholder | Keep |
| Verification | Certificate expiry/automatic de-verification | No evidence of a complete expiry automation in the app/migrations | Keep (required, rebuild) |
| Verification | Suggested/claimed/verified listing statuses | Partial: fields/status logic appear in code | Keep |
| Authentication | Email/password sign-up/sign-in | Yes, Supabase Auth wiring present; runtime unknown | Keep |
| Authentication | Google sign-in | Partial/Unknown: OAuth code present; provider/configuration runtime-dependent | Keep |
| Authentication | Password reset/update/recovery redirect | Partial/Unknown | Keep |
| Authentication | Profile auto/user metadata | Partial/Unknown | Keep |
| Authentication | Sign out | Yes, Supabase Auth wiring present | Keep |
| Authentication | Apple sign-in | No | Later (required if Google sign-in offered on iOS) |
| Profiles | Profile view and edit | Partial/Unknown | Keep |
| Profiles | Avatar/profile image upload | Partial/Unknown | Keep |
| Profiles | Public user profiles | Partial/Unknown | Keep |
| Profiles | Account deletion | No | Keep (required before app-store submission) |
| Social | Favorites/bookmarks | Partial: database/component code exists; favorites page also contains mock collaboration lists/random demo values | Keep, remove mock paths |
| Social | Collaborative favorite lists/share | No: mock/local behavior and “coming soon” edit/share messaging | Later |
| Social | Follow users | Partial/Unknown | Keep |
| Social | Social feed/posts | Partial/Unknown | Keep |
| Social | Post management | Partial/Unknown | Keep |
| Social | Review likes/activity | Partial/Unknown | Keep |
| Social | Notifications | Partial/Unknown | Keep |
| Social | Report/block user-generated content | No | Keep — Phase 5, alongside reviews and photos |
| Spot engagement | "I want to go" | No clear complete flow found | Keep |
| Spot engagement | "I've been here" visit stamp | Partial/Unknown | Keep |
| Spot contribution | “First to find it” credit for approved suggested spots | No clear complete flow found | Keep (award on approval) |
| Gamification | Foodie levels and XP progress | Partial: UI exists, but recent activities are mock | Keep (simple, real data only) |
| Gamification | Visit stamps | Partial/Unknown | Keep (simple, real data only) |
| Gamification | Achievements | Partial/Unknown | Later |
| Gamification | User activity feed | Partial/Unknown | Later |
| Gamification | Foodie roulette history | Partial/Unknown | Later |
| Dashboards | User dashboard | Partial/Unknown | Keep |
| Dashboards | Reviewer dashboard/my reviews/review management | Partial/Unknown | Keep |
| Dashboards | Restaurant owner dashboard | Partial/Unknown | Keep |
| Dashboards | Restaurant management dashboards | Partial/Unknown | Keep |
| Dashboards | Restaurant profile editor | Partial/Unknown | Keep |
| Dashboards | Restaurant analytics and contact/view tracking | Partial/Unknown | Keep |
| Ownership | Restaurant claim workflow | Partial/Unknown | Keep |
| Ownership | Admin claim approval/rejection/revoke | Partial/Unknown | Keep |
| Ownership | Ownership/staff roles | Partial/Unknown | Keep |
| Staff | Staff management | Partial/Unknown | Later |
| Staff | Staff reviews | Partial/Unknown | Later |
| Staff | Staff tipping | Partial/Unknown; external payment/status unclear | Later |
| Admin | Admin dashboard | Partial/Unknown | Keep |
| Admin | Restaurant management | Partial/Unknown | Keep |
| Admin | Menu administration | Partial/Unknown | Keep |
| Admin | Duplicate management | Partial/Unknown | Keep |
| Admin | User-role management | Partial/Unknown | Keep |
| Admin | Admin setup | Partial/Unknown | Keep (but move to seeded/scripted admin creation) |
| Business | Promotions and promotion analytics | Partial/Unknown | Later |
| Business | Subscription/tier UI | Partial/Unknown | Later |
| Business | Subscriber/payment receipt data | Partial/Unknown | Later |
| Business | Customer portal | No: explicitly coming soon | Later |
| Business | Payments/billing integration | No: explicitly unavailable/coming soon | Later |
| Business | Hosted checkout/online collection payment | No | Keep (later phase) |
| Orders | Menu and order for collection | No in checked-in public flow: menu coming soon, no clear checkout/order implementation | Keep (later phase) |
| Commerce | Restaurant subscription pricing | Partial: pricing UI present | Later |
| Content | About page | Yes, compiles | Keep |
| Content | Contact/support | No: coming-soon page only | Later |
| Content | Pricing page | Yes, compiles; likely informational | Later |
| Content | Journal/articles | No route/content implementation found | Keep (later phase) |
| Content | Newsletter signup | No: mock implementation | Later or Drop |
| Content | Privacy policy/POPIA | No | Keep — Phase 4, alongside sign-up |
| SEO/public | Basic robots.txt | Yes, static file | Keep |
| SEO/public | Sitemap | No evidence | Keep (required) |
| SEO/public | Unique spot/article metadata | No Next.js/server metadata or articles found | Keep (required) |
| SEO/public | Restaurant/article structured data | No evidence | Keep (required) |
| Platform | Responsive header/mobile navigation | Partial/Unknown; code present | Keep |
| Platform | Notifications/toasts/loading/error states | Partial/Unknown | Keep |
| Platform | Supabase Edge Function Google Places proxy | Partial: function exists; deployed/config runtime unknown | Keep |
| Platform | PWA/mobile packaging | No | Later |
| Platform | Expo Android/iOS app | No | Later |

## Deferred redesign items

- Phone layout fidelity.
- Buttons that do nothing.
- Desktop order total showing R0.

## Drop candidates

The following are proposed drops unless a product decision identifies a real current need:

- Demo/mock newsletter signup and mock favorite lists/recent foodie activity.
- Lovable-specific/project setup branding from the README and repository experience.
- Running old/conflicting Supabase migration history as-is (instructions explicitly require a clean ordered migration set, not preserving this as application behavior).
- Placeholder random/demo restaurant imagery and mock Google Places results in production paths.
- UI-only contact/pricing/portal areas that have no working product or support behind them, unless they are redesigned and implemented rather than simply retained.

## Proposed migration plan

The plan below assumes a rewrite/migration to a new Next.js App Router project and a new Supabase project, rather than applying the old migration set unchanged. No code changes are proposed in this phase.

### Phase 0 - Decisions and baseline

1. Approve Keep/Later/Drop decisions above, especially Google sign-in, social feeds, gamification, payments/orders, and claims.
2. Export all existing listings, users, reviews and images before anything in the old environment or repository is removed.
3. Confirm target Supabase project/environment and domains.
4. Establish a Next.js App Router, TypeScript, Tailwind, and shadcn/ui baseline.
5. Inventory production Supabase resources, auth providers, storage buckets, edge functions, RLS policies, and real data in the existing project.
6. Set up environment-variable ownership and secret handling; no service-role key in browser/app code.
7. Remove the hardcoded Google API key from application code and the changelog, and configure the replacement key through a secret for the new integration.
8. Create test/staging/prod checklists and define acceptance criteria for each Keep feature.

#### User/external actions required — not yet done

These steps require account or environment access that only the repository owner can perform; they are intentionally not marked complete:

- [ ] Export existing listings, users, reviews and images from the old environment.
- [ ] Approve and provide target staging and production Supabase projects and domains.
- [ ] Create or rotate/revoke Google Places, OAuth, analytics/error-tracking and other provider keys as required.
- [ ] Configure approved OAuth providers and redirect URLs in their external consoles.
- [ ] Supply environment/secret ownership details, including `ADMIN_EMAIL` and `ADMIN_PASSWORD`, through the deployment/secret system.
- [ ] Revoke or retire obsolete keys and confirm that no service-role key is exposed to browser/app code.

### Phase 1 - Foundation and design

1. Create the Next.js project structure and route shell.
2. Implement design tokens for the specified palette and Archivo/Oswald typography.
3. Create shared layout, navigation, loading/error/not-found states, server/client boundaries, and shadcn/ui primitives.
4. Add Supabase SSR auth helpers and Supabase client/server separation.
5. Establish observability, analytics/error tracking, robots/sitemap foundations, and deployment configuration.

### Phase 2 - Clean Supabase data model

1. Derive one clean, ordered migration set from actual Keep requirements, not by running old migrations as-is.
2. Model spots/restaurants, profiles, roles, claims, certificates, reviews, media, menus, favorites, and required social/notification tables.
3. Add RLS for every table and test roles from the database, not from UI-only checks.
4. Create an admin-row seed script that reads `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the environment.
5. Create Storage buckets/policies for avatars, reviews, menus, certificates, and restaurant media.
6. Define certificate expiry behavior that removes verified status automatically.
7. Add migration tests and policy tests for anonymous, authenticated, owner, staff, and admin roles.

### Phase 3 - Public discovery and server-rendered surfaces

1. Implement home and public restaurant/spot routes.
2. Migrate browse/search/filter and near-me flows.
3. Replace mock/fallback Google Places behavior with an authorized server/Edge Function integration or remove it.
4. Implement spot detail, unique metadata, restaurant structured data, sitemap entries, and canonical URLs.
5. Implement add/suggest/edit flows and duplicate detection.
6. Gate search visibility and public data on RLS and moderation rules.

### Phase 4 - Identity and core profiles
1. Implement email/password sign-up, sign-in, reset/update flows, and recovery handling.
2. Implement Google OAuth if approved and Apple Sign-In if shipped on iOS.
3. Implement profiles and account/settings pages.
4. Publish the privacy/POPIA policy alongside sign-up and account handling.
5. Plan and implement in-app account deletion and data export/deletion needs.
6. Remove UI-only admin creation and role escalation surfaces.

### Phase 5 - Spots, reviews, verification and claims
1. Implement reviews, ratings, photos/media, and likes.
2. Implement report/block for user posts, photos and reviews.
3. Implement suggested/claimed/verified states.
4. Implement certificate upload, certifier/document/expiry/date-checked fields, admin review, and expiry automation.
5. Implement restaurant claim submission/search and admin approval/rejection/revoke flows.
6. Implement owner/management surfaces for approved owners.

### Phase 6 - Social/core engagement
1. Implement favorites/bookmarks and remove mock/random production paths.
2. Implement follow users, the social feed and posts.
3. Implement notifications.
4. Implement simple foodie levels, visit stamps and real-data activity; do not use mock or invented values.
5. Implement "I want to go", "I've been here", and “first to find it” credit awarded when a suggested spot is approved.

### Phase 7 - Owner tools

1. Implement restaurant profile management, menus/items, and menu visibility.
2. Implement analytics with real event/data definitions.
3. Implement staff and tipping only after payment/refund/roles requirements are approved.
4. Implement promotions/subscriptions/payments in separate phases with hosted billing/checkouts.

### Phase 8 - Journal and search visibility
1. Implement journal/article authoring and public server-rendered article routes.
2. Add unique article metadata, structured data, sitemap entries, and first-hand-content checks.
3. Add required app-store/support pages.

### Phase 9 - Orders and hosted checkout

1. Define collection-order domain, inventory/menu, statuses, refunds/cancellation, and notifications.
2. Implement a small order-for-collection MVP only after the approved scope.
3. Integrate an approved hosted checkout/payment provider; never store payment secrets in the app.
4. Reconcile webhook/server events and test failure/refund cases.

### Phase 10 - Mobile and launch

1. Implement Expo only after the shared backend/API contract is stable.
2. Complete app-store account deletion, report/block, privacy policy, and sign-in requirements.
3. Run security/RLS review, migration rollback/data verification, load checks, and end-to-end acceptance tests.
4. Migrate data/assets in rehearsal, reconcile counts and ownership, perform cutover, and retain rollback procedure.

## Migration sequencing recommendation

Recommended high-level sequence:

1. Foundation and clean Supabase schema/RLS.
2. Auth/privacy, profiles, and public spots/discovery.
3. The core social loop: suggest/find spots, reviews/photos, reactions, want-to-go, visit stamps, favorites, feed/posts and report/block.
4. Certificates/verification, claims and admin/owner flows.
5. Server-rendered journal/search visibility.
6. Collection orders/payment.
7. Expo mobile.

The social loop is core product behavior, not a later enhancement. It follows public spots and identity foundations, and comes before journal, commerce and mobile. Reviews/photos/report-block are included at the start of that loop; the social loop must use real data and cannot depend on mock production paths.

## Acceptance gates before implementation

- No mock data or placeholder Google Places results in production paths.
- The old environment is exported (listings, users, reviews and images) before old data/resources are removed.
- The Google API key is not hardcoded in code or the changelog and is read from a secret.
- Every public table has tested RLS.
- Admin access is established only by an admin database role/account seeded through environment variables.
- Service-role credentials remain server-only.
- Public spot/article pages have metadata and structured data.
- Report/block ships with the first release that accepts user posts, photos or reviews.
- Account deletion ships before the app is submitted to app stores.
- Core flows have end-to-end tests and staged Supabase verification.
- `Keep` and `Later` features have explicit acceptance criteria.

## Approval requested

Please approve or revise the Keep/Later/Drop decisions and this migration plan. I will wait for approval before changing code or beginning the Next.js/Supabase migration.
