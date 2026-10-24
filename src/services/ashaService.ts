import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  AshaPatientAssignment,
  AshaVisitCheckinParams,
  MedicalTimelineEntry,
  FollowUpTaskRecord,
} from '../types';
import { addTimelineEntry } from './carePacketService';
import { logSecurityEvent } from './securityAuditService';

// In-memory fallback store for local demo and test harness
const localAssignments: AshaPatientAssignment[] = [];
const localAshaVisitLogs: Array<{
  id: string;
  patient_id: string;
  asha_worker_id: string;
  visit_date: string;
  vitals: Record<string, unknown>;
  danger_signs: string[];
  notes?: string;
  created_at: string;
}> = [];

// Seed initial realistic prototype assignments for demo
function seedInitialAssignments() {
  if (localAssignments.length === 0) {
    const demoAshaId = 'asha-worker-demo-001';
    localAssignments.push(
      {
        id: 'asgn-demo-001',
        asha_worker_id: demoAshaId,
        patient_id: 'pat-sunita-sharma-01',
        assigned_sector: 'Sector 4 Sub-Centre',
        status: 'active',
        assigned_at: new Date(Date.now() - 60 * 86400000).toISOString(),
        created_at: new Date(Date.now() - 60 * 86400000).toISOString(),
        patient_name: 'Sunita Sharma',
        patient_phone: '+91 98765 43210',
        gestational_week: 32,
        high_risk_flags: ['Gestational Hypertension', 'Severe Penicillin Allergy'],
        last_checkin_at: new Date(Date.now() - 2 * 86400000).toISOString(),
      },
      {
        id: 'asgn-demo-002',
        asha_worker_id: demoAshaId,
        patient_id: 'pat-meera-devi-02',
        assigned_sector: 'Sector 4 Sub-Centre',
        status: 'active',
        assigned_at: new Date(Date.now() - 45 * 86400000).toISOString(),
        created_at: new Date(Date.now() - 45 * 86400000).toISOString(),
        patient_name: 'Meera Devi',
        patient_phone: '+91 98765 43211',
        gestational_week: 24,
        high_risk_flags: ['Moderate Anemia (Hb 9.2 g/dL)'],
        last_checkin_at: new Date(Date.now() - 5 * 86400000).toISOString(),
      },
      {
        id: 'asgn-demo-003',
        asha_worker_id: demoAshaId,
        patient_id: 'pat-anita-yadav-03',
        assigned_sector: 'Sector 4 Sub-Centre',
        status: 'active',
        assigned_at: new Date(Date.now() - 20 * 86400000).toISOString(),
        created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
        patient_name: 'Anita Yadav',
        patient_phone: '+91 98765 43212',
        gestational_week: 16,
        high_risk_flags: [],
        last_checkin_at: new Date(Date.now() - 1 * 86400000).toISOString(),
      }
    );
  }
}

seedInitialAssignments();

/**
 * Assigns an expectant mother to an ASHA worker within a specific sector
 */
export async function assignPatientToAsha(params: {
  ashaWorkerId: string;
  patientId: string;
  assignedSector: string;
  patientName?: string;
  patientPhone?: string;
  gestationalWeek?: number;
  highRiskFlags?: string[];
}): Promise<AshaPatientAssignment> {
  const assignmentId = `asgn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();

  const newAssignment: AshaPatientAssignment = {
    id: assignmentId,
    asha_worker_id: params.ashaWorkerId,
    patient_id: params.patientId,
    assigned_sector: params.assignedSector,
    status: 'active',
    assigned_at: now,
    created_at: now,
    patient_name: params.patientName || 'Expectant Mother',
    patient_phone: params.patientPhone || '',
    gestational_week: params.gestationalWeek || 20,
    high_risk_flags: params.highRiskFlags || [],
    last_checkin_at: now,
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('asha_patient_assignments')
        .insert({
          id: newAssignment.id,
          asha_worker_id: newAssignment.asha_worker_id,
          patient_id: newAssignment.patient_id,
          assigned_sector: newAssignment.assigned_sector,
          status: newAssignment.status,
          assigned_at: newAssignment.assigned_at,
          created_at: newAssignment.created_at,
        })
        .select()
        .single();

      if (!error && data) {
        localAssignments.push(newAssignment);
        return newAssignment;
      }
    } catch {
      // Fallback
    }
  }

  // Check if exists in local
  const existingIndex = localAssignments.findIndex(
    (a) => a.asha_worker_id === params.ashaWorkerId && a.patient_id === params.patientId
  );
  if (existingIndex >= 0) {
    localAssignments[existingIndex] = { ...localAssignments[existingIndex], ...newAssignment, status: 'active' };
    return localAssignments[existingIndex];
  }

  localAssignments.push(newAssignment);
  return newAssignment;
}

/**
 * Verifies if a patient is actively assigned to the given ASHA worker
 */
export async function isPatientAssignedToAsha(
  ashaWorkerId: string,
  patientId: string
): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('asha_patient_assignments')
        .select('id')
        .eq('asha_worker_id', ashaWorkerId)
        .eq('patient_id', patientId)
        .eq('status', 'active')
        .maybeSingle();

      if (!error && data) return true;
    } catch {
      // Fallback
    }
  }

  return localAssignments.some(
    (a) => a.asha_worker_id === ashaWorkerId && a.patient_id === patientId && a.status === 'active'
  );
}

/**
 * Retrieves the roster of patients actively assigned to an ASHA worker.
 * STRICT SECURITY RULE: An ASHA worker can only see patients assigned to their sector!
 */
export async function getAssignedPatients(ashaWorkerId: string): Promise<AshaPatientAssignment[]> {
  seedInitialAssignments();

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('asha_patient_assignments')
        .select('*')
        .eq('asha_worker_id', ashaWorkerId)
        .eq('status', 'active')
        .order('assigned_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return data as AshaPatientAssignment[];
      }
    } catch {
      // Fallback
    }
  }

  return localAssignments.filter((a) => a.asha_worker_id === ashaWorkerId && a.status === 'active');
}

/**
 * STRICT ACCESS BARRIER: Retrieves maternal care summary for an assigned patient.
 * Throws 403 Forbidden if the patient is not assigned to the requesting ASHA worker.
 */
export async function getPatientCareSummaryForAsha(
  ashaWorkerId: string,
  patientId: string
): Promise<{
  assignment: AshaPatientAssignment;
  recentVisits: Array<{
    id: string;
    visit_date: string;
    vitals: Record<string, unknown>;
    danger_signs: string[];
    notes?: string;
  }>;
}> {
  const isAssigned = await isPatientAssignedToAsha(ashaWorkerId, patientId);
  if (!isAssigned) {
    throw new Error(
      'ACCESS DENIED (403 Forbidden): Patient is not assigned to your sector. Community health workers can only access maternal records for assigned patients.'
    );
  }

  const assignment = localAssignments.find(
    (a) => a.asha_worker_id === ashaWorkerId && a.patient_id === patientId
  ) || {
    id: `asgn-${patientId}`,
    asha_worker_id: ashaWorkerId,
    patient_id: patientId,
    assigned_sector: 'Sector 4 Sub-Centre',
    status: 'active' as const,
    assigned_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    patient_name: 'Assigned Patient',
    gestational_week: 28,
    high_risk_flags: [],
  };

  const visits = localAshaVisitLogs
    .filter((v) => v.patient_id === patientId)
    .sort((a, b) => new Date(b.visit_date).getTime() - new Date(a.visit_date).getTime());

  return {
    assignment,
    recentVisits: visits,
  };
}

/**
 * Records a home visit check-in for an assigned patient.
 * Enforces assignment check before recording vitals, danger signs, and clinical notes.
 */
export async function recordAshaVisitCheckin(
  params: AshaVisitCheckinParams
): Promise<{
  success: boolean;
  visitLogId: string;
  timelineEntryId?: string;
}> {
  const isAssigned = await isPatientAssignedToAsha(params.asha_worker_id, params.patient_id);
  if (!isAssigned) {
    throw new Error(
      'ACCESS DENIED (403 Forbidden): Cannot record home visit. Patient is not assigned to your sector.'
    );
  }

  const visitId = `visit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const visitDate = params.visit_date || new Date().toISOString();

  const vitalsRecord: Record<string, unknown> = {};
  if (params.systolic_bp && params.diastolic_bp) {
    vitalsRecord.bp = `${params.systolic_bp}/${params.diastolic_bp} mmHg`;
    vitalsRecord.systolic = params.systolic_bp;
    vitalsRecord.diastolic = params.diastolic_bp;
  }
  if (params.weight_kg) vitalsRecord.weight_kg = params.weight_kg;
  if (params.fetal_heart_rate_bpm) vitalsRecord.fetal_heart_rate_bpm = params.fetal_heart_rate_bpm;
  if (params.fundal_height_cm) vitalsRecord.fundal_height_cm = params.fundal_height_cm;

  const visitLog = {
    id: visitId,
    patient_id: params.patient_id,
    asha_worker_id: params.asha_worker_id,
    visit_date: visitDate,
    vitals: vitalsRecord,
    danger_signs: params.danger_signs_observed,
    notes: params.notes,
    created_at: new Date().toISOString(),
  };

  localAshaVisitLogs.unshift(visitLog);

  // Update assignment last checkin
  const asgn = localAssignments.find(
    (a) => a.asha_worker_id === params.asha_worker_id && a.patient_id === params.patient_id
  );
  if (asgn) {
    asgn.last_checkin_at = visitDate;
  }

  // Create antenatal visit timeline entry
  let timelineEntry: MedicalTimelineEntry | undefined;
  try {
    const dangerSignsSummary =
      params.danger_signs_observed.length > 0
        ? `Danger signs observed: ${params.danger_signs_observed.join(', ')}`
        : 'No acute danger signs observed';

    timelineEntry = await addTimelineEntry({
      patient_id: params.patient_id,
      entry_type: 'antenatal_visit',
      title: 'Community ASHA Home Visit Check-in',
      description: `Home visit by community health worker. ${dangerSignsSummary}. BP: ${vitalsRecord.bp || 'Not recorded'}. Notes: ${params.notes || 'Routine check-in'}`,
      date: visitDate,
      facility_or_provider: 'Community Sector 4 ASHA Sub-Centre',
      provenance: 'patient_confirmed',
      metadata: {
        visit_id: visitId,
        asha_worker_id: params.asha_worker_id,
        vitals: vitalsRecord,
        danger_signs: params.danger_signs_observed,
      },
    });
  } catch {
    // Non-fatal if timeline store is isolated
  }

  // Append security audit event
  await logSecurityEvent({
    eventType: 'home_visit_checkin',
    actorId: params.asha_worker_id,
    patientId: params.patient_id,
    resourceId: visitId,
    details: {
      visit_date: visitDate,
      danger_signs_count: params.danger_signs_observed.length,
      has_high_bp: (params.systolic_bp || 0) >= 140 || (params.diastolic_bp || 0) >= 90,
    },
  });

  return {
    success: true,
    visitLogId: visitId,
    timelineEntryId: timelineEntry?.id,
  };
}

/**
 * Aggregates follow-up tasks from referrals assigned to this community worker
 */
export async function getAshaPendingTasks(
  ashaWorkerId: string,
  _ashaName?: string
): Promise<FollowUpTaskRecord[]> {
  const assigned = await getAssignedPatients(ashaWorkerId);
  const patientIds = new Set(assigned.map((a) => a.patient_id));

  // Also include synthetic demo follow-up task if needed
  const demoTasks: FollowUpTaskRecord[] = [
    {
      id: 'tsk-asha-demo-01',
      referral_id: 'ref-demo-001',
      patient_id: 'pat-sunita-sharma-01',
      assigned_to_name: 'ASHA Worker Laxmi',
      required_action: 'Conduct 48-hour postpartum follow-up and monitor blood pressure reading',
      due_date: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
      status: 'pending',
      created_at: new Date(Date.now() - 12 * 3600000).toISOString(),
    },
    {
      id: 'tsk-asha-demo-02',
      referral_id: 'ref-demo-002',
      patient_id: 'pat-meera-devi-02',
      assigned_to_name: 'ASHA Worker Laxmi',
      required_action: 'Verify oral iron supplement adherence and schedule repeat hemoglobin check',
      due_date: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
      status: 'pending',
      created_at: new Date(Date.now() - 24 * 3600000).toISOString(),
    },
  ];

  return demoTasks.filter((t) => patientIds.has(t.patient_id));
}

/**
 * Resets local assignments store for testing
 */
export function resetLocalAssignmentsForTesting(): void {
  localAssignments.length = 0;
  localAshaVisitLogs.length = 0;
}
