begin;
create extension if not exists pgtap;

select plan(16);

insert into auth.users (id, aud, role, email, email_confirmed_at, raw_app_meta_data, raw_user_meta_data)
values (
  '11111111-1111-4111-8111-111111111111',
  'authenticated',
  'authenticated',
  'phase2-normal@example.test',
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}'
);

insert into public.spots (id, name, suggested_by, listing_status)
values (
  '22222222-2222-4222-8222-222222222222',
  'Authorization test spot',
  '11111111-1111-4111-8111-111111111111',
  'suggested'
);

insert into public.claims (id, spot_id, claimant_id, status)
values (
  '33333333-3333-4333-8333-333333333333',
  '22222222-2222-4222-8222-222222222222',
  '11111111-1111-4111-8111-111111111111',
  'pending'
);

insert into public.certificates (
  id, spot_id, uploader_id, certifier, document_path, expiry_date, status
) values (
  '44444444-4444-4444-8444-444444444444',
  '22222222-2222-4222-8222-222222222222',
  '11111111-1111-4111-8111-111111111111',
  'Test certifier',
  '11111111-1111-4111-8111-111111111111/test.pdf',
  current_date + 30,
  'pending'
);

-- 1. Certificates are immutable after submission and restricted to approved owners.
select ok(
  not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'certificates'
      and cmd in ('UPDATE', 'DELETE')
  )
  and exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'certificates'
      and policyname = 'certificates uploader insert'
      and with_check like '%claimed_by%'
      and with_check like '%document_path%'
  ),
  'certificate submissions are owner-scoped and immutable'
);

-- 2. Verification is computed when read and is not stored in listing_status.
select hasnt_column('public', 'spots', 'is_verified', 'spots does not store is_verified');
select ok(
  not exists (
    select 1
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public' and t.relname = 'spots'
      and pg_get_constraintdef(c.oid) like '%listing_status%'
      and pg_get_constraintdef(c.oid) like '%verified%'
  )
  and to_regprocedure('public.spot_is_verified(uuid)') is not null
  and has_function_privilege('authenticated', 'public.spot_is_verified(uuid)', 'EXECUTE'),
  'listing status excludes verified and verification is computed'
);

-- 3. Suggested spot owners cannot edit spots with claims or certificates.
select ok(
  exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'spots'
      and policyname = 'spots suggested owner update'
      and qual like '%claims%'
      and qual like '%certificates%'
  ),
  'suggested spot updates are blocked after claim or certificate'
);

-- 4. Profile display names never come from email addresses.
select ok(
  exists (
    select 1 from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'handle_new_user'
      and pg_get_functiondef(p.oid) not like '%new.email%'
  ),
  'new profiles do not use email addresses as display names'
);

-- 5. service_role has explicit public schema access.
select ok(
  has_schema_privilege('service_role', 'public', 'USAGE')
  and has_table_privilege('service_role', 'public.spots', 'SELECT')
  and has_table_privilege('service_role', 'public.spots', 'INSERT')
  and has_table_privilege('service_role', 'public.spots', 'UPDATE')
  and has_table_privilege('service_role', 'public.spots', 'DELETE'),
  'service_role has explicit public schema and table access'
);

-- 6. Photos may only be attached to the uploader's reviews or posts.
select ok(
  exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'photos'
      and policyname = 'photos own insert'
      and with_check like '%reviews%'
      and with_check like '%posts%'
  ),
  'photo inserts enforce review/post ownership'
);

-- 7. Admins can hide or remove reviews, posts and photos.
select ok(
  exists (select 1 from information_schema.columns where table_schema='public' and table_name='reviews' and column_name='is_hidden')
  and exists (select 1 from information_schema.columns where table_schema='public' and table_name='posts' and column_name='is_hidden')
  and exists (select 1 from information_schema.columns where table_schema='public' and table_name='photos' and column_name='is_hidden')
  and (
    select count(*) = 6
    from pg_policies
    where schemaname = 'public'
      and tablename in ('reviews', 'posts', 'photos')
      and (policyname like 'admins%' or policyname like 'admin%')
  ),
  'admins can hide and remove social content'
);

-- 8. Block relationships are enforced for follows.
select ok(
  exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'follows'
      and policyname = 'follows own insert'
      and with_check like '%blocks%'
  ),
  'follows cannot cross block relationships'
);

-- 9. service_role can execute public application functions explicitly.
select ok(
  to_regprocedure('public.spot_is_verified(uuid)') is not null
  and has_function_privilege('service_role', 'public.is_admin()', 'EXECUTE')
  and has_function_privilege('service_role', 'public.spot_is_verified(uuid)', 'EXECUTE'),
  'service_role has explicit public function access'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);

select throws_ok(
  'update public.user_roles set role = ''admin''',
  '42501',
  null,
  'normal users cannot modify role rows'
);

select throws_ok(
  'update public.profiles set points = 999 where id = auth.uid()',
  '42501',
  null,
  'normal users cannot change their own points'
);

select throws_ok(
  'update public.spots set is_verified = true where id = ''22222222-2222-4222-8222-222222222222''',
  '42703',
  null,
  'spots no longer expose stored verification'
);

select throws_ok(
  'update public.spots set listing_status = ''verified'' where id = ''22222222-2222-4222-8222-222222222222''',
  '42501',
  null,
  'normal users cannot set verified listing status'
);

select throws_ok(
  'update public.certificates set status = ''approved'' where id = ''44444444-4444-4444-8444-444444444444''',
  '42501',
  null,
  'normal users cannot approve certificates'
);

select throws_ok(
  'select public.approve_claim(''33333333-3333-4333-8333-333333333333''::uuid)',
  'P0001',
  'admin role required',
  'normal users cannot approve claims'
);

select * from finish();
rollback;
