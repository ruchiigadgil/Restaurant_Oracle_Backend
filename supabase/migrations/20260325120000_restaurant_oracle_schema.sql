-- Restaurant Oracle: Zomato scrape storage
-- Note: this project already has public.profiles (user_id PK). We only add restaurant tables.

create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  name text,
  zomato_url text not null,
  opening_hours text,
  address text,
  street text,
  locality text,
  region text,
  postal_code text,
  country text,
  latitude double precision,
  longitude double precision,
  phone text,
  price_range text,
  payment_accepted text,
  image_url text,
  cuisine text,
  rating double precision,
  rating_count integer,
  user_location text,
  requested_max_reviews integer,
  scrape_errors jsonb not null default '{}'::jsonb,
  scraped_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists restaurants_zomato_url_idx on public.restaurants (zomato_url);
create index if not exists restaurants_user_id_idx on public.restaurants (user_id);
create index if not exists restaurants_created_at_idx on public.restaurants (created_at desc);

comment on table public.restaurants is 'Scraped restaurant listing + metadata from Zomato.';

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  author text,
  review_url text,
  body text,
  rating double precision,
  position integer not null default 0
);

create index if not exists reviews_restaurant_id_idx on public.reviews (restaurant_id);

comment on table public.reviews is 'Zomato reviews linked to a restaurant scrape.';
comment on column public.reviews.body is 'Review text (description from scraper).';

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  name text,
  description text,
  category text,
  price text,
  tags text,
  position integer not null default 0
);

create index if not exists menu_items_restaurant_id_idx on public.menu_items (restaurant_id);

comment on table public.menu_items is 'Menu rows from Zomato order/menu scrape.';

alter table public.restaurants enable row level security;
alter table public.reviews enable row level security;
alter table public.menu_items enable row level security;

-- Public read; authenticated writes (service role bypasses RLS for server-side inserts)
create policy restaurants_select on public.restaurants
  for select using (true);
create policy restaurants_insert on public.restaurants
  for insert with check (auth.uid() is not null);
create policy restaurants_update on public.restaurants
  for update using (auth.uid() is not null);
create policy restaurants_delete on public.restaurants
  for delete using (auth.uid() is not null);

create policy reviews_select on public.reviews
  for select using (true);
create policy reviews_insert on public.reviews
  for insert with check (auth.uid() is not null);
create policy reviews_update on public.reviews
  for update using (auth.uid() is not null);
create policy reviews_delete on public.reviews
  for delete using (auth.uid() is not null);

create policy menu_items_select on public.menu_items
  for select using (true);
create policy menu_items_insert on public.menu_items
  for insert with check (auth.uid() is not null);
create policy menu_items_update on public.menu_items
  for update using (auth.uid() is not null);
create policy menu_items_delete on public.menu_items
  for delete using (auth.uid() is not null);
