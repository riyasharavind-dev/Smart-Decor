-- Allow public visitors to read all categories so every category displays in the homepage Categories section

drop policy if exists "Public can read categories of published works" on public.categories;
create policy "Public can read all categories"
  on public.categories
  for select
  to anon, authenticated
  using (true);
