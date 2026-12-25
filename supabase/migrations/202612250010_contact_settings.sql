-- Single-row contact_settings table + RLS policies

create table if not exists public.contact_settings (
  key text primary key default 'default' check (key = 'default'),
  heading text not null default 'Get in Touch',
  description text not null default '',
  phone text,
  whatsapp text,
  email text,
  address text,
  google_maps_url text,
  instagram_url text,
  facebook_url text,
  youtube_url text,
  working_hours text,
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.contact_settings enable row level security;

drop trigger if exists contact_settings_set_updated_at on public.contact_settings;
create trigger contact_settings_set_updated_at
  before update on public.contact_settings
  for each row
  execute function public.set_updated_at();

insert into public.contact_settings (key, heading, description, is_published)
values ('default', 'Get in Touch', '', true)
on conflict (key) do nothing;

grant select on public.contact_settings to anon, authenticated;
grant insert, update on public.contact_settings to authenticated;

drop policy if exists "Public can read published contact settings" on public.contact_settings;
create policy "Public can read published contact settings"
  on public.contact_settings
  for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Admins can read all contact settings" on public.contact_settings;
create policy "Admins can read all contact settings"
  on public.contact_settings
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert contact settings" on public.contact_settings;
create policy "Admins can insert contact settings"
  on public.contact_settings
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update contact settings" on public.contact_settings;
create policy "Admins can update contact settings"
  on public.contact_settings
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
