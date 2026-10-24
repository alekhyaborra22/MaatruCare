-- ==============================================================================
-- MAATRUCARE DATABASE MIGRATION - PHASE 2: PROFILES, ROLES & RLS
-- ==============================================================================
-- Description: Sets up the profiles table, role-based constraints, security triggers
--              preventing self-promotion, and Row-Level Security (RLS) policies.
-- ==============================================================================

-- 1. Create the user profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  preferred_language text default 'en',
  role text not null check (role in ('pregnant_woman', 'asha_worker', 'hospital_coordinator')),
  is_approved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for quick lookup by role and approval status
create index if not exists idx_profiles_role_approved on public.profiles(role, is_approved);

-- 2. Enable Row-Level Security (RLS)
alter table public.profiles enable row level security;

-- 3. RLS Policies
-- Policy A: Users can view only their own profile
create policy "Users can view their own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

-- Policy B: Users can update their own permitted profile fields
create policy "Users can update their own permitted profile fields"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 4. Security Trigger: Prevent Self-Elevation and Role Tampering
-- Ensures no user can promote themselves by sending a direct DB update
create or replace function public.prevent_self_elevation()
returns trigger as $$
begin
  -- Block changing the role
  if new.role <> old.role then
    raise exception 'Security violation: Users are not permitted to change their own role.';
  end if;

  -- Block non-admin staff approval escalation
  if new.is_approved is true and old.is_approved is false then
    -- In production, only an authorized service role or admin token can approve
    if current_setting('request.jwt.claims', true)::jsonb->>'role' <> 'service_role' then
      raise exception 'Security violation: Staff approval requires authorized administrator approval.';
    end if;
  end if;

  new.updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trigger_prevent_self_elevation on public.profiles;
create trigger trigger_prevent_self_elevation
  before update on public.profiles
  for each row
  execute function public.prevent_self_elevation();

-- 5. Trigger to automatically provision profile when an auth user signs up
create or replace function public.handle_new_user()
returns trigger as $$
declare
  user_role text;
  user_name text;
  user_phone text;
  user_lang text;
  auto_approve boolean;
begin
  user_role := coalesce(new.raw_user_meta_data->>'role', 'pregnant_woman');
  user_name := coalesce(new.raw_user_meta_data->>'full_name', 'New Member');
  user_phone := new.raw_user_meta_data->>'phone';
  user_lang := coalesce(new.raw_user_meta_data->>'preferred_language', 'en');

  -- Validate role input against permitted values
  if user_role not in ('pregnant_woman', 'asha_worker', 'hospital_coordinator') then
    user_role := 'pregnant_woman';
  end if;

  -- Pregnant women are approved immediately upon account creation.
  -- Healthcare workers (ASHA/ANM, Hospital Coordinator) must remain pending approval.
  if user_role = 'pregnant_woman' then
    auto_approve := true;
  else
    auto_approve := false;
  end if;

  insert into public.profiles (id, full_name, phone, preferred_language, role, is_approved)
  values (new.id, user_name, user_phone, user_lang, user_role, auto_approve)
  on conflict (id) do update set
    full_name = excluded.full_name,
    phone = excluded.phone,
    preferred_language = excluded.preferred_language,
    updated_at = now();

  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
