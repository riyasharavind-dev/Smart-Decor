-- Grant SQL table privileges so PostgREST + RLS policies can evaluate access

grant select on public.categories, public.projects, public.project_images to anon, authenticated;
grant insert, update, delete on public.categories, public.projects, public.project_images to authenticated;
