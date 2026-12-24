create or replace function public.spot_is_verified(p_spot_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1
    from public.certificates c
    where c.spot_id = p_spot_id
      and c.status = 'approved'
      and c.expiry_date >= (now() at time zone 'Africa/Johannesburg')::date
  );
$$;

create or replace view public.spots_with_verification as
select s.*, public.spot_is_verified(s.id) as is_verified
from public.spots s;

create or replace function public.approve_certificate(p_certificate_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'admin role required';
  end if;
  update public.certificates set status = 'approved', updated_at = now()
  where id = p_certificate_id;
end;
$$;

create or replace function public.reject_certificate(p_certificate_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'admin role required';
  end if;
  update public.certificates set status = 'rejected', updated_at = now()
  where id = p_certificate_id;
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
end;
$$;

create or replace function public.reject_claim(p_claim_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'admin role required';
  end if;
  update public.claims set status = 'rejected', updated_at = now() where id = p_claim_id;
end;
$$;

create or replace function public.set_spot_listing_status(p_spot_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'admin role required';
  end if;
  if p_status not in ('suggested', 'claimed') then
    raise exception 'invalid listing status';
  end if;
  update public.spots set listing_status = p_status, updated_at = now() where id = p_spot_id;
end;
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
for each row execute function public.touch_updated_at();
create trigger spots_updated_at before update on public.spots
for each row execute function public.touch_updated_at();
create trigger certificates_updated_at before update on public.certificates
for each row execute function public.touch_updated_at();
create trigger claims_updated_at before update on public.claims
for each row execute function public.touch_updated_at();
create trigger reviews_updated_at before update on public.reviews
for each row execute function public.touch_updated_at();
create trigger posts_updated_at before update on public.posts
for each row execute function public.touch_updated_at();
