create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  bio text,
  avatar_url text,
  points integer not null default 0 check (points >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin')),
  primary key (user_id, role)
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    case
      when coalesce(nullif(btrim(new.raw_user_meta_data->>'name'), ''), '') = ''
        then 'Halaal member'
      when lower(btrim(new.raw_user_meta_data->>'name')) =
        lower(btrim((select u.email from auth.users u where u.id = new.id)))
        then 'Halaal member'
      else btrim(new.raw_user_meta_data->>'name')
    end
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create table public.spots (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  address text,
  city text,
  latitude double precision,
  longitude double precision,
  listing_status text not null default 'suggested'
    check (listing_status in ('suggested', 'claimed')),
  suggested_by uuid references auth.users(id),
  claimed_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid not null references public.spots(id) on delete cascade,
  uploader_id uuid not null references auth.users(id) on delete cascade,
  certifier text not null,
  document_path text not null,
  expiry_date date not null,
  date_checked date not null default current_date,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.claims (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid not null references public.spots(id) on delete cascade,
  claimant_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (spot_id, claimant_id)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid not null references public.spots(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  body text,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (spot_id, user_id)
);

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid references public.spots(id) on delete cascade,
  review_id uuid references public.reviews(id) on delete cascade,
  post_id uuid,
  uploader_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null,
  caption text,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  check (spot_id is not null or review_id is not null or post_id is not null)
);

create table public.likes (
  user_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('spot', 'review', 'post')),
  target_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (user_id, target_type, target_id)
);

create table public.want_to_go (
  user_id uuid not null references auth.users(id) on delete cascade,
  spot_id uuid not null references public.spots(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, spot_id)
);

create table public.visits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  spot_id uuid not null references public.spots(id) on delete cascade,
  visited_at date not null default current_date,
  note text,
  created_at timestamptz not null default now(),
  unique (user_id, spot_id, visited_at)
);

create table public.follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  followee_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  spot_id uuid references public.spots(id) on delete set null,
  body text not null,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.photos
  add constraint photos_post_id_fkey foreign key (post_id) references public.posts(id) on delete cascade;

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('post', 'photo', 'review', 'user')),
  target_id uuid not null,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at timestamptz not null default now()
);

create table public.blocks (
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create or replace function public.prevent_email_display_name()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
begin
  select u.email into v_email
  from auth.users u
  where u.id = coalesce(new.id, auth.uid());

  if new.display_name is not null
    and v_email is not null
    and lower(btrim(new.display_name)) = lower(btrim(v_email)) then
    raise exception 'display_name cannot be an email address';
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_prevent_email_display_name on public.profiles;
create trigger profiles_prevent_email_display_name
before insert or update of display_name on public.profiles
for each row execute function public.prevent_email_display_name();

create or replace function public.prevent_user_content_hidden()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.is_hidden is distinct from old.is_hidden and not public.is_admin() then
    raise exception 'only admins can hide or unhide content';
  end if;
  return new;
end;
$$;

create trigger reviews_prevent_user_hidden
before update of is_hidden on public.reviews
for each row execute function public.prevent_user_content_hidden();
create trigger posts_prevent_user_hidden
before update of is_hidden on public.posts
for each row execute function public.prevent_user_content_hidden();
create trigger photos_prevent_user_hidden
before update of is_hidden on public.photos
for each row execute function public.prevent_user_content_hidden();

create or replace function public.remove_follows_on_block()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  delete from public.follows
  where (follower_id = new.blocker_id and followee_id = new.blocked_id)
     or (follower_id = new.blocked_id and followee_id = new.blocker_id);
  return new;
end;
$$;

drop trigger if exists blocks_remove_follows on public.blocks;
create trigger blocks_remove_follows
after insert on public.blocks
for each row execute function public.remove_follows_on_block();
