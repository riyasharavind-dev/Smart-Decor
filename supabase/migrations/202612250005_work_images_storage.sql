-- Storage bucket and RLS policies for work-images

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'work-images',
  'work-images',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read published work-images" on storage.objects;
create policy "Public can read published work-images"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'work-images'
    and exists (
      select 1
      from public.work_images wi
      join public.works w on w.id = wi.work_id
      where wi.storage_path = name
        and w.status = 'published'
    )
  );

drop policy if exists "Admins can read all work-images" on storage.objects;
create policy "Admins can read all work-images"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'work-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can upload work-images" on storage.objects;
create policy "Admins can upload work-images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'work-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can update work-images" on storage.objects;
create policy "Admins can update work-images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'work-images'
    and (select public.is_admin())
  )
  with check (
    bucket_id = 'work-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can delete work-images" on storage.objects;
create policy "Admins can delete work-images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'work-images'
    and (select public.is_admin())
  );
