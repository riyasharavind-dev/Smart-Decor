-- Replace obsolete projects / project_images schema with works / work_images

drop policy if exists "Public can read published project-images" on storage.objects;
drop policy if exists "Admins can read all project-images" on storage.objects;
drop policy if exists "Admins can upload project-images" on storage.objects;
drop policy if exists "Admins can update project-images" on storage.objects;
drop policy if exists "Admins can delete project-images" on storage.objects;

drop trigger if exists projects_set_updated_at on public.projects;
drop table if exists public.project_images;
drop table if exists public.projects;

create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null,
  category_id uuid references public.categories (id) on delete set null,
  price numeric(10, 2) not null check (price >= 0),
  status text not null default 'draft' check (status in ('draft', 'published')),
  is_featured boolean not null default false,
  focal_point text not null default '50% 50%',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists works_category_id_idx
  on public.works (category_id);

create index if not exists works_status_created_at_idx
  on public.works (status, created_at desc);

alter table public.works enable row level security;

drop trigger if exists works_set_updated_at on public.works;
create trigger works_set_updated_at
  before update on public.works
  for each row
  execute function public.set_updated_at();

create table if not exists public.work_images (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works (id) on delete cascade,
  storage_path text not null,
  is_cover boolean not null default false,
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now()
);

create index if not exists work_images_work_id_order_idx
  on public.work_images (work_id, display_order);

create unique index if not exists work_images_one_cover_per_work_idx
  on public.work_images (work_id)
  where (is_cover = true);

alter table public.work_images enable row level security;

grant select on public.works, public.work_images to anon, authenticated;
grant insert, update, delete on public.works, public.work_images to authenticated;

-- RLS: works
drop policy if exists "Public can read published works" on public.works;
create policy "Public can read published works"
  on public.works
  for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admins can read all works" on public.works;
create policy "Admins can read all works"
  on public.works
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert works" on public.works;
create policy "Admins can insert works"
  on public.works
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update works" on public.works;
create policy "Admins can update works"
  on public.works
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete works" on public.works;
create policy "Admins can delete works"
  on public.works
  for delete
  to authenticated
  using ((select public.is_admin()));

-- RLS: work_images
drop policy if exists "Public can read published work images" on public.work_images;
create policy "Public can read published work images"
  on public.work_images
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.works w
      where w.id = work_images.work_id
        and w.status = 'published'
    )
  );

drop policy if exists "Admins can read all work images" on public.work_images;
create policy "Admins can read all work images"
  on public.work_images
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert work images" on public.work_images;
create policy "Admins can insert work images"
  on public.work_images
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update work images" on public.work_images;
create policy "Admins can update work images"
  on public.work_images
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete work images" on public.work_images;
create policy "Admins can delete work images"
  on public.work_images
  for delete
  to authenticated
  using ((select public.is_admin()));
