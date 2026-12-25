-- API privileges are explicit; Supabase/Postgres automatic table grants are revoked.
do $$
declare r record;
begin
  for r in
    select tablename from pg_tables
    where schemaname = 'public'
  loop
    execute format('revoke all on table public.%I from anon, authenticated', r.tablename);
  end loop;
end;
$$;

grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;

revoke all on public.spots_with_verification from public, anon, authenticated;
grant select on public.spots_with_verification to anon, authenticated;

grant select on public.profiles, public.spots, public.reviews, public.photos,
  public.likes, public.follows, public.posts to anon, authenticated;
grant select on public.user_roles, public.certificates, public.claims,
  public.want_to_go, public.visits, public.reports, public.blocks
  to authenticated;

grant insert (display_name, bio, avatar_url) on public.profiles to authenticated;
grant update (display_name, bio, avatar_url) on public.profiles to authenticated;
revoke update (points, id, created_at, updated_at) on public.profiles from authenticated;

grant insert (name, description, address, city, latitude, longitude, listing_status, suggested_by)
  on public.spots to authenticated;
grant update (name, description, address, city, latitude, longitude)
  on public.spots to authenticated;
revoke update (listing_status, suggested_by, claimed_by, id, created_at, updated_at)
  on public.spots from authenticated;

grant insert (spot_id, uploader_id, certifier, document_path, expiry_date, date_checked)
  on public.certificates to authenticated;
revoke update on public.certificates from authenticated;
grant update (is_hidden) on public.reviews to authenticated;
grant update (is_hidden) on public.posts to authenticated;
grant update (is_hidden) on public.photos to authenticated;

grant insert (spot_id, claimant_id, status, note) on public.claims to authenticated;
grant update (spot_id, note) on public.claims to authenticated;
revoke update (claimant_id, status, id, created_at, updated_at)
  on public.claims from authenticated;

grant insert (spot_id, user_id, rating, body) on public.reviews to authenticated;
grant update (rating, body) on public.reviews to authenticated;
grant delete on public.reviews to authenticated;

grant insert (spot_id, review_id, post_id, uploader_id, storage_path, caption)
  on public.photos to authenticated;
grant update (caption, is_hidden) on public.photos to authenticated;
grant delete on public.photos to authenticated;

grant insert, delete on public.likes to authenticated;
grant insert, delete on public.want_to_go to authenticated;
grant insert, update, delete on public.visits to authenticated;
grant insert, delete on public.follows to authenticated;
grant insert (user_id, spot_id, body) on public.posts to authenticated;
grant update (spot_id, body, is_hidden) on public.posts to authenticated;
grant delete on public.posts to authenticated;
grant insert (reporter_id, target_type, target_id, reason) on public.reports to authenticated;
grant insert (blocker_id, blocked_id), delete on public.blocks to authenticated;

grant usage, select on all sequences in schema public to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.approve_certificate(uuid) to authenticated;
grant execute on function public.reject_certificate(uuid) to authenticated;
grant execute on function public.approve_claim(uuid) to authenticated;
grant execute on function public.reject_claim(uuid) to authenticated;
grant execute on function public.set_spot_listing_status(uuid, text) to authenticated;
grant execute on function public.spot_is_verified(uuid) to anon, authenticated, service_role;
grant execute on function public.spot_has_claim_or_certificate(uuid) to authenticated;
grant execute on function public.users_block_each_other(uuid) to authenticated;
