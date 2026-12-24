alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.spots enable row level security;
alter table public.certificates enable row level security;
alter table public.claims enable row level security;
alter table public.reviews enable row level security;
alter table public.photos enable row level security;
alter table public.likes enable row level security;
alter table public.want_to_go enable row level security;
alter table public.visits enable row level security;
alter table public.follows enable row level security;
alter table public.posts enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;

create policy "profiles public read" on public.profiles for select using (true);
create policy "profiles own update" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

create policy "roles own or admin read" on public.user_roles for select
  using (user_id = auth.uid() or public.is_admin());

create policy "spots public read" on public.spots for select using (true);
create policy "spots authenticated suggest" on public.spots for insert to authenticated
  with check (auth.uid() is not null and suggested_by = auth.uid() and listing_status = 'suggested');
create policy "spots suggested owner update" on public.spots for update to authenticated
  using (suggested_by = auth.uid() and listing_status = 'suggested')
  with check (suggested_by = auth.uid() and listing_status = 'suggested');
create policy "spots admin update" on public.spots for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "certificates uploader read" on public.certificates for select
  using (uploader_id = auth.uid() or public.is_admin());
create policy "certificates uploader insert" on public.certificates for insert to authenticated
  with check (uploader_id = auth.uid());
create policy "certificates uploader update" on public.certificates for update to authenticated
  using (uploader_id = auth.uid()) with check (uploader_id = auth.uid());

create policy "claims own or admin read" on public.claims for select
  using (claimant_id = auth.uid() or public.is_admin());
create policy "claims own insert" on public.claims for insert to authenticated
  with check (claimant_id = auth.uid() and status = 'pending');
create policy "claims own pending update" on public.claims for update to authenticated
  using (claimant_id = auth.uid() and status = 'pending')
  with check (claimant_id = auth.uid() and status = 'pending');

create policy "reviews public read" on public.reviews for select using (true);
create policy "reviews own insert" on public.reviews for insert to authenticated
  with check (user_id = auth.uid());
create policy "reviews own update" on public.reviews for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "reviews own delete" on public.reviews for delete to authenticated using (user_id = auth.uid());

create policy "photos public read" on public.photos for select using (true);
create policy "photos own insert" on public.photos for insert to authenticated
  with check (uploader_id = auth.uid());
create policy "photos own update" on public.photos for update to authenticated
  using (uploader_id = auth.uid()) with check (uploader_id = auth.uid());
create policy "photos own delete" on public.photos for delete to authenticated using (uploader_id = auth.uid());

create policy "likes public read" on public.likes for select using (true);
create policy "likes own insert" on public.likes for insert to authenticated
  with check (user_id = auth.uid());
create policy "likes own delete" on public.likes for delete to authenticated using (user_id = auth.uid());

create policy "want to go own read" on public.want_to_go for select
  using (user_id = auth.uid());
create policy "want to go own insert" on public.want_to_go for insert to authenticated
  with check (user_id = auth.uid());
create policy "want to go own delete" on public.want_to_go for delete to authenticated
  using (user_id = auth.uid());

create policy "visits own read" on public.visits for select using (user_id = auth.uid());
create policy "visits own insert" on public.visits for insert to authenticated
  with check (user_id = auth.uid());
create policy "visits own update" on public.visits for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "visits own delete" on public.visits for delete to authenticated using (user_id = auth.uid());

create policy "follows public read" on public.follows for select using (true);
create policy "follows own insert" on public.follows for insert to authenticated
  with check (follower_id = auth.uid());
create policy "follows own delete" on public.follows for delete to authenticated
  using (follower_id = auth.uid());

create policy "posts public read" on public.posts for select using (true);
create policy "posts own insert" on public.posts for insert to authenticated
  with check (user_id = auth.uid());
create policy "posts own update" on public.posts for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "posts own delete" on public.posts for delete to authenticated using (user_id = auth.uid());

create policy "reports own read" on public.reports for select
  using (reporter_id = auth.uid() or public.is_admin());
create policy "reports own insert" on public.reports for insert to authenticated
  with check (reporter_id = auth.uid());

create policy "blocks own read" on public.blocks for select using (blocker_id = auth.uid());
create policy "blocks own insert" on public.blocks for insert to authenticated
  with check (blocker_id = auth.uid());
create policy "blocks own delete" on public.blocks for delete to authenticated
  using (blocker_id = auth.uid());

insert into storage.buckets (id, name, public)
values ('certificates', 'certificates', false)
on conflict (id) do update set public = false;

create policy "certificate documents uploader or admin read" on storage.objects
  for select using (
    bucket_id = 'certificates'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

create policy "certificate documents uploader insert" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'certificates'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "certificate documents uploader delete" on storage.objects
  for delete using (
    bucket_id = 'certificates'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );
