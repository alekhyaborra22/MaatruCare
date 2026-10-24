-- ==============================================================================
-- MAATRUCARE DATABASE MIGRATION - PHASE 3: PREGNANCY CARE PACKET
-- ==============================================================================
-- Description: Creates tables for pregnancy records, medical timeline entries,
--              daily check-ins, and emergency contacts with strict Row-Level Security.
-- ==============================================================================

-- 1. Pregnancy Overview Records Table
create table if not exists public.pregnancy_records (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id) on delete cascade unique,
  pregnancy_week int not null check (pregnancy_week between 1 and 45),
  estimated_due_date date not null,
  blood_group text not null,
  existing_conditions text[] default '{}',
  allergies text[] default '{}',
  current_medications text[] default '{}',
  provenance_map jsonb default '{"pregnancy_week": "patient_confirmed", "estimated_due_date": "patient_confirmed", "blood_group": "patient_confirmed", "existing_conditions": "patient_confirmed", "allergies": "patient_confirmed", "current_medications": "patient_confirmed"}'::jsonb,
  last_updated_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for quick lookup by patient
create index if not exists idx_pregnancy_records_patient on public.pregnancy_records(patient_id);

-- 2. Medical Timeline Entries Table
create table if not exists public.medical_timeline_entries (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id) on delete cascade,
  entry_type text not null check (entry_type in ('antenatal_visit', 'lab_report', 'prescription', 'clinician_note', 'follow_up')),
  title text not null,
  description text,
  date timestamptz not null default now(),
  facility_or_provider text,
  provenance text not null check (provenance in ('patient_confirmed', 'ai_extracted', 'uncertain', 'missing')) default 'patient_confirmed',
  metadata jsonb default '{}'::jsonb,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create index if not exists idx_medical_timeline_patient_date on public.medical_timeline_entries(patient_id, date desc);

-- 3. Daily Check-ins Table
create table if not exists public.daily_checkins (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id) on delete cascade,
  wellbeing_score text not null check (wellbeing_score in ('great', 'good', 'fair', 'poor', 'danger_signs')),
  reported_symptoms text[] default '{}',
  notes text,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_daily_checkins_patient on public.daily_checkins(patient_id, recorded_at desc);

-- 4. Emergency Contacts Table
create table if not exists public.emergency_contacts (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id) on delete cascade,
  contact_name text not null,
  relationship text not null,
  phone_number text not null,
  consent_status text not null check (consent_status in ('sharing_authorized', 'consent_revoked', 'pending_verification')) default 'sharing_authorized',
  is_primary boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_emergency_contacts_patient on public.emergency_contacts(patient_id);

-- ==============================================================================
-- 5. Enable Row-Level Security (RLS) on all tables
-- ==============================================================================
alter table public.pregnancy_records enable row level security;
alter table public.medical_timeline_entries enable row level security;
alter table public.daily_checkins enable row level security;
alter table public.emergency_contacts enable row level security;

-- 6. Strict Patient-Only RLS Policies
-- Patients can ONLY access, insert, modify, or delete their own records.

-- A. pregnancy_records
drop policy if exists "Patients can view their own pregnancy record" on public.pregnancy_records;
create policy "Patients can view their own pregnancy record"
  on public.pregnancy_records for select
  using (auth.uid() = patient_id);

drop policy if exists "Patients can insert their own pregnancy record" on public.pregnancy_records;
create policy "Patients can insert their own pregnancy record"
  on public.pregnancy_records for insert
  with check (auth.uid() = patient_id);

drop policy if exists "Patients can update their own pregnancy record" on public.pregnancy_records;
create policy "Patients can update their own pregnancy record"
  on public.pregnancy_records for update
  using (auth.uid() = patient_id)
  with check (auth.uid() = patient_id);

-- B. medical_timeline_entries
drop policy if exists "Patients can view their own timeline entries" on public.medical_timeline_entries;
create policy "Patients can view their own timeline entries"
  on public.medical_timeline_entries for select
  using (auth.uid() = patient_id);

drop policy if exists "Patients can insert their own timeline entries" on public.medical_timeline_entries;
create policy "Patients can insert their own timeline entries"
  on public.medical_timeline_entries for insert
  with check (auth.uid() = patient_id);

drop policy if exists "Patients can update their own timeline entries" on public.medical_timeline_entries;
create policy "Patients can update their own timeline entries"
  on public.medical_timeline_entries for update
  using (auth.uid() = patient_id)
  with check (auth.uid() = patient_id);

-- C. daily_checkins
drop policy if exists "Patients can view their own checkins" on public.daily_checkins;
create policy "Patients can view their own checkins"
  on public.daily_checkins for select
  using (auth.uid() = patient_id);

drop policy if exists "Patients can insert their own checkins" on public.daily_checkins;
create policy "Patients can insert their own checkins"
  on public.daily_checkins for insert
  with check (auth.uid() = patient_id);

-- D. emergency_contacts
drop policy if exists "Patients can view their own emergency contacts" on public.emergency_contacts;
create policy "Patients can view their own emergency contacts"
  on public.emergency_contacts for select
  using (auth.uid() = patient_id);

drop policy if exists "Patients can insert their own emergency contacts" on public.emergency_contacts;
create policy "Patients can insert their own emergency contacts"
  on public.emergency_contacts for insert
  with check (auth.uid() = patient_id);

drop policy if exists "Patients can update their own emergency contacts" on public.emergency_contacts;
create policy "Patients can update their own emergency contacts"
  on public.emergency_contacts for update
  using (auth.uid() = patient_id)
  with check (auth.uid() = patient_id);

drop policy if exists "Patients can delete their own emergency contacts" on public.emergency_contacts;
create policy "Patients can delete their own emergency contacts"
  on public.emergency_contacts for delete
  using (auth.uid() = patient_id);
