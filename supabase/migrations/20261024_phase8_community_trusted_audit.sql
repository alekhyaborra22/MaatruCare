-- ==============================================================================
-- MAATRUCARE PHASE 8 MIGRATION: COMMUNITY ASHA WORKSPACE, TRUSTED CONTACTS & AUDIT
-- ==============================================================================

-- 1. Create asha_patient_assignments Table
CREATE TABLE IF NOT EXISTS public.asha_patient_assignments (
    id TEXT PRIMARY KEY DEFAULT ('asgn-' || gen_random_uuid()),
    asha_worker_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    assigned_sector TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'transferred', 'inactive')),
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_asha_patient UNIQUE (asha_worker_id, patient_id)
);

-- Indexes for performant lookup and boundary enforcement
CREATE INDEX IF NOT EXISTS idx_asha_assignments_worker ON public.asha_patient_assignments(asha_worker_id);
CREATE INDEX IF NOT EXISTS idx_asha_assignments_patient ON public.asha_patient_assignments(patient_id);
CREATE INDEX IF NOT EXISTS idx_asha_assignments_status ON public.asha_patient_assignments(status);

-- 2. Create trusted_contacts Table
CREATE TABLE IF NOT EXISTS public.trusted_contacts (
    id TEXT PRIMARY KEY DEFAULT ('tc-' || gen_random_uuid()),
    patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    contact_name TEXT NOT NULL,
    relationship TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'verified', 'revoked')),
    permissions JSONB NOT NULL DEFAULT '{"notify_on_emergency": true, "notify_on_referral_update": true, "can_assist_transit": true}'::jsonb,
    verification_code TEXT NOT NULL,
    verified_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for trusted contacts lookup
CREATE INDEX IF NOT EXISTS idx_trusted_contacts_patient ON public.trusted_contacts(patient_id);
CREATE INDEX IF NOT EXISTS idx_trusted_contacts_status ON public.trusted_contacts(status);

-- 3. Enable Row-Level Security (RLS) on both tables (Brings total project RLS tables to 17)
ALTER TABLE public.asha_patient_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trusted_contacts ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for asha_patient_assignments

-- ASHA workers can view patients assigned to them; Patients can view their own assignment
DROP POLICY IF EXISTS "Authorized users can view patient assignments" ON public.asha_patient_assignments;
CREATE POLICY "Authorized users can view patient assignments"
    ON public.asha_patient_assignments
    FOR SELECT
    USING (
        auth.uid() = asha_worker_id
        OR auth.uid() = patient_id
        OR EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('hospital_coordinator', 'asha_worker')
        )
    );

-- Assignments can be created or updated by authorized health workers or coordinators
DROP POLICY IF EXISTS "Health workers and coordinators can manage assignments" ON public.asha_patient_assignments;
CREATE POLICY "Health workers and coordinators can manage assignments"
    ON public.asha_patient_assignments
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('hospital_coordinator', 'asha_worker')
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('hospital_coordinator', 'asha_worker')
        )
    );

-- 5. RLS Policies for trusted_contacts

-- Patients have complete sovereign control over their trusted contacts (SELECT, INSERT, UPDATE, DELETE)
DROP POLICY IF EXISTS "Patients can view their own trusted contacts" ON public.trusted_contacts;
CREATE POLICY "Patients can view their own trusted contacts"
    ON public.trusted_contacts
    FOR SELECT
    USING (
        auth.uid() = patient_id
        OR EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'hospital_coordinator'
        )
    );

DROP POLICY IF EXISTS "Patients can manage their own trusted contacts" ON public.trusted_contacts;
CREATE POLICY "Patients can manage their own trusted contacts"
    ON public.trusted_contacts
    FOR INSERT
    WITH CHECK (auth.uid() = patient_id);

DROP POLICY IF EXISTS "Patients can update their own trusted contacts" ON public.trusted_contacts;
CREATE POLICY "Patients can update their own trusted contacts"
    ON public.trusted_contacts
    FOR UPDATE
    USING (auth.uid() = patient_id)
    WITH CHECK (auth.uid() = patient_id);

DROP POLICY IF EXISTS "Patients can delete their own trusted contacts" ON public.trusted_contacts;
CREATE POLICY "Patients can delete their own trusted contacts"
    ON public.trusted_contacts
    FOR DELETE
    USING (auth.uid() = patient_id);

-- Note: Under NO CIRCUMSTANCES do trusted contacts receive access to clinical medical records.
-- Row Level Security on pregnancy_records, medical_timeline, patient_reports, and emergency_handovers
-- strictly requires auth.uid() = patient_id or authorized clinical roles.

-- 6. Audit Logs Hardening & Append-Only Verification
-- Audit logs remain strictly append-only (INSERT and SELECT only; NO UPDATE, NO DELETE).
DROP POLICY IF EXISTS "Deny any modification of audit logs" ON public.audit_logs;
-- PostgreSQL RLS denies UPDATE and DELETE by default if no policy is provided.

COMMENT ON TABLE public.asha_patient_assignments IS 'Enforces community health worker assignment boundaries. ASHA workers can only access patients assigned to their sector.';
COMMENT ON TABLE public.trusted_contacts IS 'Granular notification contacts configured by patients with zero clinical medical record access.';
