-- Storage bucket and RLS policies for project-images

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-images',
  'project-images',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read published project-images" on storage.objects;
create policy "Public can read published project-images"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'project-images'
    and exists (
      select 1
      from public.project_images pi
      join public.projects p on p.id = pi.project_id
      where pi.storage_path = name
        and p.status = 'published'
    )
  );

drop policy if exists "Admins can read all project-images" on storage.objects;
create policy "Admins can read all project-images"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'project-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can upload project-images" on storage.objects;
create policy "Admins can upload project-images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'project-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can update project-images" on storage.objects;
create policy "Admins can update project-images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'project-images'
    and (select public.is_admin())
  )
  with check (
    bucket_id = 'project-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can delete project-images" on storage.objects;
create policy "Admins can delete project-images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'project-images'
    and (select public.is_admin())
  );
