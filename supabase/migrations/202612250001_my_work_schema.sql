-- Initial My Work schema: admin_users, categories, projects, project_images + RLS

create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

insert into public.admin_users (email)
values ('admin@smartdecor.com')
on conflict (email) do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where lower(email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  );
$$;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

insert into public.categories (name, slug)
values
  ('New Baby', 'new-baby'),
  ('Birthday', 'birthday'),
  ('Wedding', 'wedding'),
  ('Anniversary', 'anniversary'),
  ('Festive', 'festive'),
  ('Custom Decor', 'custom-decor')
on conflict (slug) do nothing;

create table if not exists public.projects (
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

create index if not exists projects_category_id_idx
  on public.projects (category_id);

create index if not exists projects_status_created_at_idx
  on public.projects (status, created_at desc);

alter table public.projects enable row level security;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row
  execute function public.set_updated_at();

create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  storage_path text not null,
  is_cover boolean not null default false,
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now()
);

create index if not exists project_images_project_id_order_idx
  on public.project_images (project_id, display_order);

create unique index if not exists project_images_one_cover_per_project_idx
  on public.project_images (project_id)
  where (is_cover = true);

alter table public.project_images enable row level security;

-- RLS: categories
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert categories" on public.categories;
create policy "Admins can insert categories"
  on public.categories
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update categories" on public.categories;
create policy "Admins can update categories"
  on public.categories
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete categories" on public.categories;
create policy "Admins can delete categories"
  on public.categories
  for delete
  to authenticated
  using ((select public.is_admin()));

-- RLS: projects
drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects
  for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admins can read all projects" on public.projects;
create policy "Admins can read all projects"
  on public.projects
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert projects" on public.projects;
create policy "Admins can insert projects"
  on public.projects
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update projects" on public.projects;
create policy "Admins can update projects"
  on public.projects
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete projects" on public.projects;
create policy "Admins can delete projects"
  on public.projects
  for delete
  to authenticated
  using ((select public.is_admin()));

-- RLS: project_images
drop policy if exists "Public can read published project images" on public.project_images;
create policy "Public can read published project images"
  on public.project_images
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.projects p
      where p.id = project_images.project_id
        and p.status = 'published'
    )
  );

drop policy if exists "Admins can read all project images" on public.project_images;
create policy "Admins can read all project images"
  on public.project_images
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert project images" on public.project_images;
create policy "Admins can insert project images"
  on public.project_images
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update project images" on public.project_images;
create policy "Admins can update project images"
  on public.project_images
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete project images" on public.project_images;
create policy "Admins can delete project images"
  on public.project_images
  for delete
  to authenticated
  using ((select public.is_admin()));
