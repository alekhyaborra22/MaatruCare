import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  ReferralRecord,
  ReferralEventRecord,
  FollowUpTaskRecord,
  AuthorizedFacility,
  ReferralStageKey,
  TriagePriority,
} from '../types';

export const STAGE_SEQUENCE: ReferralStageKey[] = [
  'help_requested',
  'hospital_acknowledged',
  'patient_contacted',
  'arrival_recorded',
  'care_status_updated',
  'follow_up_assigned',
];

export const MOCK_FACILITIES: AuthorizedFacility[] = [
  {
    id: 'fac-dist-hosp-01',
    name: 'District Civil Hospital [Simulated Prototype Facility]',
    facility_type: 'district_hospital',
    district: 'Central District',
    state: 'Maharashtra',
    emergency_phone: '+91 22 2600 0108',
    is_simulated: true,
    latitude: 19.0760,
    longitude: 72.8777,
    approx_distance_km: 4.2,
    maternity_capabilities: [
      '24/7 Obstetric Specialist on Duty',
      'Emergency C-Section Operating Theater',
      'High-Dependency Maternity Bay (HDU)',
      'Blood Bank (O- / B+ Emergency Stocks)',
      'Neonatal Intensive Care Unit (NICU)'
    ],
  },
  {
    id: 'fac-subdist-hosp-02',
    name: 'Sub-District Hospital Sector 9 [Simulated Prototype Facility]',
    facility_type: 'sub_district_hospital',
    district: 'East Division',
    state: 'Maharashtra',
    emergency_phone: '+91 22 2600 0109',
    is_simulated: true,
    latitude: 19.1136,
    longitude: 72.8697,
    approx_distance_km: 7.5,
    maternity_capabilities: [
      'First Referral Unit (FRU)',
      'Acute Labor & Delivery Ward',
      'Emergency Blood Storage Facility',
      'Pediatric Resuscitation Team'
    ],
  },
  {
    id: 'fac-chc-rural-03',
    name: 'Community Health Center Rural Triage [Simulated Prototype Facility]',
    facility_type: 'chc',
    district: 'North Block',
    state: 'Maharashtra',
    emergency_phone: '+91 22 2600 0110',
    is_simulated: true,
    latitude: 19.1663,
    longitude: 72.8526,
    approx_distance_km: 12.1,
    maternity_capabilities: [
      'Primary Obstetric Triage Gate',
      'Antenatal Acute Stabilization',
      'Emergency Ambulance Transit Dispatch'
    ],
  },
];

// In-memory fallback stores partitioned by facility_id and patient_id
const localReferrals: ReferralRecord[] = [];
const localReferralEvents: ReferralEventRecord[] = [];
const localFollowUpTasks: FollowUpTaskRecord[] = [];

// Seed initial synthetic active referral for demo
function seedInitialDemoReferral() {
  if (localReferrals.length === 0) {
    const refId = 'ref-demo-001';
    const patId = 'synthetic-patient-001';
    const facId = 'fac-dist-hosp-01';

    const demoReferral: ReferralRecord = {
      id: refId,
      patient_id: patId,
      facility_id: facId,
      current_stage: 'hospital_acknowledged',
      triage_priority: 'critical',
      urgency_reason: 'Severe Gestational Hypertension (BP 154/98) + Blurred Vision',
      assigned_coordinator_id: 'coord-dr-priya',
      is_closed: false,
      created_at: new Date(Date.now() - 35 * 60000).toISOString(),
      created_by: patId,
      updated_at: new Date(Date.now() - 28 * 60000).toISOString(),
      patient_name: 'Lakshmi Devi',
      facility_name: 'District Civil Hospital [Simulated Prototype Facility]',
    };

    localReferrals.push(demoReferral);

    localReferralEvents.push(
      {
        id: 'refevt-demo-1',
        referral_id: refId,
        stage: 'help_requested',
        actor_id: patId,
        actor_name: 'Sunita Devi (ASHA Worker #104)',
        actor_role: 'asha_worker',
        notes: 'Emergency handover packet generated and referral requested.',
        metadata: { triage_priority: 'critical' },
        created_at: new Date(Date.now() - 35 * 60000).toISOString(),
      },
      {
        id: 'refevt-demo-2',
        referral_id: refId,
        stage: 'hospital_acknowledged',
        actor_id: 'coord-dr-priya',
        actor_name: 'Dr. Priya Nair (Triage Desk)',
        actor_role: 'hospital_coordinator',
        notes: 'Maternity HDU Bay 2 reserved. Anesthetist and on-duty OBGYN on standby.',
        metadata: { bay: 'HDU Bay 2', standby_doctor: 'Dr. M. K. Kulkarni' },
        created_at: new Date(Date.now() - 28 * 60000).toISOString(),
      }
    );
  }
}

seedInitialDemoReferral();

/**
 * Returns available authorized facilities (all truthfully flagged as simulated)
 */
export async function getAuthorizedFacilities(): Promise<AuthorizedFacility[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('authorized_facilities')
        .select('*')
        .order('name', { ascending: true });

      if (!error && data && data.length > 0) {
        return data as AuthorizedFacility[];
      }
    } catch {
      // Fallback
    }
  }

  return [...MOCK_FACILITIES];
}

/**
 * Validates that next stage is the immediate valid successor in the sequence
 */
export function isValidStageTransition(
  current: ReferralStageKey,
  next: ReferralStageKey
): boolean {
  const currentIndex = STAGE_SEQUENCE.indexOf(current);
  const nextIndex = STAGE_SEQUENCE.indexOf(next);
  return nextIndex === currentIndex + 1;
}

/**
 * STAGE 1: HELP REQUESTED
 * Initiates an emergency referral with duplicate debounce
 */
export async function requestReferral(params: {
  patientId: string;
  facilityId: string;
  urgencyReason: string;
  triagePriority: TriagePriority;
  actorId: string;
  actorName: string;
  actorRole: string;
  notes?: string;
  patientName?: string;
  metadata?: Record<string, unknown>;
}): Promise<{ referral: ReferralRecord | null; error: string | null }> {
  // Prevent duplicate open referrals within 30 seconds
  const now = Date.now();
  const existingRecent = localReferrals.find((r) => {
    const elapsed = now - new Date(r.created_at).getTime();
    return r.patient_id === params.patientId && !r.is_closed && elapsed < 30000;
  });

  if (existingRecent) {
    return {
      referral: existingRecent,
      error: 'An active referral was recently created. Duplicate request was debounced to protect hospital triage.',
    };
  }

  const referralId = `ref-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const facility = MOCK_FACILITIES.find((f) => f.id === params.facilityId);

  const newReferral: ReferralRecord = {
    id: referralId,
    patient_id: params.patientId,
    facility_id: params.facilityId,
    current_stage: 'help_requested',
    triage_priority: params.triagePriority,
    urgency_reason: params.urgencyReason,
    is_closed: false,
    created_at: new Date().toISOString(),
    created_by: params.actorId,
    updated_at: new Date().toISOString(),
    patient_name: params.patientName || 'Expectant Mother',
    facility_name: facility?.name || 'Authorized Hospital',
    metadata: params.metadata || {},
  };

  const initialEvent: ReferralEventRecord = {
    id: `refevt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referral_id: referralId,
    stage: 'help_requested',
    actor_id: params.actorId,
    actor_name: params.actorName,
    actor_role: params.actorRole,
    notes: params.notes || 'Emergency referral initiated with vital care packet metrics.',
    metadata: {
      triage_priority: params.triagePriority,
      urgency_reason: params.urgencyReason,
      ...(params.metadata || {}),
    },
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('referrals')
        .insert({
          id: newReferral.id,
          patient_id: newReferral.patient_id,
          facility_id: newReferral.facility_id,
          current_stage: newReferral.current_stage,
          triage_priority: newReferral.triage_priority,
          urgency_reason: newReferral.urgency_reason,
          created_by: newReferral.created_by,
        })
        .select()
        .single();

      if (!error && data) {
        await supabase.from('referral_events').insert(initialEvent);
        return { referral: { ...newReferral, ...data }, error: null };
      }
    } catch {
      // Fallback
    }
  }

  localReferrals.unshift(newReferral);
  localReferralEvents.push(initialEvent);
  return { referral: newReferral, error: null };
}

/**
 * STAGE 2: HOSPITAL ACKNOWLEDGED
 * Authorized hospital coordinator confirms receipt and prepares triage bay
 */
export async function acknowledgeReferral(params: {
  referralId: string;
  coordinatorId: string;
  coordinatorName: string;
  facilityId: string;
  notes?: string;
  bayAssignment?: string;
}): Promise<{ success: boolean; error: string | null }> {
  const ref = localReferrals.find((r) => r.id === params.referralId);
  if (!ref) {
    return { success: false, error: 'Referral record not found.' };
  }

  // Facility security check: coordinator must belong to this facility
  if (ref.facility_id !== params.facilityId) {
    return {
      success: false,
      error: 'Security Authorization Violation: Coordinator is not authorized for this facility.',
    };
  }

  // State machine sequence check
  if (!isValidStageTransition(ref.current_stage, 'hospital_acknowledged')) {
    return {
      success: false,
      error: `Invalid Stage Transition: Cannot transition from '${ref.current_stage}' to 'hospital_acknowledged'.`,
    };
  }

  ref.current_stage = 'hospital_acknowledged';
  ref.assigned_coordinator_id = params.coordinatorId;
  ref.updated_at = new Date().toISOString();

  const event: ReferralEventRecord = {
    id: `refevt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referral_id: params.referralId,
    stage: 'hospital_acknowledged',
    actor_id: params.coordinatorId,
    actor_name: params.coordinatorName,
    actor_role: 'hospital_coordinator',
    notes: params.notes || `Receipt acknowledged. ${params.bayAssignment ? `Bay reserved: ${params.bayAssignment}` : ''}`,
    metadata: {
      bay_assignment: params.bayAssignment || 'Standard Emergency Bed',
    },
    created_at: new Date().toISOString(),
  };

  localReferralEvents.push(event);

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase
        .from('referrals')
        .update({
          current_stage: 'hospital_acknowledged',
          assigned_coordinator_id: params.coordinatorId,
          updated_at: ref.updated_at,
        })
        .eq('id', params.referralId);

      await supabase.from('referral_events').insert(event);
    } catch {
      // Fallback
    }
  }

  return { success: true, error: null };
}

/**
 * STAGE 3: PATIENT CONTACTED
 * Records contact attempt and outcome while patient is en route
 */
export async function recordPatientContact(params: {
  referralId: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  contactOutcome: 'contact_successful' | 'phone_unreachable' | 'contacted_via_asha' | 'in_transit';
  notes?: string;
  estimatedArrivalMinutes?: number;
}): Promise<{ success: boolean; error: string | null }> {
  const ref = localReferrals.find((r) => r.id === params.referralId);
  if (!ref) {
    return { success: false, error: 'Referral record not found.' };
  }

  if (!isValidStageTransition(ref.current_stage, 'patient_contacted')) {
    return {
      success: false,
      error: `Invalid Stage Transition: Cannot transition from '${ref.current_stage}' to 'patient_contacted'.`,
    };
  }

  ref.current_stage = 'patient_contacted';
  ref.updated_at = new Date().toISOString();

  const event: ReferralEventRecord = {
    id: `refevt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referral_id: params.referralId,
    stage: 'patient_contacted',
    actor_id: params.actorId,
    actor_name: params.actorName,
    actor_role: params.actorRole,
    notes: params.notes || `Contact attempted. Outcome: ${params.contactOutcome.replace('_', ' ')}`,
    metadata: {
      contact_outcome: params.contactOutcome,
      estimated_arrival_minutes: params.estimatedArrivalMinutes || null,
    },
    created_at: new Date().toISOString(),
  };

  localReferralEvents.push(event);

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase
        .from('referrals')
        .update({
          current_stage: 'patient_contacted',
          updated_at: ref.updated_at,
        })
        .eq('id', params.referralId);

      await supabase.from('referral_events').insert(event);
    } catch {
      // Fallback
    }
  }

  return { success: true, error: null };
}

/**
 * STAGE 4: ARRIVAL RECORDED
 * Records verified patient arrival at facility triage gate
 */
export async function recordArrival(params: {
  referralId: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  verifierRole: 'triage_nurse' | 'asha_escort' | 'ambulance_paramedic' | 'security_gate';
  verifierName: string;
  notes?: string;
}): Promise<{ success: boolean; error: string | null }> {
  const ref = localReferrals.find((r) => r.id === params.referralId);
  if (!ref) {
    return { success: false, error: 'Referral record not found.' };
  }

  if (!isValidStageTransition(ref.current_stage, 'arrival_recorded')) {
    return {
      success: false,
      error: `Invalid Stage Transition: Cannot transition from '${ref.current_stage}' to 'arrival_recorded'.`,
    };
  }

  ref.current_stage = 'arrival_recorded';
  ref.updated_at = new Date().toISOString();

  const event: ReferralEventRecord = {
    id: `refevt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referral_id: params.referralId,
    stage: 'arrival_recorded',
    actor_id: params.actorId,
    actor_name: params.actorName,
    actor_role: params.actorRole,
    notes: params.notes || `Patient physical arrival verified by ${params.verifierName} (${params.verifierRole.replace('_', ' ')})`,
    metadata: {
      verifier_role: params.verifierRole,
      verifier_name: params.verifierName,
      verified_at: new Date().toISOString(),
    },
    created_at: new Date().toISOString(),
  };

  localReferralEvents.push(event);

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase
        .from('referrals')
        .update({
          current_stage: 'arrival_recorded',
          updated_at: ref.updated_at,
        })
        .eq('id', params.referralId);

      await supabase.from('referral_events').insert(event);
    } catch {
      // Fallback
    }
  }

  return { success: true, error: null };
}

/**
 * STAGE 5: CARE STATUS UPDATED
 * Records clinical evaluation and current condition
 */
export async function updateCareStatus(params: {
  referralId: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  clinicalSummary: string;
  currentCondition: 'admitted_to_labor_ward' | 'under_observation' | 'emergency_c_section' | 'stabilized' | 'transferred_to_icu';
  notes?: string;
}): Promise<{ success: boolean; error: string | null }> {
  const ref = localReferrals.find((r) => r.id === params.referralId);
  if (!ref) {
    return { success: false, error: 'Referral record not found.' };
  }

  if (!isValidStageTransition(ref.current_stage, 'care_status_updated')) {
    return {
      success: false,
      error: `Invalid Stage Transition: Cannot transition from '${ref.current_stage}' to 'care_status_updated'.`,
    };
  }

  ref.current_stage = 'care_status_updated';
  ref.updated_at = new Date().toISOString();

  const event: ReferralEventRecord = {
    id: `refevt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referral_id: params.referralId,
    stage: 'care_status_updated',
    actor_id: params.actorId,
    actor_name: params.actorName,
    actor_role: params.actorRole,
    notes: params.notes || params.clinicalSummary,
    metadata: {
      clinical_summary: params.clinicalSummary,
      current_condition: params.currentCondition,
    },
    created_at: new Date().toISOString(),
  };

  localReferralEvents.push(event);

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase
        .from('referrals')
        .update({
          current_stage: 'care_status_updated',
          updated_at: ref.updated_at,
        })
        .eq('id', params.referralId);

      await supabase.from('referral_events').insert(event);
    } catch {
      // Fallback
    }
  }

  return { success: true, error: null };
}

/**
 * STAGE 6: FOLLOW-UP ASSIGNED (CLOSED LOOP)
 * Strict Rule: "Do not permit a referral to be completed without the required follow-up assignment."
 */
export async function assignFollowUp(params: {
  referralId: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  followUpOwnerName: string;
  requiredAction: string;
  dueDate: string;
  notes?: string;
}): Promise<{ success: boolean; error: string | null; task?: FollowUpTaskRecord }> {
  // STRICT RULE CHECK: Must have named owner, required action, and due date
  if (
    !params.followUpOwnerName ||
    params.followUpOwnerName.trim().length === 0 ||
    !params.requiredAction ||
    params.requiredAction.trim().length === 0 ||
    !params.dueDate
  ) {
    return {
      success: false,
      error: 'Clinical Governance Rule Violation: A referral cannot be closed without a named follow-up owner, required action, and due date.',
    };
  }

  const ref = localReferrals.find((r) => r.id === params.referralId);
  if (!ref) {
    return { success: false, error: 'Referral record not found.' };
  }

  if (!isValidStageTransition(ref.current_stage, 'follow_up_assigned')) {
    return {
      success: false,
      error: `Invalid Stage Transition: Cannot transition from '${ref.current_stage}' to 'follow_up_assigned'.`,
    };
  }

  ref.current_stage = 'follow_up_assigned';
  ref.assigned_follow_up_name = params.followUpOwnerName;
  ref.is_closed = true;
  ref.updated_at = new Date().toISOString();

  const task: FollowUpTaskRecord = {
    id: `tsk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referral_id: params.referralId,
    patient_id: ref.patient_id,
    assigned_to_name: params.followUpOwnerName,
    required_action: params.requiredAction,
    due_date: params.dueDate,
    status: 'pending',
    created_at: new Date().toISOString(),
  };

  localFollowUpTasks.push(task);

  const event: ReferralEventRecord = {
    id: `refevt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referral_id: params.referralId,
    stage: 'follow_up_assigned',
    actor_id: params.actorId,
    actor_name: params.actorName,
    actor_role: params.actorRole,
    notes: params.notes || `Closed loop complete. Follow-up assigned to ${params.followUpOwnerName}: ${params.requiredAction}`,
    metadata: {
      follow_up_owner: params.followUpOwnerName,
      required_action: params.requiredAction,
      due_date: params.dueDate,
      task_id: task.id,
    },
    created_at: new Date().toISOString(),
  };

  localReferralEvents.push(event);

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase
        .from('referrals')
        .update({
          current_stage: 'follow_up_assigned',
          assigned_follow_up_name: params.followUpOwnerName,
          is_closed: true,
          updated_at: ref.updated_at,
        })
        .eq('id', params.referralId);

      await supabase.from('follow_up_tasks').insert(task);
      await supabase.from('referral_events').insert(event);
    } catch {
      // Fallback
    }
  }

  return { success: true, error: null, task };
}

/**
 * Returns all referrals for an authorized facility.
 * Enforces facility-scoped coordinator authorization.
 */
export async function getFacilityReferrals(
  facilityId: string,
  coordinatorFacilityId?: string
): Promise<ReferralRecord[]> {
  // Security Guardrail: Coordinator can only query their authorized facility
  if (coordinatorFacilityId && coordinatorFacilityId !== facilityId) {
    return [];
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('referrals')
        .select('*')
        .eq('facility_id', facilityId)
        .order('created_at', { ascending: false });

      if (!error && data) {
        return data as ReferralRecord[];
      }
    } catch {
      // Fallback
    }
  }

  return localReferrals.filter((r) => r.facility_id === facilityId);
}

/**
 * Returns referrals for a patient
 */
export async function getPatientReferrals(patientId: string): Promise<ReferralRecord[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('referrals')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false });

      if (!error && data) {
        return data as ReferralRecord[];
      }
    } catch {
      // Fallback
    }
  }

  return localReferrals.filter((r) => r.patient_id === patientId);
}

/**
 * Returns referral events (history timeline)
 */
export async function getReferralEvents(referralId: string): Promise<ReferralEventRecord[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('referral_events')
        .select('*')
        .eq('referral_id', referralId)
        .order('created_at', { ascending: true });

      if (!error && data) {
        return data as ReferralEventRecord[];
      }
    } catch {
      // Fallback
    }
  }

  return localReferralEvents
    .filter((e) => e.referral_id === referralId)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}

/**
 * Returns follow-up tasks for a patient
 */
export async function getFollowUpTasks(patientId: string): Promise<FollowUpTaskRecord[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('follow_up_tasks')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false });

      if (!error && data) {
        return data as FollowUpTaskRecord[];
      }
    } catch {
      // Fallback
    }
  }

  return localFollowUpTasks.filter((t) => t.patient_id === patientId);
}
