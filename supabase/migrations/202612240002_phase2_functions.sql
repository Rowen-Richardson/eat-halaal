create or replace function public.refresh_spot_verification(p_spot_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.spots
  set is_verified = exists (
    select 1
    from public.certificates c
    where c.spot_id = p_spot_id
      and c.status = 'approved'
      and c.expiry_date >= current_date
  )
  where id = p_spot_id;
end;
$$;

create or replace function public.certificate_refresh_verification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.refresh_spot_verification(coalesce(new.spot_id, old.spot_id));
  return coalesce(new, old);
end;
$$;

drop trigger if exists certificates_refresh_verification on public.certificates;
create trigger certificates_refresh_verification
after insert or update of spot_id, status, expiry_date or delete on public.certificates
for each row execute function public.certificate_refresh_verification();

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
  perform public.refresh_spot_verification((select spot_id from public.certificates where id = p_certificate_id));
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
  perform public.refresh_spot_verification((select spot_id from public.certificates where id = p_certificate_id));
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
  if p_status not in ('suggested', 'claimed', 'verified') then
    raise exception 'invalid listing status';
  end if;
  if p_status = 'verified' and not exists (
    select 1 from public.spots where id = p_spot_id and is_verified
  ) then
    raise exception 'spot does not have a valid approved certificate';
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
