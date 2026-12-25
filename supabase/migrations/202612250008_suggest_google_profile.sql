alter table public.spots
  add column if not exists province text,
  add column if not exists postal_code text,
  add column if not exists phone text,
  add column if not exists website text,
  add column if not exists restaurant_type text,
  add column if not exists cuisine_type text,
  add column if not exists price_range text,
  add column if not exists image_url text,
  add column if not exists google_place_id text,
  add column if not exists google_rating numeric,
  add column if not exists google_review_count integer,
  add column if not exists google_reviews jsonb not null default '[]'::jsonb,
  add column if not exists opening_hours jsonb not null default '{}'::jsonb,
  add column if not exists is_active boolean not null default true;

alter table public.spots
  drop constraint if exists spots_suggested_by_fkey,
  add constraint spots_suggested_by_fkey
    foreign key (suggested_by) references auth.users(id) on delete set null;

alter table public.spots
  drop constraint if exists spots_claimed_by_fkey,
  add constraint spots_claimed_by_fkey
    foreign key (claimed_by) references auth.users(id) on delete set null;

grant insert (google_place_id, google_rating, google_review_count, google_reviews,
  image_url, opening_hours, phone, province, postal_code, price_range,
  restaurant_type, cuisine_type)
  on public.spots to authenticated;

insert into storage.buckets (id, name, public)
values
  ('restaurant-covers', 'restaurant-covers', true),
  ('suggestion-photos', 'suggestion-photos', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "restaurant cover public read" on storage.objects;
create policy "restaurant cover public read" on storage.objects for select
  using (bucket_id = 'restaurant-covers');

drop policy if exists "authenticated suggestion photos insert" on storage.objects;
create policy "authenticated suggestion photos insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'suggestion-photos'
    and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "own suggestion photos read" on storage.objects;
create policy "own suggestion photos read" on storage.objects for select to authenticated
  using (bucket_id = 'suggestion-photos'
    and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "own suggestion photos update" on storage.objects;
create policy "own suggestion photos update" on storage.objects for update to authenticated
  using (bucket_id = 'suggestion-photos'
    and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'suggestion-photos'
    and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "own suggestion photos delete" on storage.objects;
create policy "own suggestion photos delete" on storage.objects for delete to authenticated
  using (bucket_id = 'suggestion-photos'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

notify pgrst, 'reload schema';
