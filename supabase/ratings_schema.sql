-- Run this in your Supabase SQL Editor

create table if not exists public.user_ratings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  tmdb_id integer not null,
  media_type text not null check (media_type in ('movie', 'tv')),
  rating integer not null check (rating >= 1 and rating <= 5),
  updated_at timestamptz default now() not null,
  unique (user_id, tmdb_id, media_type)
);

alter table public.user_ratings enable row level security;

create policy "Users can view their own ratings"
  on public.user_ratings for select
  using (auth.uid() = user_id);

create policy "Users can insert their own ratings"
  on public.user_ratings for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own ratings"
  on public.user_ratings for update
  using (auth.uid() = user_id);

create policy "Users can delete their own ratings"
  on public.user_ratings for delete
  using (auth.uid() = user_id);
