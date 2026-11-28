-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

create table if not exists public.jobs (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Row Level Security: each signed-in user can only read and change their own jobs.
alter table public.jobs enable row level security;

drop policy if exists "Users manage their own jobs" on public.jobs;
create policy "Users manage their own jobs"
  on public.jobs
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
