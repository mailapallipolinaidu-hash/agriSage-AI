-- AgriSage AI: Initial PostgreSQL Schema & Row Level Security
-- Apply via Supabase SQL Editor or `supabase db push`

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- 1. Profiles table (mirrors auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  preferred_region text not null default '',
  unit_system text not null default 'metric' check (unit_system in ('metric', 'imperial')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Farm Plots table
create table if not exists public.plots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  region text not null,
  area_value numeric(10, 2) not null check (area_value > 0),
  area_unit text not null default 'hectares' check (area_unit in ('hectares', 'acres')),
  soil_type text not null check (soil_type in ('alluvial', 'black_cotton', 'red_loam', 'laterite', 'sandy', 'clay', 'silty', 'peaty')),
  soil_ph numeric(3, 1) check (soil_ph is null or (soil_ph >= 3.0 and soil_ph <= 10.0)),
  nitrogen_kg_ha numeric(6, 2) check (nitrogen_kg_ha is null or (nitrogen_kg_ha >= 0 and nitrogen_kg_ha <= 500)),
  phosphorus_kg_ha numeric(6, 2) check (phosphorus_kg_ha is null or (phosphorus_kg_ha >= 0 and phosphorus_kg_ha <= 500)),
  potassium_kg_ha numeric(6, 2) check (potassium_kg_ha is null or (potassium_kg_ha >= 0 and potassium_kg_ha <= 500)),
  irrigation_method text not null check (irrigation_method in ('rainfed', 'drip', 'sprinkler', 'flood_furrow', 'canal', 'borewell')),
  current_crop text not null default '',
  crop_stage text not null default 'pre_sowing' check (crop_stage in ('pre_sowing', 'germination', 'vegetative', 'flowering', 'fruiting', 'harvest_ready')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_plots_user_id on public.plots(user_id);
create index if not exists idx_plots_soil_type on public.plots(soil_type);

-- 3. Advisories table
create table if not exists public.advisories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plot_id uuid not null references public.plots(id) on delete cascade,
  advisory_type text not null check (advisory_type in ('crop_selection', 'fertilizer_plan', 'pest_diagnosis', 'irrigation_schedule')),
  title text not null,
  summary text not null,
  risk_level text not null default 'low' check (risk_level in ('low', 'moderate', 'high', 'critical')),
  input_payload jsonb not null default '{}'::jsonb,
  ai_output jsonb not null,
  model_used text not null,
  status text not null default 'active' check (status in ('active', 'applied', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_advisories_user_id on public.advisories(user_id);
create index if not exists idx_advisories_plot_id on public.advisories(plot_id);
create index if not exists idx_advisories_type on public.advisories(advisory_type);
create index if not exists idx_advisories_status on public.advisories(status);
create index if not exists idx_advisories_created_at on public.advisories(created_at desc);

-- 4. Copilot Chat Messages table
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plot_id uuid not null references public.plots(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_plot_created on public.chat_messages(plot_id, created_at asc);
create index if not exists idx_chat_messages_user_id on public.chat_messages(user_id);

-- Updated-at trigger helper
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_plots_updated on public.plots;
create trigger trg_plots_updated before update on public.plots
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_advisories_updated on public.advisories;
create trigger trg_advisories_updated before update on public.advisories
  for each row execute function public.handle_updated_at();

-- Auto-create profile on Supabase Auth signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, preferred_region)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    coalesce(trim(new.raw_user_meta_data ->> 'preferred_region'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- Row Level Security (RLS) Policies
-- ============================================================
alter table public.profiles enable row level security;
alter table public.plots enable row level security;
alter table public.advisories enable row level security;
alter table public.chat_messages enable row level security;

-- Profiles: users can only read/update their own profile
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Plots: strict owner isolation
drop policy if exists "Users manage own plots" on public.plots;
create policy "Users manage own plots" on public.plots
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Advisories: strict owner isolation
drop policy if exists "Users manage own advisories" on public.advisories;
create policy "Users manage own advisories" on public.advisories
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Chat messages: strict owner isolation
drop policy if exists "Users manage own chat messages" on public.chat_messages;
create policy "Users manage own chat messages" on public.chat_messages
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
