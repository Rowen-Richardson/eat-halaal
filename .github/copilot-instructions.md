# Eat Halaal: instructions for Copilot

## What we are building
A fun, social place to discover Halaal food in South Africa. Core loop:
discover a spot, add it, friends react, earn points, visit and post.
Claimed restaurants add menus and take orders for collection.

## How to work
- Read the existing code before changing anything. This repo is the reference for features.
- Work in small steps. Propose a plan and wait for approval before large changes.
- Never delete a feature silently. Track every one in docs/features.md as keep, later or drop.
- After each step, run the type check, lint and build, and report failures honestly.
- Do not use mock data in production paths.

## Stack
- Web: Next.js (App Router), TypeScript, Tailwind, shadcn/ui.
- Public pages (spots, articles, home) are rendered on the server.
- Backend: Supabase (new project): Postgres, Auth, Storage, Edge Functions.
- Mobile, later: Expo (React Native) for Android and iOS, using the same backend.

## Security rules
- No passwords, keys or secrets in code, commits, docs or changelogs.
- Secrets live in .env.local or Codespaces secrets. Keep .env* out of Git; commit only .env.example.
- Never ship a service role key to the browser or app.
- Every table has row level security. Roles are checked in the database, never only in the UI.
- No page or button that lets a user make themselves admin.
- Admin is a normal Supabase Auth account with an admin row in user_roles, created by a
  local seed script that reads ADMIN_EMAIL and ADMIN_PASSWORD from the environment.

## Database
- Write one clean, ordered set of migrations from what the code uses.
  Do not run the old files in supabase/migrations as they are; they conflict.
- Listing status: suggested, claimed, verified.
- Certificates store certifier, document, expiry date and date checked.
  An expired certificate removes the verified status automatically.

## Design
- Minimal, editorial, mobile first. Large food photos, lots of space, simple navigation.
- Colours as tokens only, no hardcoded colour classes:
  background #F1EEE8, ink #171615, accent #F26B1D, verified #1F5D3A.
- Orange is for actions, with dark text on it. Green means verified Halaal and nothing else.
- Font: Archivo. Masthead: Oswald, widely spaced.
- No gradients, glass effects, emoji as icons or invented statistics.
- Screens: feed, spot page, suggest a spot, menu and order, web home, journal article.

## Search visibility
- A unique title, description and URL for every spot and article.
- Sitemap, robots.txt and restaurant and article structured data.
- Only real, first-hand content. Show when certificate details were last checked.

## App store requirements (plan for these early)
- In-app account deletion.
- Report and block for user posts, photos and reviews.
- A privacy policy that follows POPIA.
- If Google sign-in is offered on iOS, also offer Sign in with Apple.

## Build order
1. Feature list in docs/features.md. No code changes.
2. Project setup, design tokens, database schema and access rules.
3. Sign-in, spots, suggest a spot, admin approval.
4. Feed, likes, want to go, visit stamps, reviews.
5. Journal and search visibility.
6. Claiming, certificates, menus.
7. Orders for collection, then online payment through a hosted checkout.
8. Android and iOS apps.
