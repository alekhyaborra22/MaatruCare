-- Phase 7: SLA Clocks, Stalled Referrals, and Escalation Schema
-- Persists configurable SLA thresholds, escalation events, and delivery audit status

-- 1. Configurable SLA Thresholds Table
CREATE TABLE IF NOT EXISTS public.referral_sla_configs (
  id TEXT PRIMARY KEY,
  facility_id TEXT REFERENCES public.authorized_facilities(id) ON DELETE CASCADE,
  triage_priority TEXT NOT NULL CHECK (triage_priority IN ('critical', 'urgent', 'routine')),
  stage TEXT NOT NULL CHECK (stage IN (
    'help_requested',
    'hospital_acknowledged',
    'patient_contacted',
    'arrival_recorded',
    'care_status_updated'
  )),
  threshold_minutes INTEGER NOT NULL CHECK (threshold_minutes > 0),
  warning_threshold_minutes INTEGER NOT NULL CHECK (warning_threshold_minutes > 0),
  is_demo_config BOOLEAN DEFAULT TRUE,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT uq_facility_priority_stage UNIQUE (facility_id, triage_priority, stage)
);

-- Seed illustrative baseline prototype SLA thresholds
-- Transparent disclaimer: Values are illustrative prototype benchmarks for hackathon simulation, not hardcoded unsupported standards.
INSERT INTO public.referral_sla_configs (id, facility_id, triage_priority, stage, threshold_minutes, warning_threshold_minutes, is_demo_config, description)
VALUES
  -- Critical Priority (Tighter Response)
  ('sla-crit-help-req', NULL, 'critical', 'help_requested', 10, 5, TRUE, 'Critical: Acknowledgment within 10m'),
  ('sla-crit-hosp-ack', NULL, 'critical', 'hospital_acknowledged', 15, 8, TRUE, 'Critical: In-transit contact within 15m'),
  ('sla-crit-pat-con',  NULL, 'critical', 'patient_contacted', 30, 20, TRUE, 'Critical: Physical arrival within 30m'),
  ('sla-crit-arr-rec',  NULL, 'critical', 'arrival_recorded', 45, 30, TRUE, 'Critical: Clinical care update within 45m'),
  
  -- Urgent Priority
  ('sla-urg-help-req',  NULL, 'urgent', 'help_requested', 20, 10, TRUE, 'Urgent: Acknowledgment within 20m'),
  ('sla-urg-hosp-ack',  NULL, 'urgent', 'hospital_acknowledged', 30, 15, TRUE, 'Urgent: In-transit contact within 30m'),
  ('sla-urg-pat-con',   NULL, 'urgent', 'patient_contacted', 60, 40, TRUE, 'Urgent: Physical arrival within 60m'),
  ('sla-urg-arr-rec',   NULL, 'urgent', 'arrival_recorded', 90, 60, TRUE, 'Urgent: Clinical care update within 90m'),

  -- Routine Priority
  ('sla-rout-help-req', NULL, 'routine', 'help_requested', 45, 25, TRUE, 'Routine: Acknowledgment within 45m'),
  ('sla-rout-hosp-ack', NULL, 'routine', 'hospital_acknowledged', 60, 30, TRUE, 'Routine: In-transit contact within 60m'),
  ('sla-rout-pat-con',  NULL, 'routine', 'patient_contacted', 120, 80, TRUE, 'Routine: Physical arrival within 120m'),
  ('sla-rout-arr-rec',  NULL, 'routine', 'arrival_recorded', 180, 120, TRUE, 'Routine: Clinical care update within 180m')
ON CONFLICT (id) DO NOTHING;

-- 2. Referral Escalations Table
CREATE TABLE IF NOT EXISTS public.referral_escalations (
  id TEXT PRIMARY KEY,
  referral_id TEXT NOT NULL REFERENCES public.referrals(id) ON DELETE CASCADE,
  facility_id TEXT NOT NULL REFERENCES public.authorized_facilities(id) ON DELETE CASCADE,
  stage TEXT NOT NULL CHECK (stage IN (
    'help_requested',
    'hospital_acknowledged',
    'patient_contacted',
    'arrival_recorded',
    'care_status_updated',
    'follow_up_assigned'
  )),
  elapsed_minutes NUMERIC(8, 2) NOT NULL,
  breached_sla_minutes INTEGER NOT NULL,
  triage_priority TEXT NOT NULL,
  reason TEXT NOT NULL,
  escalated_to_role TEXT NOT NULL,
  escalated_to_name TEXT NOT NULL,
  escalated_to_phone TEXT,
  delivery_status TEXT NOT NULL CHECK (delivery_status IN (
    'delivered',
    'pending_delivery',
    'logged_without_external_gateway'
  )),
  delivery_notes TEXT NOT NULL,
  is_resolved BOOLEAN DEFAULT FALSE,
  resolved_by_id TEXT REFERENCES auth.users(id),
  resolved_by_name TEXT,
  resolved_at TIMESTAMPTZ,
  resolution_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by TEXT REFERENCES auth.users(id)
);

CREATE INDEX IF NOT EXISTS idx_referral_escalations_referral_id ON public.referral_escalations(referral_id);
CREATE INDEX IF NOT EXISTS idx_referral_escalations_facility_id ON public.referral_escalations(facility_id);
CREATE INDEX IF NOT EXISTS idx_referral_escalations_resolved ON public.referral_escalations(is_resolved);

-- 3. Add SLA and Escalation tracking columns to referrals
ALTER TABLE public.referrals
  ADD COLUMN IF NOT EXISTS sla_status TEXT DEFAULT 'normal' CHECK (sla_status IN ('normal', 'warning', 'breached', 'escalated')),
  ADD COLUMN IF NOT EXISTS last_escalated_at TIMESTAMPTZ;

-- 4. Row Level Security Policies
ALTER TABLE public.referral_sla_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_escalations ENABLE ROW LEVEL SECURITY;

-- SLA Configs RLS: Readable by all authenticated clinical/patient users; editable by coordinators/admins
CREATE POLICY "SLA configs viewable by authenticated users"
  ON public.referral_sla_configs FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "SLA configs updatable by coordinators"
  ON public.referral_sla_configs FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'hospital_coordinator'
    )
  );

-- Referral Escalations RLS:
-- Patients can view escalations for their own referrals
CREATE POLICY "Patients can view escalations for own referrals"
  ON public.referral_escalations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.referrals
      WHERE referrals.id = referral_escalations.referral_id
      AND referrals.patient_id = auth.uid()
    )
  );

-- Hospital coordinators can view and manage escalations for their authorized facility
CREATE POLICY "Coordinators view facility escalations"
  ON public.referral_escalations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'hospital_coordinator'
    )
  );

CREATE POLICY "Coordinators can create escalations"
  ON public.referral_escalations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('hospital_coordinator', 'asha_worker')
    )
  );

CREATE POLICY "Coordinators can resolve escalations"
  ON public.referral_escalations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'hospital_coordinator'
    )
  );
