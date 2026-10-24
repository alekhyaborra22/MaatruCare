import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  ReferralRecord,
  ReferralEventRecord,
  ReferralStageKey,
  TriagePriority,
  ReferralSlaConfig,
  ReferralEscalationRecord,
  SlaCalculationResult,
  EscalationSweepReport,
} from '../types';

export const RESPONSIBLE_ACTORS_BY_STAGE: Record<ReferralStageKey, string> = {
  help_requested: 'Hospital Triage Coordinator / On-duty Medical Officer',
  hospital_acknowledged: 'Hospital Liaison Nurse / Paramedic Dispatch',
  patient_contacted: 'Emergency Gate Security / Triage Nurse',
  arrival_recorded: 'Senior OBGYN Consultant / Labor Room Team',
  care_status_updated: 'Discharge Coordinator & Assigned Community ASHA',
  follow_up_assigned: 'Designated Community Follow-Up Team',
};

// Prototype illustrative SLA configs
export const DEFAULT_SLA_CONFIGS: ReferralSlaConfig[] = [
  // Critical Priority
  {
    id: 'sla-crit-help-req',
    triage_priority: 'critical',
    stage: 'help_requested',
    threshold_minutes: 10,
    warning_threshold_minutes: 5,
    is_demo_config: true,
    description: 'Initial hospital acknowledgment within 10 minutes [Illustrative]',
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sla-crit-hosp-ack',
    triage_priority: 'critical',
    stage: 'hospital_acknowledged',
    threshold_minutes: 15,
    warning_threshold_minutes: 8,
    is_demo_config: true,
    description: 'Patient in-transit contact within 15 minutes [Illustrative]',
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sla-crit-pat-con',
    triage_priority: 'critical',
    stage: 'patient_contacted',
    threshold_minutes: 30,
    warning_threshold_minutes: 20,
    is_demo_config: true,
    description: 'Physical gate arrival recorded within 30 minutes [Illustrative]',
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sla-crit-arr-rec',
    triage_priority: 'critical',
    stage: 'arrival_recorded',
    threshold_minutes: 45,
    warning_threshold_minutes: 30,
    is_demo_config: true,
    description: 'Clinical care status update within 45 minutes [Illustrative]',
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sla-crit-care-stat',
    triage_priority: 'critical',
    stage: 'care_status_updated',
    threshold_minutes: 60,
    warning_threshold_minutes: 40,
    is_demo_config: true,
    description: 'Mandatory follow-up assignment within 60 minutes [Illustrative]',
    updated_at: new Date().toISOString(),
  },

  // Urgent Priority
  {
    id: 'sla-urg-help-req',
    triage_priority: 'urgent',
    stage: 'help_requested',
    threshold_minutes: 20,
    warning_threshold_minutes: 10,
    is_demo_config: true,
    description: 'Initial hospital acknowledgment within 20 minutes [Illustrative]',
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sla-urg-hosp-ack',
    triage_priority: 'urgent',
    stage: 'hospital_acknowledged',
    threshold_minutes: 30,
    warning_threshold_minutes: 15,
    is_demo_config: true,
    description: 'Patient in-transit contact within 30 minutes [Illustrative]',
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sla-urg-pat-con',
    triage_priority: 'urgent',
    stage: 'patient_contacted',
    threshold_minutes: 60,
    warning_threshold_minutes: 40,
    is_demo_config: true,
    description: 'Physical gate arrival recorded within 60 minutes [Illustrative]',
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sla-urg-arr-rec',
    triage_priority: 'urgent',
    stage: 'arrival_recorded',
    threshold_minutes: 90,
    warning_threshold_minutes: 60,
    is_demo_config: true,
    description: 'Clinical care status update within 90 minutes [Illustrative]',
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sla-urg-care-stat',
    triage_priority: 'urgent',
    stage: 'care_status_updated',
    threshold_minutes: 120,
    warning_threshold_minutes: 90,
    is_demo_config: true,
    description: 'Mandatory follow-up assignment within 120 minutes [Illustrative]',
    updated_at: new Date().toISOString(),
  },

  // Routine Priority
  {
    id: 'sla-rout-help-req',
    triage_priority: 'routine',
    stage: 'help_requested',
    threshold_minutes: 45,
    warning_threshold_minutes: 25,
    is_demo_config: true,
    description: 'Initial hospital acknowledgment within 45 minutes [Illustrative]',
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sla-rout-hosp-ack',
    triage_priority: 'routine',
    stage: 'hospital_acknowledged',
    threshold_minutes: 60,
    warning_threshold_minutes: 30,
    is_demo_config: true,
    description: 'Patient in-transit contact within 60 minutes [Illustrative]',
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sla-rout-pat-con',
    triage_priority: 'routine',
    stage: 'patient_contacted',
    threshold_minutes: 120,
    warning_threshold_minutes: 80,
    is_demo_config: true,
    description: 'Physical gate arrival recorded within 120 minutes [Illustrative]',
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sla-rout-arr-rec',
    triage_priority: 'routine',
    stage: 'arrival_recorded',
    threshold_minutes: 180,
    warning_threshold_minutes: 120,
    is_demo_config: true,
    description: 'Clinical care status update within 180 minutes [Illustrative]',
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sla-rout-care-stat',
    triage_priority: 'routine',
    stage: 'care_status_updated',
    threshold_minutes: 240,
    warning_threshold_minutes: 180,
    is_demo_config: true,
    description: 'Mandatory follow-up assignment within 240 minutes [Illustrative]',
    updated_at: new Date().toISOString(),
  },
];

// In-memory fallback stores
let localSlaConfigs: ReferralSlaConfig[] = [...DEFAULT_SLA_CONFIGS];
const localEscalations: ReferralEscalationRecord[] = [];

/**
 * Returns active SLA configs (from Supabase or local store)
 */
export async function getSlaConfigs(facilityId?: string): Promise<ReferralSlaConfig[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase.from('referral_sla_configs').select('*');
      if (facilityId) {
        query = query.or(`facility_id.is.null,facility_id.eq.${facilityId}`);
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data as ReferralSlaConfig[];
      }
    } catch {
      // Fallback
    }
  }

  return [...localSlaConfigs];
}

/**
 * Updates a configurable SLA threshold
 */
export async function updateSlaConfig(
  configId: string,
  thresholdMinutes: number,
  warningThresholdMinutes: number
): Promise<{ success: boolean; config?: ReferralSlaConfig; error?: string }> {
  if (thresholdMinutes <= 0 || warningThresholdMinutes <= 0) {
    return { success: false, error: 'Threshold values must be greater than 0.' };
  }
  if (warningThresholdMinutes >= thresholdMinutes) {
    return { success: false, error: 'Warning threshold must be strictly less than overdue threshold.' };
  }

  const existing = localSlaConfigs.find((c) => c.id === configId);
  if (existing) {
    existing.threshold_minutes = thresholdMinutes;
    existing.warning_threshold_minutes = warningThresholdMinutes;
    existing.updated_at = new Date().toISOString();
  }

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase
        .from('referral_sla_configs')
        .update({
          threshold_minutes: thresholdMinutes,
          warning_threshold_minutes: warningThresholdMinutes,
          updated_at: new Date().toISOString(),
        })
        .eq('id', configId);
    } catch {
      // Fallback
    }
  }

  return { success: true, config: existing };
}

/**
 * Calculates real-time elapsed duration and SLA status for a referral
 */
export function calculateReferralSla(
  referral: ReferralRecord,
  events: ReferralEventRecord[] = [],
  customConfigs: ReferralSlaConfig[] = localSlaConfigs
): SlaCalculationResult {
  const currentStage = referral.current_stage;
  const priority = referral.triage_priority || 'urgent';

  // Determine stage start timestamp:
  // Find latest event matching current stage, or fallback to referral.updated_at / created_at
  const currentStageEvent = events
    .filter((e) => e.stage === currentStage)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];

  const stageStartedAt = currentStageEvent?.created_at || referral.updated_at || referral.created_at;
  const now = Date.now();
  const startTime = new Date(stageStartedAt).getTime();
  const elapsedMinutes = Math.max(0, (now - startTime) / 60000);

  // Find matching SLA config
  const config = customConfigs.find(
    (c) => c.triage_priority === priority && c.stage === currentStage
  );

  const targetSlaMinutes = config?.threshold_minutes || 30;
  const warningMinutes = config?.warning_threshold_minutes || Math.floor(targetSlaMinutes * 0.6);
  const remainingMinutes = targetSlaMinutes - elapsedMinutes;

  const isBreached = elapsedMinutes >= targetSlaMinutes;
  const isWarning = !isBreached && elapsedMinutes >= warningMinutes;

  // Check if referral is already escalated
  const hasActiveEscalation = localEscalations.some(
    (e) => e.referral_id === referral.id && !e.is_resolved
  );

  let slaStatus: 'normal' | 'warning' | 'breached' | 'escalated' = 'normal';
  if (referral.is_closed) {
    slaStatus = 'normal';
  } else if (hasActiveEscalation || referral.sla_status === 'escalated') {
    slaStatus = 'escalated';
  } else if (isBreached) {
    slaStatus = 'breached';
  } else if (isWarning) {
    slaStatus = 'warning';
  }

  return {
    referralId: referral.id,
    currentStage,
    stageStartedAt,
    elapsedMinutes: Number(elapsedMinutes.toFixed(1)),
    targetSlaMinutes,
    warningMinutes,
    remainingMinutes: Number(remainingMinutes.toFixed(1)),
    isWarning,
    isBreached,
    responsibleRole: RESPONSIBLE_ACTORS_BY_STAGE[currentStage] || 'Triage Clinical Team',
    slaStatus,
  };
}

/**
 * Triggers an escalation for a stalled referral
 * Strictly enforces:
 * 1. Role authorization
 * 2. Deduplication guardrail (no duplicate escalations for same unresolved stage breach)
 * 3. Transparent delivery status (logged_without_external_gateway)
 */
export async function triggerEscalation(params: {
  referralId: string;
  facilityId: string;
  stage: ReferralStageKey;
  triagePriority: TriagePriority;
  elapsedMinutes: number;
  breachedSlaMinutes: number;
  reason: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  escalatedToRole?: string;
  escalatedToName?: string;
  escalatedToPhone?: string;
}): Promise<{
  success: boolean;
  escalation: ReferralEscalationRecord | null;
  duplicateDebounced?: boolean;
  error: string | null;
}> {
  // Authorization check
  const authorizedRoles = [
    'hospital_coordinator',
    'asha_worker',
    'district_supervisor',
    'system_sweeper',
    'senior_consultant',
  ];
  if (!authorizedRoles.includes(params.actorRole)) {
    return {
      success: false,
      escalation: null,
      error: `Authorization Violation: Role '${params.actorRole}' is not permitted to trigger clinical escalations.`,
    };
  }

  // Deduplication check: Do not permit duplicate escalation events for the same unresolved condition
  const existingUnresolved = localEscalations.find(
    (e) =>
      e.referral_id === params.referralId &&
      e.stage === params.stage &&
      !e.is_resolved
  );

  if (existingUnresolved) {
    return {
      success: false,
      escalation: existingUnresolved,
      duplicateDebounced: true,
      error: `Escalation Deduplication Guard: An active escalation (#${existingUnresolved.id.slice(
        0,
        8
      )}) is already open for this stage breach. Duplicate alert prevented.`,
    };
  }

  const escalationId = `esc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const escalation: ReferralEscalationRecord = {
    id: escalationId,
    referral_id: params.referralId,
    facility_id: params.facilityId,
    stage: params.stage,
    elapsed_minutes: Number(params.elapsedMinutes.toFixed(1)),
    breached_sla_minutes: params.breachedSlaMinutes,
    triage_priority: params.triagePriority,
    reason: params.reason,
    escalated_to_role: params.escalatedToRole || 'District Maternal Health Supervisor',
    escalated_to_name: params.escalatedToName || 'Dr. Sunita Rao (District CMO)',
    escalated_to_phone: params.escalatedToPhone || '+91 22 2600 0199',
    delivery_status: 'logged_without_external_gateway',
    delivery_notes:
      'Escalation logged to database & on-screen supervisor queue; external SMS gateway not configured.',
    is_resolved: false,
    created_at: new Date().toISOString(),
    created_by: params.actorId,
  };

  localEscalations.unshift(escalation);

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('referral_escalations').insert(escalation);
      await supabase
        .from('referrals')
        .update({
          sla_status: 'escalated',
          last_escalated_at: escalation.created_at,
        })
        .eq('id', params.referralId);
    } catch {
      // Fallback
    }
  }

  return { success: true, escalation, error: null };
}

/**
 * Resolves an active escalation with documented clinical notes
 */
export async function resolveEscalation(params: {
  escalationId: string;
  resolverId: string;
  resolverName: string;
  resolverRole: string;
  resolutionNotes: string;
}): Promise<{ success: boolean; error: string | null }> {
  // Authorization check
  const authorizedResolvers = [
    'hospital_coordinator',
    'district_supervisor',
    'senior_consultant',
  ];
  if (!authorizedResolvers.includes(params.resolverRole)) {
    return {
      success: false,
      error: `Authorization Violation: Role '${params.resolverRole}' is not authorized to resolve escalations.`,
    };
  }

  if (!params.resolutionNotes || params.resolutionNotes.trim().length === 0) {
    return {
      success: false,
      error: 'Resolution Policy Violation: Documented clinical resolution notes are required to close an escalation.',
    };
  }

  const escalation = localEscalations.find((e) => e.id === params.escalationId);
  if (!escalation) {
    return { success: false, error: 'Escalation record not found.' };
  }

  escalation.is_resolved = true;
  escalation.resolved_by_id = params.resolverId;
  escalation.resolved_by_name = params.resolverName;
  escalation.resolved_at = new Date().toISOString();
  escalation.resolution_notes = params.resolutionNotes.trim();

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase
        .from('referral_escalations')
        .update({
          is_resolved: true,
          resolved_by_id: params.resolverId,
          resolved_by_name: params.resolverName,
          resolved_at: escalation.resolved_at,
          resolution_notes: escalation.resolution_notes,
        })
        .eq('id', params.escalationId);
    } catch {
      // Fallback
    }
  }

  return { success: true, error: null };
}

/**
 * Evaluates all open referrals for a facility and triggers escalations for newly breached referrals
 */
export async function runEscalationSweep(
  facilityId: string,
  openReferrals: ReferralRecord[],
  eventsMap: Record<string, ReferralEventRecord[]>,
  actor: { id: string; name: string; role: string },
  customConfigs: ReferralSlaConfig[] = localSlaConfigs
): Promise<EscalationSweepReport> {
  const facilityReferrals = openReferrals.filter(
    (r) => r.facility_id === facilityId && !r.is_closed
  );

  let breachedCount = 0;
  let newlyEscalatedCount = 0;
  let alreadyEscalatedCount = 0;

  for (const ref of facilityReferrals) {
    const events = eventsMap[ref.id] || [];
    const sla = calculateReferralSla(ref, events, customConfigs);

    if (sla.isBreached) {
      breachedCount++;

      const res = await triggerEscalation({
        referralId: ref.id,
        facilityId: ref.facility_id,
        stage: ref.current_stage,
        triagePriority: ref.triage_priority,
        elapsedMinutes: sla.elapsedMinutes,
        breachedSlaMinutes: sla.targetSlaMinutes,
        reason: `Automated SLA Sweep: Stage '${ref.current_stage}' exceeded target SLA of ${sla.targetSlaMinutes}m (elapsed: ${sla.elapsedMinutes}m). Responsible: ${sla.responsibleRole}.`,
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
      });

      if (res.success) {
        newlyEscalatedCount++;
      } else if (res.duplicateDebounced) {
        alreadyEscalatedCount++;
      }
    }
  }

  return {
    facilityId,
    scannedCount: facilityReferrals.length,
    breachedCount,
    newlyEscalatedCount,
    alreadyEscalatedCount,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Retrieves escalations for a specific referral
 */
export async function getReferralEscalations(
  referralId: string
): Promise<ReferralEscalationRecord[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('referral_escalations')
        .select('*')
        .eq('referral_id', referralId)
        .order('created_at', { ascending: false });

      if (!error && data) {
        return data as ReferralEscalationRecord[];
      }
    } catch {
      // Fallback
    }
  }

  return localEscalations
    .filter((e) => e.referral_id === referralId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

/**
 * Retrieves escalations for a facility
 */
export async function getFacilityEscalations(
  facilityId: string
): Promise<ReferralEscalationRecord[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('referral_escalations')
        .select('*')
        .eq('facility_id', facilityId)
        .order('created_at', { ascending: false });

      if (!error && data) {
        return data as ReferralEscalationRecord[];
      }
    } catch {
      // Fallback
    }
  }

  return localEscalations
    .filter((e) => e.facility_id === facilityId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}
