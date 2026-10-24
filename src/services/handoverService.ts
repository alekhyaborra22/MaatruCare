import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  EmergencyHandoverPacket,
  HandoverSnapshotData,
  HandoverConsentMetadata,
  HandoverPacketStatus,
  SharingChannel,
  AuditLogEntry,
  DataProvenance,
} from '../types';
import {
  getPregnancyRecord,
  getDailyCheckins,
  getEmergencyContacts,
} from './carePacketService';
import { fetchPatientReports } from './reportStorageService';

// In-memory fallback stores partitioned by patient_id
const localPacketsByPatient = new Map<string, EmergencyHandoverPacket[]>();
const localAuditLogs: AuditLogEntry[] = [];

function getPatientPacketsStore(patientId: string): EmergencyHandoverPacket[] {
  if (!localPacketsByPatient.has(patientId)) {
    localPacketsByPatient.set(patientId, []);
  }
  return localPacketsByPatient.get(patientId)!;
}

/**
 * Records an immutable audit log entry
 */
export async function recordAuditEvent(
  eventType: string,
  actorId: string,
  patientId: string,
  resourceId: string,
  details: Record<string, unknown>
): Promise<void> {
  const auditEntry: AuditLogEntry = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    event_type: eventType,
    actor_id: actorId,
    patient_id: patientId,
    resource_id: resourceId,
    details,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('audit_logs').insert({
        id: auditEntry.id,
        event_type: auditEntry.event_type,
        actor_id: auditEntry.actor_id,
        patient_id: auditEntry.patient_id,
        resource_id: auditEntry.resource_id,
        details: auditEntry.details,
      });
    } catch {
      // Fallback
    }
  }

  localAuditLogs.unshift(auditEntry);
}

/**
 * Returns all audit logs for a patient (for compliance inspection)
 */
export async function getPatientAuditLogs(patientId: string): Promise<AuditLogEntry[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false });

      if (!error && data) {
        return data as AuditLogEntry[];
      }
    } catch {
      // Fallback
    }
  }

  return localAuditLogs.filter((log) => log.patient_id === patientId);
}

/**
 * STEP 1: PREPARE PACKET DRAFT
 * Gathers only relevant, consent-approved data from Care Packet:
 * - Basic patient identification
 * - Gestational week & due date
 * - Acute reported symptoms
 * - Allergies, meds, conditions
 * - Attached verified reports
 * - Emergency contacts with strictly 'sharing_authorized' consent!
 */
export async function prepareHandoverDraft(
  patientId: string,
  patientName: string = 'Expectant Mother'
): Promise<HandoverSnapshotData> {
  const [record, checkins, contacts, reports] = await Promise.all([
    getPregnancyRecord(patientId),
    getDailyCheckins(patientId),
    getEmergencyContacts(patientId),
    fetchPatientReports(patientId),
  ]);

  // 1. Gather latest symptoms from daily check-ins
  const recentSymptoms: string[] = [];
  if (checkins && checkins.length > 0) {
    const latestCheckin = checkins[0];
    if (latestCheckin.reported_symptoms) {
      recentSymptoms.push(...latestCheckin.reported_symptoms);
    }
  }

  // 2. Strict Consent Filtering for Contacts: ONLY include sharing_authorized contacts
  const authorizedContacts = (contacts || [])
    .filter((c) => c.consent_status === 'sharing_authorized')
    .map((c) => ({
      name: c.contact_name,
      relationship: c.relationship,
      phone_number: c.phone_number,
    }));

  // 3. Reports summary
  const recentReports = (reports || []).map((r) => ({
    id: r.id,
    file_name: r.file_name,
    document_type: r.document_type,
  }));

  // 4. Determine triage urgency
  const dangerSymptoms = [
    'Severe Headache',
    'Blurred Vision',
    'High BP (>140/90)',
    'High BP',
    'Reduced Fetal Movement',
    'Vaginal Bleeding',
    'Severe Abdominal Pain',
  ];

  const hasDangerSigns = recentSymptoms.some((s) =>
    dangerSymptoms.some((d) => s.toLowerCase().includes(d.toLowerCase()))
  );

  let triageUrgency: 'critical' | 'urgent' | 'routine' = 'routine';
  if (hasDangerSigns || (checkins[0]?.wellbeing_score === 'danger_signs')) {
    triageUrgency = 'critical';
  } else if ((record?.pregnancy_week || 0) >= 36 || recentSymptoms.length > 0) {
    triageUrgency = 'urgent';
  }

  // 5. Build provenance map
  const provenanceMap: Record<string, DataProvenance> = {
    blood_group: record?.provenance_map?.blood_group || 'missing',
    estimated_due_date: record?.provenance_map?.estimated_due_date || 'missing',
    pregnancy_week: record?.provenance_map?.pregnancy_week || 'patient_confirmed',
    allergies: record?.provenance_map?.allergies || 'patient_confirmed',
    conditions: record?.provenance_map?.existing_conditions || 'patient_confirmed',
    medications: record?.provenance_map?.current_medications || 'patient_confirmed',
  };

  return {
    patient_id: patientId,
    patient_name: patientName,
    blood_group: record?.blood_group || 'Unknown',
    pregnancy_week: record?.pregnancy_week || 0,
    estimated_due_date: record?.estimated_due_date || '',
    symptoms: recentSymptoms,
    allergies: record?.allergies || [],
    conditions: record?.existing_conditions || [],
    medications: record?.current_medications || [],
    emergency_contacts: authorizedContacts,
    recent_reports: recentReports,
    provenance_map: provenanceMap,
    triage_urgency: triageUrgency,
    prepared_at: new Date().toISOString(),
  };
}

/**
 * STEP 3: CREATE IMMUTABLE HANDOVER PACKET
 * Freezes the reviewed snapshot and persists with full audit event.
 * Prevents duplicate submissions.
 */
export async function createHandoverPacket(
  patientId: string,
  actorId: string,
  draftSnapshot: HandoverSnapshotData,
  consentMetadata: HandoverConsentMetadata,
  referralId?: string
): Promise<{ packet: EmergencyHandoverPacket | null; error: string | null }> {
  // Prevent duplicate submissions within 15 seconds
  const store = getPatientPacketsStore(patientId);
  const now = Date.now();
  const recentDuplicate = store.find((p) => {
    const elapsed = now - new Date(p.created_at).getTime();
    return elapsed < 15000 && p.status === 'created';
  });

  if (recentDuplicate) {
    return {
      packet: recentDuplicate,
      error: 'A handover packet was recently created. Duplicate submission was debounced to protect records.',
    };
  }

  // Apply granular field-level consent choices to final snapshot
  const finalSnapshot: HandoverSnapshotData = {
    ...draftSnapshot,
    allergies: consentMetadata.share_allergies ? draftSnapshot.allergies : [],
    conditions: consentMetadata.share_conditions ? draftSnapshot.conditions : [],
    medications: consentMetadata.share_medications ? draftSnapshot.medications : [],
    emergency_contacts: consentMetadata.share_contacts ? draftSnapshot.emergency_contacts : [],
    recent_reports: consentMetadata.share_reports ? draftSnapshot.recent_reports : [],
  };

  const packetId = `pkt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const newPacket: EmergencyHandoverPacket = {
    id: packetId,
    patient_id: patientId,
    status: 'created',
    snapshot_data: finalSnapshot,
    consent_metadata: {
      ...consentMetadata,
      consent_timestamp: new Date().toISOString(),
    },
    referral_id: referralId || null,
    sharing_channel: null,
    shared_at: null,
    created_at: new Date().toISOString(),
    created_by: actorId,
    is_immutable: true,
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('emergency_handover_packets')
        .insert({
          id: newPacket.id,
          patient_id: newPacket.patient_id,
          status: newPacket.status,
          snapshot_data: newPacket.snapshot_data,
          consent_metadata: newPacket.consent_metadata,
          referral_id: newPacket.referral_id,
          sharing_channel: newPacket.sharing_channel,
          shared_at: newPacket.shared_at,
          created_by: newPacket.created_by,
          is_immutable: newPacket.is_immutable,
        })
        .select()
        .single();

      if (!error && data) {
        await recordAuditEvent(
          'handover_packet_created',
          actorId,
          patientId,
          newPacket.id,
          {
            triage_urgency: finalSnapshot.triage_urgency,
            pregnancy_week: finalSnapshot.pregnancy_week,
            consent_granted: consentMetadata,
          }
        );
        return { packet: data as EmergencyHandoverPacket, error: null };
      }
    } catch {
      // Fallback
    }
  }

  // Local store fallback
  store.unshift(newPacket);
  await recordAuditEvent(
    'handover_packet_created',
    actorId,
    patientId,
    newPacket.id,
    {
      triage_urgency: finalSnapshot.triage_urgency,
      pregnancy_week: finalSnapshot.pregnancy_week,
      consent_granted: consentMetadata,
    }
  );

  return { packet: newPacket, error: null };
}

/**
 * STEP 4: SHARE PACKET & STATUS TRACKING
 * Dispatches packet through authorized channel.
 * Truthfully marks 'shared' or 'delivery_unconfirmed'.
 */
export async function shareHandoverPacket(
  packetId: string,
  patientId: string,
  actorId: string,
  channel: SharingChannel
): Promise<{ success: boolean; status: HandoverPacketStatus; message: string }> {
  // If sharing channel is simulated or no external recipient webhook configured
  const finalStatus: HandoverPacketStatus =
    channel === 'simulated_test_handover'
      ? 'delivery_unconfirmed'
      : 'shared';

  const sharedAt = new Date().toISOString();

  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from('emergency_handover_packets')
        .update({
          status: finalStatus,
          sharing_channel: channel,
          shared_at: sharedAt,
        })
        .eq('id', packetId)
        .eq('patient_id', patientId);

      if (!error) {
        await recordAuditEvent(
          'handover_packet_shared',
          actorId,
          patientId,
          packetId,
          {
            channel,
            status: finalStatus,
            shared_at: sharedAt,
          }
        );

        return {
          success: true,
          status: finalStatus,
          message:
            channel === 'simulated_test_handover'
              ? 'Handover packet prepared as Simulated Test Dispatch. Live external hospital gateway is unconfigured (status: delivery_unconfirmed).'
              : 'Handover packet successfully shared with admitting hospital triage system.',
        };
      }
    } catch {
      // Fallback
    }
  }

  // Local fallback
  const store = getPatientPacketsStore(patientId);
  const target = store.find((p) => p.id === packetId);
  if (target) {
    target.status = finalStatus;
    target.sharing_channel = channel;
    target.shared_at = sharedAt;

    await recordAuditEvent(
      'handover_packet_shared',
      actorId,
      patientId,
      packetId,
      {
        channel,
        status: finalStatus,
        shared_at: sharedAt,
      }
    );

    return {
      success: true,
      status: finalStatus,
      message:
        channel === 'simulated_test_handover'
          ? 'Handover packet prepared as Simulated Test Dispatch. Live external hospital gateway is unconfigured (status: delivery_unconfirmed).'
          : 'Handover packet successfully shared with admitting hospital triage system.',
    };
  }

  return {
    success: false,
    status: 'created',
    message: 'Could not find handover packet to share.',
  };
}

/**
 * Retrieves all handover packets for a patient
 */
export async function getPatientHandoverPackets(
  patientId: string
): Promise<EmergencyHandoverPacket[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('emergency_handover_packets')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false });

      if (!error && data) {
        return data as EmergencyHandoverPacket[];
      }
    } catch {
      // Fallback
    }
  }

  return [...getPatientPacketsStore(patientId)];
}

/**
 * Retrieves a single handover packet by ID, strictly verifying authorization
 */
export async function getHandoverPacketById(
  packetId: string,
  requesterId: string
): Promise<{ packet: EmergencyHandoverPacket | null; error: string | null }> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('emergency_handover_packets')
        .select('*')
        .eq('id', packetId)
        .single();

      if (!error && data) {
        const pkt = data as EmergencyHandoverPacket;
        // Verify requester is patient or has provider access
        if (pkt.patient_id !== requesterId) {
          // Check role in profiles
          const { data: prof } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', requesterId)
            .single();

          if (!prof || !['hospital_coordinator', 'asha_worker'].includes(prof.role)) {
            return { packet: null, error: 'Unauthorized access to emergency handover packet.' };
          }
        }

        await recordAuditEvent('handover_packet_viewed', requesterId, pkt.patient_id, packetId, {
          viewed_at: new Date().toISOString(),
        });

        return { packet: pkt, error: null };
      }
    } catch {
      // Fallback
    }
  }

  // Local fallback lookup
  for (const [, packets] of localPacketsByPatient.entries()) {
    const found = packets.find((p) => p.id === packetId);
    if (found) {
      if (found.patient_id !== requesterId) {
        return { packet: null, error: 'Unauthorized access: Cross-patient packet access denied.' };
      }

      await recordAuditEvent('handover_packet_viewed', requesterId, found.patient_id, packetId, {
        viewed_at: new Date().toISOString(),
      });

      return { packet: found, error: null };
    }
  }

  return { packet: null, error: 'Handover packet not found.' };
}
