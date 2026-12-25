-- Public restaurant details added to the redesigned spots model.
alter table public.spots
  add column if not exists province text,
  add column if not exists postal_code text,
  add column if not exists phone text,
  add column if not exists email text,
  add column if not exists website text,
  add column if not exists instagram text,
  add column if not exists facebook text,
  add column if not exists tiktok text,
  add column if not exists restaurant_type text,
  add column if not exists cuisine_type text,
  add column if not exists price_range text,
  add column if not exists opening_hours jsonb default '{}'::jsonb,
  add column if not exists delivery_services jsonb default '[]'::jsonb,
  add column if not exists is_active boolean not null default true,
  add column if not exists average_rating numeric(3,2) not null default 0,
  add column if not exists total_reviews integer not null default 0,
  add column if not exists image_url text,
  add column if not exists claim_status text,
  add column if not exists owner_id uuid references auth.users(id);

create or replace function public.sync_spot_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.owner_id is not null then
    new.claimed_by = new.owner_id;
  elsif new.claimed_by is not null then
    new.owner_id = new.claimed_by;
  end if;
  return new;
end;
$$;

drop trigger if exists spots_sync_owner on public.spots;
create trigger spots_sync_owner
before insert or update on public.spots
for each row execute function public.sync_spot_owner();

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid references public.spots(id) on delete cascade,
  restaurant_id uuid references public.spots(id) on delete cascade,
  name text not null,
  description text,
  price numeric(10,2),
  category text,
  spice_level text,
  is_available boolean not null default true,
  image_url text,
  allergens text[] default '{}',
  view_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid references public.spots(id) on delete cascade,
  restaurant_id uuid references public.spots(id) on delete cascade,
  title text not null,
  description text,
  content_url text,
  image_url text,
  target_region text,
  start_date timestamptz not null,
  end_date timestamptz not null,
  budget numeric(10,2),
  status text not null default 'draft'
    check (status in ('draft', 'active', 'paused', 'completed')),
  click_count integer not null default 0,
  view_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid references public.spots(id) on delete cascade,
  restaurant_id uuid references public.spots(id) on delete cascade,
  name text not null,
  role text not null,
  photo_url text,
  bio text,
  tip_enabled boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.promotion_analytics (
  id uuid primary key default gen_random_uuid(),
  promotion_id uuid not null references public.promotions(id) on delete cascade,
  views integer not null default 0,
  clicks integer not null default 0,
  conversions integer not null default 0,
  date date not null,
  created_at timestamptz not null default now(),
  unique (promotion_id, date)
);

create table if not exists public.spot_analytics (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid references public.spots(id) on delete cascade,
  restaurant_id uuid references public.spots(id) on delete cascade,
  date date not null,
  views integer not null default 0,
  profile_visits integer not null default 0,
  menu_views integer not null default 0,
  contact_clicks integer not null default 0,
  website_clicks integer not null default 0,
  phone_clicks integer not null default 0,
  direction_clicks integer not null default 0,
  created_at timestamptz not null default now(),
  unique (spot_id, date)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null,
  data jsonb not null default '{}'::jsonb,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  search_criteria jsonb not null,
  is_alert_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.roulette_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  spot_id uuid references public.spots(id) on delete cascade,
  restaurant_id uuid references public.spots(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Compatibility identifiers let the kept main app migrate incrementally while
-- canonical redesigned identifiers remain spot_id/user/target_id.
alter table public.claims
  add column if not exists restaurant_id uuid references public.spots(id),
  add column if not exists user_id uuid references auth.users(id),
  add column if not exists business_email text,
  add column if not exists business_phone text,
  add column if not exists proof_of_ownership_url text,
  add column if not exists halaal_certificate_url text,
  add column if not exists additional_notes text;
alter table public.claims alter column spot_id drop not null;
alter table public.claims alter column claimant_id drop not null;

alter table public.reviews
  add column if not exists title text,
  add column if not exists content text,
  add column if not exists photos text[] default '{}',
  add column if not exists tiktok_url text,
  add column if not exists is_featured boolean not null default false,
  add column if not exists is_flagged boolean not null default false;

alter table public.want_to_go
  add column if not exists restaurant_id uuid references public.spots(id);

alter table public.likes
  add column if not exists review_id uuid references public.reviews(id) on delete cascade;

alter table public.follows
  add column if not exists following_id uuid references auth.users(id) on delete cascade;

create or replace function public.sync_app_compatibility()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_table_name = 'claims' then
    if new.restaurant_id is not null then new.spot_id = new.restaurant_id; end if;
    if new.spot_id is not null then new.restaurant_id = new.spot_id; end if;
    if new.user_id is not null then new.claimant_id = new.user_id; end if;
    if new.claimant_id is not null then new.user_id = new.claimant_id; end if;
  elsif tg_table_name = 'want_to_go' then
    if new.restaurant_id is not null then new.spot_id = new.restaurant_id; end if;
    if new.spot_id is not null then new.restaurant_id = new.spot_id; end if;
  elsif tg_table_name = 'likes' then
    if new.review_id is not null then
      new.target_type = 'review';
      new.target_id = new.review_id;
    elsif new.target_type = 'review' then
      new.review_id = new.target_id;
    end if;
  elsif tg_table_name = 'follows' then
    if new.following_id is not null then new.followee_id = new.following_id; end if;
    if new.followee_id is not null then new.following_id = new.followee_id; end if;
  elsif tg_table_name = 'menu_items' then
    if new.restaurant_id is not null then new.spot_id = new.restaurant_id; end if;
    if new.spot_id is not null then new.restaurant_id = new.spot_id; end if;
  elsif tg_table_name = 'promotions' then
    if new.restaurant_id is not null then new.spot_id = new.restaurant_id; end if;
    if new.spot_id is not null then new.restaurant_id = new.spot_id; end if;
  elsif tg_table_name = 'staff' then
    if new.restaurant_id is not null then new.spot_id = new.restaurant_id; end if;
    if new.spot_id is not null then new.restaurant_id = new.spot_id; end if;
  elsif tg_table_name = 'spot_analytics' then
    if new.restaurant_id is not null then new.spot_id = new.restaurant_id; end if;
    if new.spot_id is not null then new.restaurant_id = new.spot_id; end if;
  elsif tg_table_name = 'roulette_history' then
    if new.restaurant_id is not null then new.spot_id = new.restaurant_id; end if;
    if new.spot_id is not null then new.restaurant_id = new.spot_id; end if;
  end if;
  return new;
end;
$$;

drop trigger if exists claims_app_compatibility on public.claims;
create trigger claims_app_compatibility before insert or update on public.claims
for each row execute function public.sync_app_compatibility();
drop trigger if exists want_to_go_app_compatibility on public.want_to_go;
create trigger want_to_go_app_compatibility before insert or update on public.want_to_go
for each row execute function public.sync_app_compatibility();
drop trigger if exists likes_app_compatibility on public.likes;
create trigger likes_app_compatibility before insert or update on public.likes
for each row execute function public.sync_app_compatibility();
drop trigger if exists follows_app_compatibility on public.follows;
create trigger follows_app_compatibility before insert or update on public.follows
for each row execute function public.sync_app_compatibility();
drop trigger if exists menu_items_app_compatibility on public.menu_items;
create trigger menu_items_app_compatibility before insert or update on public.menu_items
for each row execute function public.sync_app_compatibility();
drop trigger if exists promotions_app_compatibility on public.promotions;
create trigger promotions_app_compatibility before insert or update on public.promotions
for each row execute function public.sync_app_compatibility();
drop trigger if exists staff_app_compatibility on public.staff;
create trigger staff_app_compatibility before insert or update on public.staff
for each row execute function public.sync_app_compatibility();
drop trigger if exists spot_analytics_app_compatibility on public.spot_analytics;
create trigger spot_analytics_app_compatibility before insert or update on public.spot_analytics
for each row execute function public.sync_app_compatibility();
drop trigger if exists roulette_history_app_compatibility on public.roulette_history;
create trigger roulette_history_app_compatibility before insert or update on public.roulette_history
for each row execute function public.sync_app_compatibility();

-- Database-owned points. Direct profile updates are revoked in 004; these
-- triggers are the only application-facing point-award mechanism.
create or replace function public.award_points(p_user_id uuid, p_points integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set points = points + greatest(p_points, 0), updated_at = now()
  where id = p_user_id;
end;
$$;

create or replace function public.award_review_points()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.award_points(new.user_id, 10);
  return new;
end;
$$;

create or replace function public.award_visit_points()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.award_points(new.user_id, 5);
  return new;
end;
$$;

drop trigger if exists reviews_award_points on public.reviews;
create trigger reviews_award_points after insert on public.reviews
for each row execute function public.award_review_points();
drop trigger if exists visits_award_points on public.visits;
create trigger visits_award_points after insert on public.visits
for each row execute function public.award_visit_points();

-- Private ownership and certificate documents.
insert into storage.buckets (id, name, public)
values ('ownership-documents', 'ownership-documents', false)
on conflict (id) do update set public = false;

insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', true),
  ('review-images', 'review-images', true),
  ('restaurant-media', 'restaurant-media', true)
on conflict (id) do nothing;

drop policy if exists "ownership documents owner or admin read" on storage.objects;
create policy "ownership documents owner or admin read" on storage.objects
for select using (
  bucket_id = 'ownership-documents'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()
  )
);

drop policy if exists "ownership documents owner insert" on storage.objects;
create policy "ownership documents owner insert" on storage.objects
for insert to authenticated with check (
  bucket_id = 'ownership-documents'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "ownership documents admin delete" on storage.objects;
create policy "ownership documents admin delete" on storage.objects
for delete to authenticated using (
  bucket_id = 'ownership-documents' and public.is_admin()
);

-- RLS for newly introduced tables.
alter table public.menu_items enable row level security;
alter table public.promotions enable row level security;
alter table public.staff enable row level security;
alter table public.promotion_analytics enable row level security;
alter table public.spot_analytics enable row level security;
alter table public.notifications enable row level security;
alter table public.saved_searches enable row level security;
alter table public.roulette_history enable row level security;

create policy "menu public read" on public.menu_items for select using (is_available or public.is_admin());
create policy "promotions public read" on public.promotions for select using (status = 'active');
create policy "staff public read" on public.staff for select using (true);
create policy "notifications own read" on public.notifications for select using (user_id = auth.uid());
create policy "notifications own update" on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "saved searches own all" on public.saved_searches for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "roulette own all" on public.roulette_history for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select on public.menu_items, public.promotions, public.staff to anon, authenticated;
grant select, insert, update, delete on public.menu_items, public.promotions, public.staff to authenticated;
grant select on public.promotion_analytics, public.spot_analytics to authenticated;
grant select, update on public.notifications to authenticated;
grant select, insert, update, delete on public.saved_searches, public.roulette_history to authenticated;
revoke execute on function public.award_points(uuid, integer) from public, anon, authenticated;
