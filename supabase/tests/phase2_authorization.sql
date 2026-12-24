begin;
create extension if not exists pgtap;

select plan(6);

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
  '42501',
  null,
  'normal users cannot verify spots'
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
