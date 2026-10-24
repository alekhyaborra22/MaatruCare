-- ==============================================================================
-- MAATRUCARE PHASE 5: EMERGENCY HANDOVER PACKET & AUDIT SCHEMA
-- Migration: 20261024_phase5_emergency_handover.sql
-- ==============================================================================

-- 1. Create emergency_handover_packets Table
CREATE TABLE IF NOT EXISTS public.emergency_handover_packets (
    id TEXT PRIMARY KEY,
    patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('draft', 'ready_for_review', 'created', 'shared', 'delivery_unconfirmed')),
    snapshot_data JSONB NOT NULL,
    consent_metadata JSONB NOT NULL,
    referral_id TEXT,
    sharing_channel TEXT CHECK (sharing_channel IS NULL OR sharing_channel IN ('hospital_qr', 'sms_direct', 'simulated_test_handover')),
    shared_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    created_by UUID NOT NULL REFERENCES auth.users(id),
    is_immutable BOOLEAN DEFAULT TRUE NOT NULL
);

-- 2. Create audit_logs Table
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id TEXT PRIMARY KEY DEFAULT ('aud-' || gen_random_uuid()),
    event_type TEXT NOT NULL,
    actor_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    resource_id TEXT NOT NULL,
    details JSONB DEFAULT '{}'::jsonb NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 3. Indexes for performant lookup
CREATE INDEX IF NOT EXISTS idx_handover_packets_patient_id ON public.emergency_handover_packets(patient_id);
CREATE INDEX IF NOT EXISTS idx_handover_packets_created_at ON public.emergency_handover_packets(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_patient_id ON public.audit_logs(patient_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.emergency_handover_packets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for emergency_handover_packets

-- Policy: Patients can view their own handover packets
DROP POLICY IF EXISTS "Patients can view their own emergency handover packets" ON public.emergency_handover_packets;
CREATE POLICY "Patients can view their own emergency handover packets"
    ON public.emergency_handover_packets
    FOR SELECT
    USING (
        auth.uid() = patient_id
        OR EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('hospital_coordinator', 'asha_worker')
        )
    );

-- Policy: Patients and authorized workers can create emergency handover packets
DROP POLICY IF EXISTS "Authorized users can create emergency handover packets" ON public.emergency_handover_packets;
CREATE POLICY "Authorized users can create emergency handover packets"
    ON public.emergency_handover_packets
    FOR INSERT
    WITH CHECK (
        auth.uid() = patient_id
        OR auth.uid() = created_by
    );

-- Policy: Update sharing status on created packets
DROP POLICY IF EXISTS "Authorized users can update sharing status of emergency packets" ON public.emergency_handover_packets;
CREATE POLICY "Authorized users can update sharing status of emergency packets"
    ON public.emergency_handover_packets
    FOR UPDATE
    USING (
        auth.uid() = patient_id
        OR EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('hospital_coordinator', 'asha_worker')
        )
    )
    WITH CHECK (
        auth.uid() = patient_id
        OR EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('hospital_coordinator', 'asha_worker')
        )
    );

-- 6. RLS Policies for audit_logs

-- Policy: Patients and coordinators can view audit records
DROP POLICY IF EXISTS "Patients and coordinators can view audit logs" ON public.audit_logs;
CREATE POLICY "Patients and coordinators can view audit logs"
    ON public.audit_logs
    FOR SELECT
    USING (
        auth.uid() = patient_id
        OR EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'hospital_coordinator'
        )
    );

-- Policy: Authenticated users can insert audit records
DROP POLICY IF EXISTS "Authenticated users can record audit events" ON public.audit_logs;
CREATE POLICY "Authenticated users can record audit events"
    ON public.audit_logs
    FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);

-- Strict Rule: No UPDATE or DELETE allowed on audit_logs to guarantee tamper-proof security trail!
