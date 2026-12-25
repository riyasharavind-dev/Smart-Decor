-- About Us settings table, initial seed content, RLS policies, and about-images storage bucket

create table if not exists public.about_settings (
  key text primary key default 'default' check (key = 'default'),
  hero_heading text not null,
  hero_description text not null,
  hero_image_path text,
  story_title text not null,
  story_description text not null,
  story_image_path text,
  vision_title text not null,
  vision_description text not null,
  mission_title text not null,
  mission_description text not null,
  why_heading text not null default 'Why Choose Smart Decor',
  why_points jsonb not null default '[]'::jsonb,
  works_heading text not null,
  selected_work_ids uuid[] not null default '{}',
  cta_heading text not null,
  cta_description text not null,
  cta_button_text text not null default 'Contact Us',
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.about_settings enable row level security;

drop trigger if exists about_settings_set_updated_at on public.about_settings;
create trigger about_settings_set_updated_at
  before update on public.about_settings
  for each row
  execute function public.set_updated_at();

insert into public.about_settings (
  key,
  hero_heading,
  hero_description,
  story_title,
  story_description,
  vision_title,
  vision_description,
  mission_title,
  mission_description,
  why_heading,
  why_points,
  works_heading,
  selected_work_ids,
  cta_heading,
  cta_description,
  cta_button_text,
  is_published
)
values (
  'default',
  'Creating Beautiful Spaces. Making Moments Memorable.',
  'At Smart Decor, we believe every celebration deserves a beautiful setting. We bring creativity, thoughtful design and attention to detail together to make your special occasions unforgettable.',
  'Our Story',
  'Smart Decor was created with a passion for transforming ordinary spaces into beautiful celebration experiences. From intimate gatherings to grand celebrations, we aim to bring every customer''s vision to life through thoughtful decoration and creative designs.',
  'Our Vision',
  'To make every special occasion more beautiful through creative, memorable and thoughtfully designed decoration experiences.',
  'Our Mission',
  'To deliver beautiful and personalized decoration experiences by understanding our customers'' ideas, focusing on every detail and creating designs that make their celebrations special.',
  'Why Choose Smart Decor',
  '[
    {"title": "Creative Designs", "description": "Thoughtfully designed decorations for every occasion."},
    {"title": "Personalized Experience", "description": "Designs that reflect each customer''s vision."},
    {"title": "Attention to Detail", "description": "Care in every element of the decoration."},
    {"title": "Quality & Reliability", "description": "A commitment to delivering beautiful experiences."}
  ]'::jsonb,
  'A Glimpse of Our Creations',
  '{}',
  'Let''s Create Something Beautiful Together',
  'Have a celebration in mind? We''d love to bring your vision to life. Get in touch with us and let''s make your special moments unforgettable.',
  'Contact Us',
  true
)
on conflict (key) do nothing;

grant select on public.about_settings to anon, authenticated;
grant insert, update on public.about_settings to authenticated;

drop policy if exists "Public can read published about settings" on public.about_settings;
create policy "Public can read published about settings"
  on public.about_settings
  for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Admins can read all about settings" on public.about_settings;
create policy "Admins can read all about settings"
  on public.about_settings
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert about settings" on public.about_settings;
create policy "Admins can insert about settings"
  on public.about_settings
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update about settings" on public.about_settings;
create policy "Admins can update about settings"
  on public.about_settings
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Storage bucket: about-images
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'about-images',
  'about-images',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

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
        and (a.hero_image_path = name or a.story_image_path = name)
    )
  );

drop policy if exists "Admins can read all about-images" on storage.objects;
create policy "Admins can read all about-images"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'about-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can upload about-images" on storage.objects;
create policy "Admins can upload about-images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'about-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can update about-images" on storage.objects;
create policy "Admins can update about-images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'about-images'
    and (select public.is_admin())
  )
  with check (
    bucket_id = 'about-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can delete about-images" on storage.objects;
create policy "Admins can delete about-images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'about-images'
    and (select public.is_admin())
  );
