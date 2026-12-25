-- Adds what the existing app needs on top of 001-005. Canonical names only:
-- spots, spot_id, claims, want_to_go, likes, follows.

-- Fixes to 005 -------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_name text;
begin
  v_name := nullif(btrim(coalesce(new.raw_user_meta_data->>'name',
                                  new.raw_user_meta_data->>'full_name')), '');
  if v_name is null or lower(v_name) = lower(btrim(coalesce(new.email, ''))) then
    v_name := 'Halaal member';
  end if;
  insert into public.profiles (id, display_name) values (new.id, v_name)
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'diner')
  on conflict do nothing;
  return new;
end $$;

-- Staff can resolve reports (the RLS policy limits this to staff and admins).
grant update (status) on public.reports to authenticated;

-- Helpers ------------------------------------------------------------------
create function public.is_spot_owner(p_spot_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.spots
                 where id = p_spot_id and claimed_by = auth.uid());
$$;

-- Profiles -----------------------------------------------------------------
alter table public.profiles add column location text;
grant update (location) on public.profiles to authenticated;

-- Private details never go on the publicly readable profile.
create table public.profile_private (
  user_id uuid primary key references auth.users(id) on delete cascade,
  cell_number text
);

-- Restaurants --------------------------------------------------------------
alter table public.spots
  add column province text,
  add column postal_code text,
  add column phone text,
  add column email text,
  add column website text check (website is null or website ~* '^https?://'),
  add column instagram text,
  add column facebook text,
  add column tiktok text,
  add column restaurant_type text,
  add column cuisine_type text,
  add column price_range text check (price_range in ('R', 'RR', 'RRR', 'RRRR')),
  add column opening_hours jsonb not null default '{}'::jsonb,
  add column delivery_services jsonb not null default '[]'::jsonb,
  add column image_url text,
  add column google_place_id text,
  add column is_active boolean not null default true;

grant insert (province, postal_code, phone, email, website, instagram, facebook,
  tiktok, restaurant_type, cuisine_type, price_range, opening_hours,
  delivery_services, image_url, google_place_id) on public.spots to authenticated;
grant update (province, postal_code, phone, email, website, instagram, facebook,
  tiktok, restaurant_type, cuisine_type, price_range, opening_hours,
  delivery_services, image_url, google_place_id, is_active)
  on public.spots to authenticated;

create policy "spots claimed owner update" on public.spots for update to authenticated
  using (claimed_by = auth.uid()) with check (claimed_by = auth.uid());

-- A verified listing cannot quietly become a different business.
create function public.guard_spot_changes()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_admin() then return new; end if;
  if new.is_active is distinct from old.is_active then
    raise exception 'only admins can activate or deactivate a listing';
  end if;
  if public.spot_is_verified(old.id) and
     (new.name, new.address, new.city, new.latitude, new.longitude, new.google_place_id)
     is distinct from
     (old.name, old.address, old.city, old.latitude, old.longitude, old.google_place_id) then
    raise exception 'ask an admin to change the name or location of a verified restaurant';
  end if;
  return new;
end $$;
create trigger spots_guard before update on public.spots
for each row execute function public.guard_spot_changes();

-- Reviews and posts --------------------------------------------------------
alter table public.reviews
  add column title text,
  add column tiktok_url text
    check (tiktok_url is null or tiktok_url ~* '^https://(www\.|vm\.)?tiktok\.com/');
grant insert (title, tiktok_url), update (title, tiktok_url)
  on public.reviews to authenticated;

create policy "owners cannot review their own restaurant" on public.reviews
  as restrictive for insert to authenticated
  with check (not public.is_spot_owner(spot_id));

alter table public.posts
  add column title text,
  add column image_path text,
  add column post_type text;
grant insert (title, image_path, post_type), update (title, image_path, post_type)
  on public.posts to authenticated;

-- One view for listings: verification and ratings are calculated, never stored.
drop view public.spots_with_verification;
create view public.spots_with_verification with (security_invoker = true) as
select s.*,
  public.spot_is_verified(s.id) as is_verified,
  coalesce((select round(avg(r.rating), 2) from public.reviews r
            where r.spot_id = s.id and not r.is_hidden), 0) as average_rating,
  (select count(*) from public.reviews r
   where r.spot_id = s.id and not r.is_hidden)::integer as total_reviews
from public.spots s;
revoke all on public.spots_with_verification from public, anon, authenticated;
grant select on public.spots_with_verification to anon, authenticated, service_role;

-- Claims -------------------------------------------------------------------
alter table public.claims
  add column business_email text,
  add column ownership_document_path text,
  add column rejection_reason text,
  add constraint claims_document_in_own_folder check (
    ownership_document_path is null
    or split_part(ownership_document_path, '/', 1) = claimant_id::text);
grant insert (business_email, ownership_document_path) on public.claims to authenticated;

-- Menu, promotions, staff --------------------------------------------------
create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid not null references public.spots(id) on delete cascade,
  name text not null,
  description text,
  price numeric(10,2) check (price >= 0),
  category text,
  spice_level text,
  is_available boolean not null default true,
  image_url text,
  allergens text[] not null default '{}',
  view_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid not null references public.spots(id) on delete cascade,
  title text not null,
  description text,
  content_url text,
  image_url text,
  target_region text,
  start_date timestamptz not null,
  end_date timestamptz not null,
  budget numeric(10,2) check (budget >= 0),
  status text not null default 'draft'
    check (status in ('draft', 'active', 'paused', 'completed')),
  click_count integer not null default 0,
  view_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date > start_date)
);

create table public.staff (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid not null references public.spots(id) on delete cascade,
  name text not null,
  role text not null,
  photo_url text,
  bio text,
  tip_enabled boolean not null default false,
  created_at timestamptz not null default now()
);

create trigger menu_items_updated_at before update on public.menu_items
for each row execute function public.touch_updated_at();
create trigger promotions_updated_at before update on public.promotions
for each row execute function public.touch_updated_at();

-- Analytics, notifications, searches, roulette -----------------------------
create table public.spot_analytics (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid not null references public.spots(id) on delete cascade,
  date date not null,
  views integer not null default 0,
  profile_visits integer not null default 0,
  menu_views integer not null default 0,
  contact_clicks integer not null default 0,
  website_clicks integer not null default 0,
  phone_clicks integer not null default 0,
  direction_clicks integer not null default 0,
  unique (spot_id, date)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null,
  data jsonb not null default '{}'::jsonb,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.saved_searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  search_criteria jsonb not null,
  is_alert_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.roulette_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  spot_id uuid not null references public.spots(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Counters change only through these functions. Counts are indicative: anyone
-- can call them, so do not bill on them.
create function public.track_spot_view(p_spot_id uuid, p_activity text default 'views')
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_activity not in ('views', 'profile_visits', 'menu_views', 'contact_clicks',
                        'website_clicks', 'phone_clicks', 'direction_clicks') then
    raise exception 'unknown activity';
  end if;
  execute format(
    'insert into public.spot_analytics (spot_id, date, %1$I) values ($1, $2, 1)
     on conflict (spot_id, date) do update set %1$I = spot_analytics.%1$I + 1', p_activity)
  using p_spot_id, (now() at time zone 'Africa/Johannesburg')::date;
end $$;

create function public.track_menu_item_view(p_item_id uuid)
returns void language sql security definer set search_path = public as $$
  update public.menu_items set view_count = view_count + 1
  where id = p_item_id and is_available;
$$;

create function public.track_promotion(p_promotion_id uuid, p_click boolean default false)
returns void language sql security definer set search_path = public as $$
  update public.promotions
  set view_count = view_count + (not p_click)::int,
      click_count = click_count + p_click::int
  where id = p_promotion_id and status = 'active';
$$;

-- Points: once per person, per restaurant, per kind of action ---------------
create table public.point_awards (
  user_id uuid not null references auth.users(id) on delete cascade,
  spot_id uuid not null references public.spots(id) on delete cascade,
  reason text not null check (reason in ('review', 'visit')),
  points integer not null,
  created_at timestamptz not null default now(),
  primary key (user_id, spot_id, reason)
);

create function public.award_points_once()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_reason text := case tg_table_name when 'reviews' then 'review' else 'visit' end;
  v_points integer := case tg_table_name when 'reviews' then 10 else 5 end;
begin
  insert into public.point_awards (user_id, spot_id, reason, points)
  values (new.user_id, new.spot_id, v_reason, v_points)
  on conflict do nothing;
  if found then
    update public.profiles set points = points + v_points where id = new.user_id;
  end if;
  return new;
end $$;
create trigger reviews_award_points after insert on public.reviews
for each row execute function public.award_points_once();
create trigger visits_award_points after insert on public.visits
for each row execute function public.award_points_once();

-- Access rules -------------------------------------------------------------
alter table public.profile_private enable row level security;
alter table public.menu_items enable row level security;
alter table public.promotions enable row level security;
alter table public.staff enable row level security;
alter table public.spot_analytics enable row level security;
alter table public.notifications enable row level security;
alter table public.saved_searches enable row level security;
alter table public.roulette_history enable row level security;
alter table public.point_awards enable row level security;

create policy "own private details" on public.profile_private for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "menu read" on public.menu_items for select
  using (is_available or public.is_spot_owner(spot_id) or public.is_admin());
create policy "menu owner write" on public.menu_items for all to authenticated
  using (public.is_spot_owner(spot_id) or public.is_admin())
  with check (public.is_spot_owner(spot_id) or public.is_admin());

create policy "promotions read" on public.promotions for select
  using (status = 'active' or public.is_spot_owner(spot_id) or public.is_admin());
create policy "promotions owner write" on public.promotions for all to authenticated
  using (public.is_spot_owner(spot_id) or public.is_admin())
  with check (public.is_spot_owner(spot_id) or public.is_admin());

create policy "staff read" on public.staff for select using (true);
create policy "staff owner write" on public.staff for all to authenticated
  using (public.is_spot_owner(spot_id) or public.is_admin())
  with check (public.is_spot_owner(spot_id) or public.is_admin());

create policy "analytics owner read" on public.spot_analytics for select to authenticated
  using (public.is_spot_owner(spot_id) or public.is_admin());

create policy "notifications own read" on public.notifications for select to authenticated
  using (user_id = auth.uid());
create policy "notifications own update" on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "saved searches own" on public.saved_searches for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "roulette own" on public.roulette_history for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "points own read" on public.point_awards for select to authenticated
  using (user_id = auth.uid());

-- Explicit API grants ------------------------------------------------------
revoke all on public.profile_private, public.menu_items, public.promotions,
  public.staff, public.spot_analytics, public.notifications, public.saved_searches,
  public.roulette_history, public.point_awards from anon, authenticated;
grant select, insert, update, delete on public.profile_private to authenticated;
grant select on public.menu_items, public.promotions, public.staff to anon, authenticated;
grant insert (spot_id, name, description, price, category, spice_level, is_available,
  image_url, allergens), update (name, description, price, category, spice_level,
  is_available, image_url, allergens), delete on public.menu_items to authenticated;
grant insert (spot_id, title, description, content_url, image_url, target_region,
  start_date, end_date, budget, status), update (title, description, content_url,
  image_url, target_region, start_date, end_date, budget, status), delete
  on public.promotions to authenticated;
grant insert, update, delete on public.staff to authenticated;
grant select on public.spot_analytics, public.point_awards to authenticated;
grant select, update (is_read) on public.notifications to authenticated;
grant select, insert, update, delete on public.saved_searches to authenticated;
grant select, insert, delete on public.roulette_history to authenticated;
grant select, insert, update, delete on public.profile_private, public.menu_items,
  public.promotions, public.staff, public.spot_analytics, public.notifications,
  public.saved_searches, public.roulette_history, public.point_awards to service_role;

revoke execute on function public.is_spot_owner(uuid), public.guard_spot_changes(),
  public.track_spot_view(uuid, text), public.track_menu_item_view(uuid),
  public.track_promotion(uuid, boolean), public.award_points_once() from public;
grant execute on function public.is_spot_owner(uuid), public.track_spot_view(uuid, text),
  public.track_menu_item_view(uuid), public.track_promotion(uuid, boolean)
  to anon, authenticated, service_role;

-- Files: people write only inside a folder named after their own user id -----
insert into storage.buckets (id, name, public) values
  ('avatars', 'avatars', true),
  ('review-images', 'review-images', true),
  ('restaurant-media', 'restaurant-media', true),
  ('ownership-documents', 'ownership-documents', false)
on conflict (id) do update set public = excluded.public;

create policy "own images read" on storage.objects for select to authenticated
  using (bucket_id in ('avatars', 'review-images', 'restaurant-media')
         and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own images insert" on storage.objects for insert to authenticated
  with check (bucket_id in ('avatars', 'review-images', 'restaurant-media')
              and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own images update" on storage.objects for update to authenticated
  using (bucket_id in ('avatars', 'review-images', 'restaurant-media')
         and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id in ('avatars', 'review-images', 'restaurant-media')
              and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own images delete" on storage.objects for delete to authenticated
  using (bucket_id in ('avatars', 'review-images', 'restaurant-media')
         and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

create policy "ownership documents read" on storage.objects for select to authenticated
  using (bucket_id = 'ownership-documents'
         and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
create policy "ownership documents insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'ownership-documents'
              and (storage.foldername(name))[1] = auth.uid()::text);
create policy "ownership documents admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'ownership-documents' and public.is_admin());
