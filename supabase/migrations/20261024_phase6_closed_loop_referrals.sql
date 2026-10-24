-- ==============================================================================
-- MAATRUCARE PHASE 6: HOSPITAL DASHBOARD & CLOSED-LOOP REFERRALS SCHEMA
-- Migration: 20261024_phase6_closed_loop_referrals.sql
-- ==============================================================================

-- 1. Create authorized_facilities Table
CREATE TABLE IF NOT EXISTS public.authorized_facilities (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    facility_type TEXT NOT NULL CHECK (facility_type IN ('district_hospital', 'sub_district_hospital', 'chc', 'tertiary_medical_college')),
    district TEXT NOT NULL,
    state TEXT NOT NULL,
    emergency_phone TEXT NOT NULL,
    is_simulated BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Seed initial simulated prototype facilities
INSERT INTO public.authorized_facilities (id, name, facility_type, district, state, emergency_phone, is_simulated)
VALUES
    ('fac-dist-hosp-01', 'District Civil Hospital [Simulated Prototype Facility]', 'district_hospital', 'Central District', 'Maharashtra', '+91 22 2600 0108', true),
    ('fac-subdist-hosp-02', 'Sub-District Hospital Sector 9 [Simulated Prototype Facility]', 'sub_district_hospital', 'East Division', 'Maharashtra', '+91 22 2600 0109', true),
    ('fac-chc-rural-03', 'Community Health Center Rural Triage [Simulated Prototype Facility]', 'chc', 'North Block', 'Maharashtra', '+91 22 2600 0110', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Create referrals Table
CREATE TABLE IF NOT EXISTS public.referrals (
    id TEXT PRIMARY KEY,
    patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    facility_id TEXT NOT NULL REFERENCES public.authorized_facilities(id),
    current_stage TEXT NOT NULL CHECK (current_stage IN ('help_requested', 'hospital_acknowledged', 'patient_contacted', 'arrival_recorded', 'care_status_updated', 'follow_up_assigned')),
    triage_priority TEXT NOT NULL CHECK (triage_priority IN ('critical', 'urgent', 'routine')),
    urgency_reason TEXT NOT NULL,
    assigned_coordinator_id UUID REFERENCES auth.users(id),
    assigned_follow_up_name TEXT,
    is_closed BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    created_by UUID NOT NULL REFERENCES auth.users(id),
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 3. Create referral_events Table (Immutable Audit Log of Transitions)
CREATE TABLE IF NOT EXISTS public.referral_events (
    id TEXT PRIMARY KEY DEFAULT ('refevt-' || gen_random_uuid()),
    referral_id TEXT NOT NULL REFERENCES public.referrals(id) ON DELETE CASCADE,
    stage TEXT NOT NULL CHECK (stage IN ('help_requested', 'hospital_acknowledged', 'patient_contacted', 'arrival_recorded', 'care_status_updated', 'follow_up_assigned')),
    actor_id UUID NOT NULL,
    actor_name TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    notes TEXT,
    metadata JSONB DEFAULT '{}'::jsonb NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 4. Create follow_up_tasks Table
CREATE TABLE IF NOT EXISTS public.follow_up_tasks (
    id TEXT PRIMARY KEY DEFAULT ('tsk-' || gen_random_uuid()),
    referral_id TEXT NOT NULL REFERENCES public.referrals(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    assigned_to_name TEXT NOT NULL,
    required_action TEXT NOT NULL,
    due_date DATE NOT NULL,
    status TEXT DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'in_progress', 'completed')),
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 5. Indexes for performant lookup
CREATE INDEX IF NOT EXISTS idx_referrals_patient_id ON public.referrals(patient_id);
CREATE INDEX IF NOT EXISTS idx_referrals_facility_id ON public.referrals(facility_id);
CREATE INDEX IF NOT EXISTS idx_referrals_stage ON public.referrals(current_stage);
CREATE INDEX IF NOT EXISTS idx_referral_events_referral_id ON public.referral_events(referral_id);
CREATE INDEX IF NOT EXISTS idx_referral_events_created_at ON public.referral_events(created_at ASC);
CREATE INDEX IF NOT EXISTS idx_follow_up_tasks_patient_id ON public.follow_up_tasks(patient_id);

-- 6. Enable Row Level Security (RLS)
ALTER TABLE public.authorized_facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_up_tasks ENABLE ROW LEVEL SECURITY;

-- 7. RLS Policies

-- authorized_facilities: All authenticated users can view facility listings
DROP POLICY IF EXISTS "Authenticated users can view facilities" ON public.authorized_facilities;
CREATE POLICY "Authenticated users can view facilities"
    ON public.authorized_facilities
    FOR SELECT
    USING (auth.uid() IS NOT NULL);

-- referrals: Patient reads own referrals; coordinators read facility referrals
DROP POLICY IF EXISTS "Patients and coordinators can view referrals" ON public.referrals;
CREATE POLICY "Patients and coordinators can view referrals"
    ON public.referrals
    FOR SELECT
    USING (
        auth.uid() = patient_id
        OR EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('hospital_coordinator', 'asha_worker')
        )
    );

-- referrals: Patients and workers can initiate a referral
DROP POLICY IF EXISTS "Authorized users can create referrals" ON public.referrals;
CREATE POLICY "Authorized users can create referrals"
    ON public.referrals
    FOR INSERT
    WITH CHECK (
        auth.uid() = patient_id
        OR auth.uid() = created_by
        OR EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('hospital_coordinator', 'asha_worker')
        )
    );

-- referrals: Coordinators and workers can advance referral stages
DROP POLICY IF EXISTS "Coordinators and workers can update referral stages" ON public.referrals;
CREATE POLICY "Coordinators and workers can update referral stages"
    ON public.referrals
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('hospital_coordinator', 'asha_worker')
        )
    );

-- referral_events: Read permission tied to referral
DROP POLICY IF EXISTS "Referral participants can view referral events" ON public.referral_events;
CREATE POLICY "Referral participants can view referral events"
    ON public.referral_events
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.referrals r
            WHERE r.id = referral_id AND (
                r.patient_id = auth.uid()
                OR EXISTS (
                    SELECT 1 FROM public.profiles p
                    WHERE p.id = auth.uid() AND p.role IN ('hospital_coordinator', 'asha_worker')
                )
            )
        )
    );

-- referral_events: Insertion permitted for authenticated transitions
DROP POLICY IF EXISTS "Authorized actors can record referral events" ON public.referral_events;
CREATE POLICY "Authorized actors can record referral events"
    ON public.referral_events
    FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);

-- follow_up_tasks: Read permission
DROP POLICY IF EXISTS "Patients and coordinators can view follow-up tasks" ON public.follow_up_tasks;
CREATE POLICY "Patients and coordinators can view follow-up tasks"
    ON public.follow_up_tasks
    FOR SELECT
    USING (
        patient_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('hospital_coordinator', 'asha_worker')
        )
    );

-- follow_up_tasks: Write permission
DROP POLICY IF EXISTS "Coordinators can manage follow-up tasks" ON public.follow_up_tasks;
CREATE POLICY "Coordinators can manage follow-up tasks"
    ON public.follow_up_tasks
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('hospital_coordinator', 'asha_worker')
        )
    );
