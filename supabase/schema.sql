-- TypeFlow PostgreSQL Schema for Supabase
-- Run this in your Supabase SQL Editor to enable synced cloud history & auth.
-- All tables enforce Row Level Security (RLS) so users can only access their own records.

-- 1. Profiles (optional metadata + XP summary)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  total_xp integer not null default 0,
  level integer not null default 1,
  daily_goal_wpm integer default 70,
  daily_goal_minutes integer default 10,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users manage own profile"
  on public.profiles
  for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. Typing Test Results (aggregated metrics only; no raw keystroke logs stored permanently)
create table if not exists public.test_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  mode_type text not null check (mode_type in ('time', 'words')),
  duration_sec integer not null,
  word_count integer not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard', 'expert')),
  category text not null,
  label text,
  wpm numeric(6,2) not null,
  raw_wpm numeric(6,2) not null,
  cpm integer not null,
  accuracy numeric(5,2) not null,
  consistency numeric(5,2) not null,
  error_count integer not null,
  uncorrected_errors integer not null default 0,
  correct_chars integer not null,
  incorrect_chars integer not null,
  total_typed_chars integer not null,
  duration_elapsed_sec numeric(7,2) not null,
  xp_earned integer not null default 0,
  timeline jsonb not null default '[]'::jsonb,
  patterns jsonb not null default '{}'::jsonb
);

create index if not exists idx_test_results_user_created
  on public.test_results (user_id, created_at desc);

alter table public.test_results enable row level security;

create policy "Users read own test results"
  on public.test_results for select
  using (auth.uid() = user_id);

create policy "Users insert own test results"
  on public.test_results for insert
  with check (auth.uid() = user_id);

create policy "Users delete own test results"
  on public.test_results for delete
  using (auth.uid() = user_id);

-- 3. Per-Key Aggregate Statistics (for cross-device Keyboard Heatmap)
create table if not exists public.key_statistics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  key_char text not null,
  attempts integer not null default 0,
  correct integer not null default 0,
  errors integer not null default 0,
  total_interval_ms bigint not null default 0,
  interval_samples integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (user_id, key_char)
);

alter table public.key_statistics enable row level security;

create policy "Users manage own key statistics"
  on public.key_statistics for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. AI Coaching Reports
create table if not exists public.ai_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  test_result_id uuid references public.test_results (id) on delete set null,
  source text not null check (source in ('openai', 'deterministic-fallback')),
  model_used text,
  report jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.ai_reports enable row level security;

create policy "Users manage own ai reports"
  on public.ai_reports for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Practice Sessions
create table if not exists public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  drill_id text not null,
  drill_title text not null,
  focus_tag text not null,
  wpm numeric(6,2) not null,
  accuracy numeric(5,2) not null,
  duration_sec numeric(7,2) not null,
  created_at timestamptz not null default now()
);

alter table public.practice_sessions enable row level security;

create policy "Users manage own practice sessions"
  on public.practice_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. Unlocked Achievements
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  achievement_id text not null,
  unlocked_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);

alter table public.achievements enable row level security;

create policy "Users manage own achievements"
  on public.achievements for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
