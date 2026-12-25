begin;
create extension if not exists pgtap;

select no_plan();

insert into auth.users (id, aud, role, email, email_confirmed_at, raw_app_meta_data, raw_user_meta_data)
values
  ('11111111-1111-4111-8111-111111111111', 'authenticated', 'authenticated', 'phase2-one@example.test', now(), '{"provider":"email","providers":["email"]}', '{}'),
  ('22222222-2222-4222-8222-222222222222', 'authenticated', 'authenticated', 'phase2-two@example.test', now(), '{"provider":"email","providers":["email"]}', '{}'),
  ('33333333-3333-4333-8333-333333333333', 'authenticated', 'authenticated', 'phase2-three@example.test', now(), '{"provider":"email","providers":["email"]}', '{}'),
  ('44444444-4444-4444-8444-444444444444', 'authenticated', 'authenticated', 'phase2-admin@example.test', now(), '{"provider":"email","providers":["email"]}', '{}');

insert into public.user_roles (user_id, role)
values ('44444444-4444-4444-8444-444444444444', 'admin');

insert into public.spots (id, name, suggested_by, listing_status)
values
  ('10000000-0000-4000-8000-000000000001', 'Certificate spot', '11111111-1111-4111-8111-111111111111', 'suggested'),
  ('10000000-0000-4000-8000-000000000002', 'Claimed certificate spot', '11111111-1111-4111-8111-111111111111', 'claimed'),
  ('10000000-0000-4000-8000-000000000003', 'Editable spot', '11111111-1111-4111-8111-111111111111', 'suggested');

insert into public.claims (id, spot_id, claimant_id, status)
values ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', 'approved');

update public.spots
set claimed_by = '11111111-1111-4111-8111-111111111111'
where id = '10000000-0000-4000-8000-000000000002';

insert into public.certificates (id, spot_id, uploader_id, certifier, document_path, expiry_date, status)
values (
  '40000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000001',
  '11111111-1111-4111-8111-111111111111',
  'Test certifier',
  '11111111-1111-4111-8111-111111111111/test.pdf',
  current_date + 30,
  'approved'
);

insert into public.reviews (id, spot_id, user_id, rating, body, is_hidden)
values
  ('50000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 5, 'Visible review', false),
  ('50000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', '22222222-2222-4222-8222-222222222222', 4, 'Hidden review', true);

insert into public.posts (id, user_id, spot_id, body, is_hidden)
values ('60000000-0000-4000-8000-000000000001', '22222222-2222-4222-8222-222222222222', '10000000-0000-4000-8000-000000000001', 'Hidden post', true);

insert into public.photos (id, spot_id, uploader_id, storage_path, is_hidden)
values ('70000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '22222222-2222-4222-8222-222222222222', 'photos/hidden.jpg', true);

-- spot_is_verified is executable and boolean for anon.
set role postgres;
select set_config('request.jwt.claim.sub', '', false);
set role anon;
select is(public.spot_is_verified('10000000-0000-4000-8000-000000000001'::uuid), true, 'anon can execute spot_is_verified');
select is(pg_typeof(public.spot_is_verified('10000000-0000-4000-8000-000000000001'::uuid))::text, 'boolean', 'spot_is_verified returns only boolean');

-- spot_is_verified is executable for an authenticated user.
set role postgres;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
set role authenticated;
select is(public.spot_is_verified('10000000-0000-4000-8000-000000000001'::uuid), true, 'authenticated user can execute spot_is_verified');

-- Visitors and users see the badge through the security-invoker view.
set role postgres;
select set_config('request.jwt.claim.sub', '', false);
set role anon;
select is((select is_verified from public.spots_with_verification where id = '10000000-0000-4000-8000-000000000001'), true, 'visitor sees verification badge');

set role postgres;
select set_config('request.jwt.claim.sub', '33333333-3333-4333-8333-333333333333', false);
set role authenticated;
select is((select is_verified from public.spots_with_verification where id = '10000000-0000-4000-8000-000000000001'), true, 'ordinary user sees verification badge');

-- Badge disappears after expiry.
set role postgres;
update public.certificates
set expiry_date = current_date - 1
where id = '40000000-0000-4000-8000-000000000001';

set role postgres;
select set_config('request.jwt.claim.sub', '', false);
set role anon;
select is((select is_verified from public.spots_with_verification where id = '10000000-0000-4000-8000-000000000001'), false, 'badge disappears after expiry');

-- The verification view is not writable.
set role postgres;
select set_config('request.jwt.claim.sub', '', false);
set role anon;
select throws_ok(
  'update public.spots_with_verification set name = ''forged'' where id = ''10000000-0000-4000-8000-000000000001''',
  '42501',
  null,
  'visitor cannot write through verification view'
);

set role postgres;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
set role authenticated;
select throws_ok(
  'update public.spots_with_verification set name = ''forged'' where id = ''10000000-0000-4000-8000-000000000001''',
  '42501',
  null,
  'authenticated user cannot write through verification view'
);

-- Spot owner can edit before a claim or certificate exists.
set role postgres;
insert into public.claims (id, spot_id, claimant_id, status)
values ('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003', '22222222-2222-4222-8222-222222222222', 'pending');

insert into public.certificates (id, spot_id, uploader_id, certifier, document_path, expiry_date, status)
values (
  '40000000-0000-4000-8000-000000000003',
  '10000000-0000-4000-8000-000000000003',
  '22222222-2222-4222-8222-222222222222',
  'Other uploader',
  '22222222-2222-4222-8222-222222222222/other.pdf',
  current_date + 30,
  'pending'
);

set role postgres;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
set role authenticated;
select lives_ok(
  'update public.spots set name = ''Blocked edit'' where id = ''10000000-0000-4000-8000-000000000003''',
  'suggester update action completes after another user claim or certificate'
);

set role postgres;
select is(
  (select name from public.spots where id = '10000000-0000-4000-8000-000000000003'),
  'Editable spot',
  'suggester cannot edit after another user claim or certificate'
);

-- A block removes follows both ways and blocks follows and likes.
set role postgres;
insert into public.follows (follower_id, followee_id)
values
  ('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222'),
  ('22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111');

set role postgres;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
set role authenticated;
insert into public.blocks (blocker_id, blocked_id)
values ('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222');

select is(
  (select count(*) from public.follows
   where (follower_id = '11111111-1111-4111-8111-111111111111' and followee_id = '22222222-2222-4222-8222-222222222222')
      or (follower_id = '22222222-2222-4222-8222-222222222222' and followee_id = '11111111-1111-4111-8111-111111111111')),
  0::bigint,
  'blocking removes follows both ways'
);

select throws_ok(
  'insert into public.follows (follower_id, followee_id) values (''11111111-1111-4111-8111-111111111111'', ''22222222-2222-4222-8222-222222222222'')',
  '42501',
  null,
  'blocked user cannot follow'
);

select throws_ok(
  'insert into public.likes (user_id, target_type, target_id) values (''11111111-1111-4111-8111-111111111111'', ''post'', ''60000000-0000-4000-8000-000000000001'')',
  '42501',
  null,
  'blocked user cannot like blocked person''s post'
);

-- Reports ignore block relationships.
set role postgres;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
set role authenticated;
select lives_ok(
  'insert into public.reports (reporter_id, target_type, target_id, reason) values (''11111111-1111-4111-8111-111111111111'', ''user'', ''22222222-2222-4222-8222-222222222222'', ''test'')',
  'user can report someone they blocked'
);

set role postgres;
select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', false);
set role authenticated;
select lives_ok(
  'insert into public.reports (reporter_id, target_type, target_id, reason) values (''22222222-2222-4222-8222-222222222222'', ''user'', ''11111111-1111-4111-8111-111111111111'', ''test'')',
  'user can report someone who blocked them'
);

-- Hidden social content is visible only to anon? ordinary users cannot read it.
set role postgres;
select set_config('request.jwt.claim.sub', '', false);
set role anon;
select is((select count(*) from public.reviews where id = '50000000-0000-4000-8000-000000000002'), 0::bigint, 'anon cannot read hidden review');
select is((select count(*) from public.posts where id = '60000000-0000-4000-8000-000000000001'), 0::bigint, 'anon cannot read hidden post');
select is((select count(*) from public.photos where id = '70000000-0000-4000-8000-000000000001'), 0::bigint, 'anon cannot read hidden photo');

set role postgres;
select set_config('request.jwt.claim.sub', '33333333-3333-4333-8333-333333333333', false);
set role authenticated;
select is((select count(*) from public.reviews where id = '50000000-0000-4000-8000-000000000002'), 0::bigint, 'ordinary user cannot read hidden review');
select is((select count(*) from public.posts where id = '60000000-0000-4000-8000-000000000001'), 0::bigint, 'ordinary user cannot read hidden post');
select is((select count(*) from public.photos where id = '70000000-0000-4000-8000-000000000001'), 0::bigint, 'ordinary user cannot read hidden photo');

set role postgres;
select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', false);
set role authenticated;
select is((select count(*) from public.reviews where id = '50000000-0000-4000-8000-000000000002'), 1::bigint, 'author can read hidden review');
select is((select count(*) from public.posts where id = '60000000-0000-4000-8000-000000000001'), 1::bigint, 'author can read hidden post');
select is((select count(*) from public.photos where id = '70000000-0000-4000-8000-000000000001'), 1::bigint, 'author can read hidden photo');

set role postgres;
select set_config('request.jwt.claim.sub', '44444444-4444-4444-8444-444444444444', false);
set role authenticated;
select is((select count(*) from public.reviews where id = '50000000-0000-4000-8000-000000000002'), 1::bigint, 'admin can read hidden review');
select is((select count(*) from public.posts where id = '60000000-0000-4000-8000-000000000001'), 1::bigint, 'admin can read hidden post');
select is((select count(*) from public.photos where id = '70000000-0000-4000-8000-000000000001'), 1::bigint, 'admin can read hidden photo');

-- Profile display names cannot be email addresses.
set role postgres;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
set role authenticated;
select throws_ok(
  'update public.profiles set display_name = ''phase2-one@example.test'' where id = auth.uid()',
  'P0001',
  null,
  'user cannot set email address as display name'
);

-- Certificates are immutable and approved-owner scoped.
set role postgres;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
set role authenticated;
select throws_ok(
  'update public.certificates set certifier = ''changed'' where id = ''40000000-0000-4000-8000-000000000001''',
  '42501',
  null,
  'certificate uploader cannot update certificate'
);

select throws_ok(
  'delete from public.certificates where id = ''40000000-0000-4000-8000-000000000001''',
  '42501',
  null,
  'certificate uploader cannot delete certificate'
);

-- Photos can only be attached to the user's own review or post.
set role postgres;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);
set role authenticated;
select throws_ok(
  'insert into public.photos (spot_id, review_id, uploader_id, storage_path) values (''10000000-0000-4000-8000-000000000001'', ''50000000-0000-4000-8000-000000000002'', ''11111111-1111-4111-8111-111111111111'', ''photos/wrong.jpg'')',
  '42501',
  null,
  'user cannot attach photo to another user''s review'
);

select lives_ok(
  'insert into public.photos (spot_id, review_id, uploader_id, storage_path) values (''10000000-0000-4000-8000-000000000001'', ''50000000-0000-4000-8000-000000000001'', ''11111111-1111-4111-8111-111111111111'', ''photos/own.jpg'')',
  'user can attach photo to own review'
);

-- service_role has explicit public access.
set role postgres;
set role service_role;
select lives_ok(
  'insert into public.spots (id, name, listing_status) values (''10000000-0000-4000-8000-000000000099'', ''Service role spot'', ''suggested'')',
  'service_role can insert into public tables'
);

select * from finish();
rollback;
