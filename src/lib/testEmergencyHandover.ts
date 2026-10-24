import {
  prepareHandoverDraft,
  createHandoverPacket,
  getHandoverPacketById,
  getPatientAuditLogs,
} from '../services/handoverService';
import {
  upsertPregnancyRecord,
  addEmergencyContact,
} from '../services/carePacketService';
import { HandoverConsentMetadata } from '../types';

export interface TestResult {
  testName: string;
  passed: boolean;
  details: string;
}

export interface EmergencyHandoverSuiteReport {
  suiteName: string;
  timestamp: string;
  allPassed: boolean;
  results: TestResult[];
}

export async function runEmergencyHandoverTests(): Promise<EmergencyHandoverSuiteReport> {
  const results: TestResult[] = [];

  const patientCharlie = `test-pat-charlie-${Date.now()}`;
  const patientDelta = `test-pat-delta-${Date.now()}`;

  // Test 1: Draft Preparation & Revoked Consent Filter Guardrails
  try {
    // Setup Patient Charlie's baseline
    await upsertPregnancyRecord({
      patient_id: patientCharlie,
      pregnancy_week: 34,
      blood_group: 'B+',
      allergies: ['Latex'],
      current_medications: ['Labetalol 100mg BID'],
      existing_conditions: ['Gestational Hypertension'],
      provenance_map: {
        blood_group: 'patient_confirmed',
        pregnancy_week: 'patient_confirmed',
      },
    });

    // Add 1 authorized contact and 1 revoked contact
    await addEmergencyContact({
      patient_id: patientCharlie,
      contact_name: 'Anjali Sharma',
      relationship: 'Sister (Primary Escort)',
      phone_number: '+91 98765 43210',
      consent_status: 'sharing_authorized',
      is_primary: true,
    });

    await addEmergencyContact({
      patient_id: patientCharlie,
      contact_name: 'Vikram Singh',
      relationship: 'Neighbor',
      phone_number: '+91 91234 56789',
      consent_status: 'consent_revoked',
      is_primary: false,
    });

    const draft = await prepareHandoverDraft(patientCharlie, 'Charlie Devi');

    const includesAuthorized = draft.emergency_contacts.some((c) => c.name === 'Anjali Sharma');
    const excludesRevoked = !draft.emergency_contacts.some((c) => c.name === 'Vikram Singh');
    const hasWeek = draft.pregnancy_week === 34;
    const hasBloodGroup = draft.blood_group === 'B+';

    const passed = includesAuthorized && excludesRevoked && hasWeek && hasBloodGroup;

    results.push({
      testName: 'Emergency Draft Preparation & Revoked Contact Exclusion',
      passed,
      details: passed
        ? 'Draft synthesized accurately. Revoked-consent contact "Ramesh Sharma" was strictly excluded while authorized escort was retained.'
        : `Filter failure: includesAuthorized=${includesAuthorized}, excludesRevoked=${excludesRevoked}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Emergency Draft Preparation & Revoked Contact Exclusion',
      passed: false,
      details: `Exception during draft preparation test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 2: Field-Level Consent Enforcement (Exclude Unconsented Sections)
  let charliePacketId = '';
  try {
    const draft = await prepareHandoverDraft(patientCharlie, 'Charlie Devi');

    // User explicitly turns OFF medications sharing in consent toggles
    const consentChoices: HandoverConsentMetadata = {
      share_allergies: true,
      share_conditions: true,
      share_medications: false, // EXCLUDED
      share_contacts: true,
      share_reports: true,
      consent_timestamp: new Date().toISOString(),
    };

    const { packet, error } = await createHandoverPacket(
      patientCharlie,
      patientCharlie,
      draft,
      consentChoices
    );

    if (!packet || error) {
      throw new Error(error || 'Packet creation returned null');
    }

    charliePacketId = packet.id;

    // Verify medications were stripped from the snapshot
    const medsStripped = packet.snapshot_data.medications.length === 0;
    // Verify allergies and conditions were retained
    const allergiesRetained = packet.snapshot_data.allergies.includes('Latex');
    const conditionsRetained = packet.snapshot_data.conditions.includes('Gestational Hypertension');

    const passed = medsStripped && allergiesRetained && conditionsRetained;

    results.push({
      testName: 'Field-Level Consent Enforcement (Exclusion from Snapshot)',
      passed,
      details: passed
        ? 'Field-level consent enforced. Unconsented medications were excluded from the snapshot, while consented allergies were retained.'
        : `Consent exclusion failure: medsStripped=${medsStripped}, allergiesRetained=${allergiesRetained}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Field-Level Consent Enforcement (Exclusion from Snapshot)',
      passed: false,
      details: `Exception during field-level consent test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 3: Immutable Packet Creation & Audit Logging
  try {
    const auditLogs = await getPatientAuditLogs(patientCharlie);
    const creationLog = auditLogs.find(
      (log) => log.event_type === 'handover_packet_created' && log.resource_id === charliePacketId
    );

    const hasLog = Boolean(creationLog);
    const logHasActor = creationLog?.actor_id === patientCharlie;

    const passed = hasLog && logHasActor;

    results.push({
      testName: 'Immutable Snapshot Persistence & Security Audit Trail',
      passed,
      details: passed
        ? `Audit log entry verified for packet ${charliePacketId}. Event 'handover_packet_created' successfully recorded.`
        : `Audit logging failure: hasLog=${hasLog}, logHasActor=${logHasActor}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Immutable Snapshot Persistence & Security Audit Trail',
      passed: false,
      details: `Exception during audit trail test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 4: Duplicate Submission Debounce / Idempotence
  try {
    const draft = await prepareHandoverDraft(patientCharlie, 'Charlie Devi');
    const consentChoices: HandoverConsentMetadata = {
      share_allergies: true,
      share_conditions: true,
      share_medications: true,
      share_contacts: true,
      share_reports: true,
      consent_timestamp: new Date().toISOString(),
    };

    // Attempt rapid duplicate creation within 15 seconds
    const duplicateAttempt = await createHandoverPacket(
      patientCharlie,
      patientCharlie,
      draft,
      consentChoices
    );

    // It should debounce and return the existing packet or notify
    const debounced =
      duplicateAttempt.packet?.id === charliePacketId ||
      Boolean(duplicateAttempt.error && duplicateAttempt.error.includes('duplicate'));

    results.push({
      testName: 'Duplicate Submission Debounce & Idempotent Guardrail',
      passed: debounced,
      details: debounced
        ? 'Duplicate submission protection prevented creating duplicate emergency alerts. Handled idempotently.'
        : 'Duplicate submission check failed: second rapid request created duplicate packet.',
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Duplicate Submission Debounce & Idempotent Guardrail',
      passed: false,
      details: `Exception during duplicate debounce test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 5: Unauthorized Access Rejection (Cross-Patient Boundary)
  try {
    // Patient Delta attempts to read Patient Charlie's emergency packet
    const deltaAccess = await getHandoverPacketById(charliePacketId, patientDelta);

    const denied = deltaAccess.packet === null && deltaAccess.error !== null;

    results.push({
      testName: 'Cross-Patient Access Denial (Unauthorized Read Rejection)',
      passed: denied,
      details: denied
        ? `Patient Delta was strictly denied access to Patient Charlie's packet (${deltaAccess.error}). Cross-patient privacy verified.`
        : 'Authorization check failed: Patient Delta was able to read Patient Charlie emergency packet.',
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Cross-Patient Access Denial (Unauthorized Read Rejection)',
      passed: false,
      details: `Exception during unauthorized access test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  const allPassed = results.every((r) => r.passed);
  return {
    suiteName: 'Phase 5: Emergency Handover Packet Test Suite',
    timestamp: new Date().toISOString(),
    allPassed,
    results,
  };
}
