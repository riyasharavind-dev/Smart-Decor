-- Refine categories RLS: admins read all, public reads only categories of published works
-- Also enforce case-insensitive unique category names

create unique index if not exists categories_name_lower_idx
  on public.categories (lower(name));

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories of published works"
  on public.categories
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.works w
      where w.category_id = categories.id
        and w.status = 'published'
    )
  );

drop policy if exists "Admins can read all categories" on public.categories;
create policy "Admins can read all categories"
  on public.categories
  for select
  to authenticated
  using ((select public.is_admin()));
