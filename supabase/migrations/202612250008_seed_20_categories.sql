-- Seed the 20 Smart Decor categories without modifying existing rows

insert into public.categories (name, slug)
select v.name, v.slug
from (
  values
    ('Wedding', 'wedding'),
    ('Reception', 'reception'),
    ('Engagement', 'engagement'),
    ('Birthday', 'birthday'),
    ('Housewarming', 'housewarming'),
    ('Baby Shower', 'baby-shower'),
    ('Naming Ceremony', 'naming-ceremony'),
    ('Anniversary', 'anniversary'),
    ('Haldi', 'haldi'),
    ('Mehendi', 'mehendi'),
    ('Sangeet', 'sangeet'),
    ('Bridal Shower', 'bridal-shower'),
    ('First Birthday', 'first-birthday'),
    ('Corporate Events', 'corporate-events'),
    ('Stage', 'stage'),
    ('Floral', 'floral'),
    ('Entrance', 'entrance'),
    ('Theme Party', 'theme-party'),
    ('Festive', 'festive'),
    ('Farewell', 'farewell')
) as v(name, slug)
where not exists (
  select 1
  from public.categories c
  where lower(c.name) = lower(v.name)
     or c.slug = v.slug
);
