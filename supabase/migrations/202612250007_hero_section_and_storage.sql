-- Home Page Hero Section table, RLS policies, and hero-images storage bucket

create table if not exists public.hero_section (
  key text primary key default 'default' check (key = 'default'),
  heading text not null,
  description text not null,
  cta_text text not null default 'Explore Our Works',
  image_path text,
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.hero_section enable row level security;

drop trigger if exists hero_section_set_updated_at on public.hero_section;
create trigger hero_section_set_updated_at
  before update on public.hero_section
  for each row
  execute function public.set_updated_at();

insert into public.hero_section (key, heading, description, cta_text, image_path, is_published)
values (
  'default',
  'Thoughtful Decor for Unforgettable Moments',
  'Curated balloon styling, floral accents, and bespoke celebration setups crafted to transform your space.',
  'Explore Our Works',
  null,
  true
)
on conflict (key) do nothing;

grant select on public.hero_section to anon, authenticated;
grant insert, update on public.hero_section to authenticated;

drop policy if exists "Public can read published hero section" on public.hero_section;
create policy "Public can read published hero section"
  on public.hero_section
  for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Admins can read all hero section" on public.hero_section;
create policy "Admins can read all hero section"
  on public.hero_section
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert hero section" on public.hero_section;
create policy "Admins can insert hero section"
  on public.hero_section
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update hero section" on public.hero_section;
create policy "Admins can update hero section"
  on public.hero_section
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Storage bucket: hero-images
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'hero-images',
  'hero-images',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read published hero-images" on storage.objects;
create policy "Public can read published hero-images"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'hero-images'
    and exists (
      select 1
      from public.hero_section h
      where h.image_path = name
        and h.is_published = true
    )
  );

drop policy if exists "Admins can read all hero-images" on storage.objects;
create policy "Admins can read all hero-images"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'hero-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can upload hero-images" on storage.objects;
create policy "Admins can upload hero-images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'hero-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can update hero-images" on storage.objects;
create policy "Admins can update hero-images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'hero-images'
    and (select public.is_admin())
  )
  with check (
    bucket_id = 'hero-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can delete hero-images" on storage.objects;
create policy "Admins can delete hero-images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'hero-images'
    and (select public.is_admin())
  );
