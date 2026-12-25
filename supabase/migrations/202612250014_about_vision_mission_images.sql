-- Add single-image columns for Our Vision and Our Mission on /about

alter table public.about_settings
  add column if not exists vision_image_path text,
  add column if not exists mission_image_path text;

drop policy if exists "Public can read published about-images" on storage.objects;
create policy "Public can read published about-images"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'about-images'
    and exists (
      select 1
      from public.about_settings a
      where a.is_published = true
        and (
          a.hero_image_path = name
          or a.story_image_path = name
          or a.vision_image_path = name
          or a.mission_image_path = name
          or a.home_image_path = name
          or name = any(a.home_image_paths)
        )
    )
  );
