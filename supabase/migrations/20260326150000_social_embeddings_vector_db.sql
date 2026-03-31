-- Vector database for social unified data (RAG support)
-- Requires pgvector extension on Supabase Postgres

create extension if not exists vector;

create table if not exists public.social_unified_embeddings (
  id uuid primary key default gen_random_uuid(),
  restaurant_name text not null,
  instagram_id text,
  source text not null, -- 'insta', 'twitter', 'reddit', 'discord', 'news', 'zomato', 'swiggy', 'google'
  user_handle text,
  review_snippet text not null,
  category text, -- 'food quality', 'service', 'ambiance', 'price', 'delivery', 'other'
  sentiment text, -- 'compliment', 'complaint', 'neutral', 'positive', 'negative'
  rating text,
  source_date timestamptz,
  embedding vector(384), -- Using 384-dim embeddings (all-MiniLM-L6-v2 or similar)
  embedding_model text not null default 'all-MiniLM-L6-v2', -- Track which model generated this
  source_payload jsonb,
  indexed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Vector search index (IVFFlat for fast similarity search)
create index if not exists social_embeddings_vector_idx on public.social_unified_embeddings 
  using ivfflat (embedding vector_cosine_ops) 
  with (lists = 100);

-- BTree indexes for filtering
create index if not exists social_embeddings_restaurant_idx on public.social_unified_embeddings (restaurant_name);
create index if not exists social_embeddings_source_idx on public.social_unified_embeddings (source);
create index if not exists social_embeddings_sentiment_idx on public.social_unified_embeddings (sentiment);
create index if not exists social_embeddings_category_idx on public.social_unified_embeddings (category);
create index if not exists social_embeddings_instagram_idx on public.social_unified_embeddings (instagram_id);
create index if not exists social_embeddings_indexed_at_idx on public.social_unified_embeddings (indexed_at desc);

comment on table public.social_unified_embeddings is 'Vectorized social media data for RAG-based retrieval and semantic search.';
comment on column public.social_unified_embeddings.embedding is '384-dimensional embedding vector; used for cosine similarity search.';
comment on column public.social_unified_embeddings.embedding_model is 'Embedding model identifier for reproducibility (e.g., all-MiniLM-L6-v2, text-embedding-3-small).';

alter table public.social_unified_embeddings enable row level security;

-- Public read; service role inserts during vectorization
create policy social_embeddings_select on public.social_unified_embeddings
  for select using (true);
create policy social_embeddings_insert on public.social_unified_embeddings
  for insert with check (true);

-- Function for similarity search (returns top K most similar rows)
create or replace function public.search_social_embeddings(
  query_embedding vector,
  restaurant_filter text default null,
  limit_count int default 10,
  similarity_threshold float8 default 0.5
)
returns table (
  id uuid,
  restaurant_name text,
  source text,
  review_snippet text,
  sentiment text,
  category text,
  similarity float8
) as $$
begin
  return query
  select
    sse.id,
    sse.restaurant_name,
    sse.source,
    sse.review_snippet,
    sse.sentiment,
    sse.category,
    (1 - (sse.embedding <=> query_embedding))::float8 as similarity
  from public.social_unified_embeddings sse
  where
    (restaurant_filter is null or sse.restaurant_name = restaurant_filter)
    and (1 - (sse.embedding <=> query_embedding)) >= similarity_threshold
  order by sse.embedding <=> query_embedding
  limit limit_count;
end;
$$ language plpgsql stable;

comment on function public.search_social_embeddings is 'Performs cosine similarity search on vectorized social data. Returns results ordered by similarity.';
