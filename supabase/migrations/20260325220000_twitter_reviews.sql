-- Twitter/X review segments from Groq + Scweet pipeline (see twitter-pipeline/)

create table if not exists public.twitter_reviews (
  id uuid primary key default gen_random_uuid(),
  restaurant_name text not null,
  search_location text,
  user_handle text,
  source text,
  review_snippet text,
  category text,
  sentiment text,
  rating text,
  full_tweet_content text,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists twitter_reviews_restaurant_name_idx on public.twitter_reviews (restaurant_name);
create index if not exists twitter_reviews_created_at_idx on public.twitter_reviews (created_at desc);

comment on table public.twitter_reviews is 'Restaurant-related tweet segments from X/Twitter (Scweet + Groq).';

alter table public.twitter_reviews enable row level security;

create policy twitter_reviews_select on public.twitter_reviews
  for select using (true);
create policy twitter_reviews_insert on public.twitter_reviews
  for insert with check (auth.uid() is not null);
create policy twitter_reviews_update on public.twitter_reviews
  for update using (auth.uid() is not null);
create policy twitter_reviews_delete on public.twitter_reviews
  for delete using (auth.uid() is not null);
