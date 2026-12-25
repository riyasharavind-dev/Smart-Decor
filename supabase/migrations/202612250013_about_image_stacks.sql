-- Add image stack array columns to about_settings and backfill existing single images

alter table public.about_settings
  add column if not exists home_image_paths text[] not null default '{}',
  add column if not exists hero_image_paths text[] not null default '{}',
  add column if not exists story_image_paths text[] not null default '{}';

update public.about_settings
set
  home_image_paths = case
    when cardinality(home_image_paths) = 0 and home_image_path is not null
      then array[home_image_path]
    else home_image_paths
  end,
  hero_image_paths = case
    when cardinality(hero_image_paths) = 0 and hero_image_path is not null
      then array[hero_image_path]
    else hero_image_paths
  end,
  story_image_paths = case
    when cardinality(story_image_paths) = 0 and story_image_path is not null
      then array[story_image_path]
    else story_image_paths
  end
where key = 'default';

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
          or name = any(a.home_image_paths)
          or name = any(a.hero_image_paths)
          or name = any(a.story_image_paths)
        )
    )
  );
