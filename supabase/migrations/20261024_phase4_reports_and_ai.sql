-- ==============================================================================
-- MAATRUCARE DATABASE MIGRATION - PHASE 4: REPORTS & AI-ASSISTED EXTRACTION
-- ==============================================================================
-- Description: Sets up tables for patient reports and report extractions,
--              with strict Row-Level Security and private storage access policies.
-- ==============================================================================

-- 1. Patient Reports Table
create table if not exists public.patient_reports (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id) on delete cascade,
  file_name text not null,
  file_path text not null,
  file_size int not null,
  mime_type text not null,
  document_type text not null check (document_type in ('ultrasound', 'blood_lab', 'prescription', 'discharge_summary', 'antenatal_card', 'other')),
  processing_status text not null check (processing_status in ('uploaded', 'processing', 'review_required', 'confirmed', 'failed')) default 'uploaded',
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_patient_reports_patient on public.patient_reports(patient_id);

-- 2. Report Extractions Table
create table if not exists public.report_extractions (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.patient_reports(id) on delete cascade,
  patient_id uuid not null references public.profiles(id) on delete cascade,
  field_name text not null,
  field_label text not null,
  extracted_value text not null,
  corrected_value text,
  source_reference text not null,
  confidence_score numeric(4,2),
  status text not null check (status in ('ai_extracted', 'uncertain', 'missing', 'patient_confirmed', 'rejected')) default 'ai_extracted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_report_extractions_report on public.report_extractions(report_id);
create index if not exists idx_report_extractions_patient on public.report_extractions(patient_id);

-- ==============================================================================
-- 3. Enable Row-Level Security (RLS) on Report Tables
-- ==============================================================================
alter table public.patient_reports enable row level security;
alter table public.report_extractions enable row level security;

-- Policies for patient_reports
drop policy if exists "Patients can view their own reports" on public.patient_reports;
create policy "Patients can view their own reports"
  on public.patient_reports for select
  using (auth.uid() = patient_id);

drop policy if exists "Patients can insert their own reports" on public.patient_reports;
create policy "Patients can insert their own reports"
  on public.patient_reports for insert
  with check (auth.uid() = patient_id);

drop policy if exists "Patients can update their own reports" on public.patient_reports;
create policy "Patients can update their own reports"
  on public.patient_reports for update
  using (auth.uid() = patient_id)
  with check (auth.uid() = patient_id);

drop policy if exists "Patients can delete their own reports" on public.patient_reports;
create policy "Patients can delete their own reports"
  on public.patient_reports for delete
  using (auth.uid() = patient_id);

-- Policies for report_extractions
drop policy if exists "Patients can view their own extractions" on public.report_extractions;
create policy "Patients can view their own extractions"
  on public.report_extractions for select
  using (auth.uid() = patient_id);

drop policy if exists "Patients can insert their own extractions" on public.report_extractions;
create policy "Patients can insert their own extractions"
  on public.report_extractions for insert
  with check (auth.uid() = patient_id);

drop policy if exists "Patients can update their own extractions" on public.report_extractions;
create policy "Patients can update their own extractions"
  on public.report_extractions for update
  using (auth.uid() = patient_id)
  with check (auth.uid() = patient_id);

-- ==============================================================================
-- 4. Supabase Storage: Private Medical Reports Bucket & Policies
-- ==============================================================================
-- Note: Create bucket 'patient-medical-reports' with public = false in Supabase Dashboard
insert into storage.buckets (id, name, public)
values ('patient-medical-reports', 'patient-medical-reports', false)
on conflict (id) do update set public = false;

-- Storage Policy: Users can only upload into their own folder {patient_id}/...
create policy "Allow authenticated uploads to user folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'patient-medical-reports'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Storage Policy: Users can only read/download from their own folder
create policy "Allow authenticated reads from user folder"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'patient-medical-reports'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Storage Policy: Users can delete files in their own folder
create policy "Allow authenticated deletes in user folder"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'patient-medical-reports'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
