-- Add homepage-specific About section fields to existing about_settings table

alter table public.about_settings
  add column if not exists home_label text not null default 'A LITTLE ABOUT US',
  add column if not exists home_heading text not null default 'Making Every Celebration Beautiful.',
  add column if not exists home_description text not null default 'We turn your special moments into beautiful memories with thoughtful designs and creative decorations.',
  add column if not exists home_image_path text;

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
          or a.home_image_path = name
        )
    )
  );
