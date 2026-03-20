-- Mindflow schema + RLS policies
-- Run in Supabase SQL editor.

create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  total_xp integer not null default 0,
  cs_rank text not null default 'BRONZE I',
  current_weight numeric,
  target_weight numeric,
  mission_objective text,
  diet_preference text,
  daily_budget numeric not null default 500,
  target_calories integer not null default 2000,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users
  add column if not exists username text,
  add column if not exists total_xp integer not null default 0,
  add column if not exists cs_rank text not null default 'BRONZE I',
  add column if not exists current_weight numeric,
  add column if not exists target_weight numeric,
  add column if not exists mission_objective text,
  add column if not exists diet_preference text,
  add column if not exists daily_budget numeric not null default 500,
  add column if not exists target_calories integer not null default 2000,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  exercise_name text not null,
  muscle_group text not null,
  sets integer not null check (sets > 0),
  reps integer not null check (reps > 0),
  weight numeric not null default 0,
  xp_awarded integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.diet_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  meal_name text not null,
  calories integer not null check (calories >= 0),
  protein numeric not null default 0,
  carbs numeric not null default 0,
  fat numeric not null default 0,
  cost numeric not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.ghost_operatives (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  total_xp integer not null default 0,
  cs_rank text not null default 'BRONZE I'
);

create index if not exists idx_workouts_user_created_at on public.workouts(user_id, created_at desc);
create index if not exists idx_diet_logs_user_created_at on public.diet_logs(user_id, created_at desc);

alter table public.users enable row level security;
alter table public.workouts enable row level security;
alter table public.diet_logs enable row level security;

-- Users can only view/update their own profile.
drop policy if exists "users_select_own" on public.users;
create policy "users_select_own" on public.users
for select using (auth.uid() = id);

drop policy if exists "users_update_own" on public.users;
create policy "users_update_own" on public.users
for update using (auth.uid() = id);

drop policy if exists "users_insert_own" on public.users;
create policy "users_insert_own" on public.users
for insert with check (auth.uid() = id);

-- Workout logs: owner only.
drop policy if exists "workouts_select_own" on public.workouts;
create policy "workouts_select_own" on public.workouts
for select using (auth.uid() = user_id);

drop policy if exists "workouts_insert_own" on public.workouts;
create policy "workouts_insert_own" on public.workouts
for insert with check (auth.uid() = user_id);

drop policy if exists "workouts_update_own" on public.workouts;
create policy "workouts_update_own" on public.workouts
for update using (auth.uid() = user_id);

-- Diet logs: owner only.
drop policy if exists "diet_logs_select_own" on public.diet_logs;
create policy "diet_logs_select_own" on public.diet_logs
for select using (auth.uid() = user_id);

drop policy if exists "diet_logs_insert_own" on public.diet_logs;
create policy "diet_logs_insert_own" on public.diet_logs
for insert with check (auth.uid() = user_id);

drop policy if exists "diet_logs_update_own" on public.diet_logs;
create policy "diet_logs_update_own" on public.diet_logs
for update using (auth.uid() = user_id);

-- Public leaderboard can read users + ghost operatives.
drop policy if exists "users_public_read" on public.users;
create policy "users_public_read" on public.users
for select using (true);

alter table public.ghost_operatives enable row level security;
drop policy if exists "ghost_read_all" on public.ghost_operatives;
create policy "ghost_read_all" on public.ghost_operatives
for select using (true);
