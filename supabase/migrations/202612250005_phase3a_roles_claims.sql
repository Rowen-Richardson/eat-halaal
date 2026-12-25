alter table public.user_roles
  drop constraint user_roles_role_check;

alter table public.user_roles
  add constraint user_roles_role_check
  check (role in ('diner', 'owner', 'staff', 'admin'));

alter table public.claims
  add column if not exists contact_name text,
  add column if not exists position text,
  add column if not exists phone text;

alter table public.profiles
  add column if not exists onboarding_complete boolean not null default false;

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
    coalesce(nullif(btrim(new.raw_user_meta_data->>'name'), ''), 'Halaal member')
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'diner')
  on conflict (user_id, role) do nothing;
  return new;
end;
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('staff', 'admin')
  );
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'owner'
  );
$$;

create or replace function public.assign_user_role(p_user_id uuid, p_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'admin role required';
  end if;
  if p_role not in ('staff', 'admin') then
    raise exception 'only staff or admin roles may be assigned here';
  end if;
  insert into public.user_roles (user_id, role)
  values (p_user_id, p_role)
  on conflict (user_id, role) do nothing;
end;
$$;

create or replace function public.approve_claim(p_claim_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_spot_id uuid;
  v_claimant_id uuid;
begin
  if not public.is_admin() then
    raise exception 'admin role required';
  end if;
  select spot_id, claimant_id into v_spot_id, v_claimant_id
  from public.claims where id = p_claim_id;
  update public.claims set status = 'approved', updated_at = now() where id = p_claim_id;
  update public.spots
  set claimed_by = v_claimant_id,
      listing_status = 'claimed',
      updated_at = now()
  where id = v_spot_id;
  insert into public.user_roles (user_id, role)
  values (v_claimant_id, 'owner')
  on conflict (user_id, role) do nothing;
end;
$$;

drop policy if exists "reports own read" on public.reports;
create policy "reports own staff or admin read" on public.reports for select
  using (reporter_id = auth.uid() or public.is_staff());

drop policy if exists "reports own insert" on public.reports;
create policy "reports own insert" on public.reports for insert to authenticated
  with check (reporter_id = auth.uid());

create policy "reports staff handle" on public.reports for update to authenticated
  using (public.is_staff()) with check (public.is_staff());

grant execute on function public.is_staff() to anon, authenticated;
grant execute on function public.is_owner() to anon, authenticated;
grant execute on function public.assign_user_role(uuid, text) to authenticated;

grant insert (onboarding_complete) on public.profiles to authenticated;
grant update (onboarding_complete) on public.profiles to authenticated;
grant insert (contact_name, position, phone) on public.claims to authenticated;
