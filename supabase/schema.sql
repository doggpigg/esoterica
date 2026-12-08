-- XUANZHI user system: run once in Supabase SQL Editor.
-- Every row is protected by auth.uid() Row Level Security.
create table if not exists public.records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  local_id text not null,
  title text not null,
  detail text not null default '',
  record_date text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, local_id)
);
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null default '有缘人',
  bazi_profile jsonb,
  updated_at timestamptz not null default now()
);
alter table public.records enable row level security;
alter table public.user_profiles enable row level security;
create policy "records own rows select" on public.records for select to authenticated using (auth.uid() = user_id);
create policy "records own rows insert" on public.records for insert to authenticated with check (auth.uid() = user_id);
create policy "records own rows update" on public.records for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "records own rows delete" on public.records for delete to authenticated using (auth.uid() = user_id);
create policy "profile own row select" on public.user_profiles for select to authenticated using (auth.uid() = id);
create policy "profile own row insert" on public.user_profiles for insert to authenticated with check (auth.uid() = id);
create policy "profile own row update" on public.user_profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "profile own row delete" on public.user_profiles for delete to authenticated using (auth.uid() = id);
grant select, insert, update, delete on public.records to authenticated;
grant select, insert, update, delete on public.user_profiles to authenticated;
