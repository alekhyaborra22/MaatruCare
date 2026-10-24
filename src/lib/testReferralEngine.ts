import {
  requestReferral,
  acknowledgeReferral,
  recordPatientContact,
  recordArrival,
  updateCareStatus,
  assignFollowUp,
  getReferralEvents,
  getFacilityReferrals,
} from '../services/referralService';
import { ReferralStageKey } from '../types';

export interface TestResult {
  testName: string;
  passed: boolean;
  details: string;
}

export interface ReferralEngineSuiteReport {
  suiteName: string;
  timestamp: string;
  allPassed: boolean;
  results: TestResult[];
}

export async function runReferralEngineTests(): Promise<ReferralEngineSuiteReport> {
  const results: TestResult[] = [];
  const timestamp = new Date().toISOString();

  // Test 1: Full 6-Stage Closed-Loop Referral Lifecycle
  try {
    const patient1 = `test-pat-lifecycle-${Date.now()}`;
    const facilityId = 'fac-dist-hosp-01';

    // Stage 1: Help Requested
    const reqRes = await requestReferral({
      patientId: patient1,
      facilityId,
      triagePriority: 'critical',
      urgencyReason: 'Severe Eclampsia Risk (BP 160/105) with hyperreflexia',
      actorId: 'asha-104',
      actorName: 'Sunita Devi (ASHA #104)',
      actorRole: 'asha_worker',
      patientName: 'Devi Shanti',
      notes: 'Emergency transfer initiated; vitals stabilized en route.',
    });

    if (!reqRes.referral) {
      throw new Error(`Failed at Stage 1: ${reqRes.error}`);
    }
    const refId = reqRes.referral.id;

    // Stage 2: Hospital Acknowledged
    const ackRes = await acknowledgeReferral({
      referralId: refId,
      coordinatorId: 'coord-dr-priya',
      coordinatorName: 'Dr. Priya Nair',
      facilityId,
      bayAssignment: 'Labor HDU Bay 3',
      notes: 'Triage bay reserved. Anesthetist and OBGYN alerted.',
    });
    if (!ackRes.success) throw new Error(`Failed at Stage 2: ${ackRes.error}`);

    // Stage 3: Patient Contacted
    const contactRes = await recordPatientContact({
      referralId: refId,
      actorId: 'coord-dr-priya',
      actorName: 'Dr. Priya Nair',
      actorRole: 'hospital_coordinator',
      contactOutcome: 'contact_successful',
      notes: 'Reached ambulance paramedic; patient ETA 8 mins.',
      estimatedArrivalMinutes: 8,
    });
    if (!contactRes.success) throw new Error(`Failed at Stage 3: ${contactRes.error}`);

    // Stage 4: Arrival Recorded
    const arrivalRes = await recordArrival({
      referralId: refId,
      actorId: 'nurse-geeta',
      actorName: 'Sister Geeta',
      actorRole: 'triage_nurse',
      verifierRole: 'triage_nurse',
      verifierName: 'Sister Geeta',
      notes: 'Direct wheelchair transfer into HDU Bay 3.',
    });
    if (!arrivalRes.success) throw new Error(`Failed at Stage 4: ${arrivalRes.error}`);

    // Stage 5: Care Status Updated
    const careRes = await updateCareStatus({
      referralId: refId,
      actorId: 'dr-kulkarni',
      actorName: 'Dr. M. K. Kulkarni',
      actorRole: 'senior_consultant',
      currentCondition: 'admitted_to_labor_ward',
      clinicalSummary: 'Magnesium sulfate loading dose administered. BP down to 135/88. FHR 140 bpm.',
    });
    if (!careRes.success) throw new Error(`Failed at Stage 5: ${careRes.error}`);

    // Stage 6: Follow-Up Assigned (Closed Loop)
    const followUpRes = await assignFollowUp({
      referralId: refId,
      actorId: 'dr-kulkarni',
      actorName: 'Dr. M. K. Kulkarni',
      actorRole: 'senior_consultant',
      followUpOwnerName: 'Sunita Devi (ASHA #104) & PHC Sector 4 Medical Officer',
      requiredAction: '48h post-discharge home visit for BP check and proteinuria dipstick test.',
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      notes: 'Closed loop complete: patient stabilized and community follow-up ownership assigned.',
    });
    if (!followUpRes.success || !followUpRes.task) throw new Error(`Failed at Stage 6: ${followUpRes.error}`);

    // Verify audit trail has all 6 stages
    const events = await getReferralEvents(refId);
    const stagesInOrder: ReferralStageKey[] = [
      'help_requested',
      'hospital_acknowledged',
      'patient_contacted',
      'arrival_recorded',
      'care_status_updated',
      'follow_up_assigned',
    ];
    const eventStages = events.map((e) => e.stage);
    const allStagesRecorded = stagesInOrder.every((st) => eventStages.includes(st));

    const passed = allStagesRecorded && followUpRes.task.assigned_to_name.includes('Sunita Devi');

    results.push({
      testName: 'Complete 6-Stage Closed-Loop Referral Lifecycle',
      passed,
      details: passed
        ? `Successfully transitioned through all 6 sequential stages. Referral closed with follow-up task #${followUpRes.task.id.slice(0, 8)}.`
        : `Lifecycle mismatch: recorded stages = [${eventStages.join(', ')}]`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Complete 6-Stage Closed-Loop Referral Lifecycle',
      passed: false,
      details: `Exception during full lifecycle test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 2: Invalid Stage Transition Rejection
  try {
    const patient2 = `test-pat-invalid-trans-${Date.now()}`;
    const facilityId = 'fac-dist-hosp-01';

    const reqRes = await requestReferral({
      patientId: patient2,
      facilityId,
      triagePriority: 'urgent',
      urgencyReason: 'Premature rupture of membranes at 35 weeks',
      actorId: 'asha-104',
      actorName: 'Sunita Devi',
      actorRole: 'asha_worker',
    });

    if (!reqRes.referral) throw new Error('Setup failed');
    const refId = reqRes.referral.id;

    // Attempt illegal jump from Stage 1 (help_requested) straight to Stage 4 (arrival_recorded)
    const illegalJumpRes = await recordArrival({
      referralId: refId,
      actorId: 'nurse-geeta',
      actorName: 'Sister Geeta',
      actorRole: 'triage_nurse',
      verifierRole: 'triage_nurse',
      verifierName: 'Sister Geeta',
    });

    // Attempt illegal jump from Stage 1 straight to Stage 6 (follow_up_assigned)
    const illegalCloseRes = await assignFollowUp({
      referralId: refId,
      actorId: 'dr-kulkarni',
      actorName: 'Dr. M. K. Kulkarni',
      actorRole: 'senior_consultant',
      followUpOwnerName: 'Sunita Devi',
      requiredAction: 'Home visit',
      dueDate: '2026-11-01',
    });

    const jumpBlocked = !illegalJumpRes.success && (illegalJumpRes.error?.includes('Invalid Stage Transition') ?? false);
    const closeBlocked = !illegalCloseRes.success && (illegalCloseRes.error?.includes('Invalid Stage Transition') ?? false);
    const passed = jumpBlocked && closeBlocked;

    results.push({
      testName: 'Invalid Stage Transition & Sequence Skipping Rejection',
      passed,
      details: passed
        ? 'Strict sequential state machine rejected stage skips: Stage 1 -> 4 blocked and Stage 1 -> 6 blocked.'
        : `Transition guards failed: jumpBlocked=${jumpBlocked}, closeBlocked=${closeBlocked}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Invalid Stage Transition & Sequence Skipping Rejection',
      passed: false,
      details: `Exception in transition test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 3: Unauthorized Facility Access Rejection
  try {
    const patient3 = `test-pat-facility-sec-${Date.now()}`;
    const facilityAlpha = 'fac-dist-hosp-01';
    const facilityBeta = 'fac-subdist-hosp-02';

    // Create referral routed to Facility Alpha
    const reqRes = await requestReferral({
      patientId: patient3,
      facilityId: facilityAlpha,
      triagePriority: 'urgent',
      urgencyReason: 'Active labor with meconium stained amniotic fluid',
      actorId: 'asha-104',
      actorName: 'Sunita Devi',
      actorRole: 'asha_worker',
    });

    if (!reqRes.referral) throw new Error('Setup failed');
    const refId = reqRes.referral.id;

    // Coordinator from Facility Beta attempts to acknowledge referral for Facility Alpha
    const rogueAckRes = await acknowledgeReferral({
      referralId: refId,
      coordinatorId: 'coord-facility-beta',
      coordinatorName: 'Unauthorized Coordinator',
      facilityId: facilityBeta, // Facility mismatch!
      bayAssignment: 'Unauthorized Bay',
    });

    // Cross-facility isolation query test
    const crossFacilityQuery = await getFacilityReferrals(facilityAlpha, facilityBeta);

    const ackDenied = !rogueAckRes.success && (rogueAckRes.error?.includes('Security Authorization Violation') ?? false);
    const queryDenied = crossFacilityQuery.length === 0;
    const passed = ackDenied && queryDenied;

    results.push({
      testName: 'Facility-Scoped Coordinator Security Guardrails',
      passed,
      details: passed
        ? 'Cross-facility acknowledgment rejected with Security Authorization Violation. Query isolation returned 0 records.'
        : `Security failure: ackDenied=${ackDenied}, queryDenied=${queryDenied}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Facility-Scoped Coordinator Security Guardrails',
      passed: false,
      details: `Exception in facility security test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 4: Missing Follow-up Owner/Action Blocks Stage 6 Completion
  try {
    const patient4 = `test-pat-followup-rule-${Date.now()}`;
    const facilityId = 'fac-dist-hosp-01';

    const reqRes = await requestReferral({
      patientId: patient4,
      facilityId,
      triagePriority: 'routine',
      urgencyReason: 'Oligohydramnios (AFI 6 cm) detected on routine ultrasound scan',
      actorId: 'asha-104',
      actorName: 'Sunita Devi',
      actorRole: 'asha_worker',
    });
    if (!reqRes.referral) throw new Error('Setup failed');
    const refId = reqRes.referral.id;

    // Advance to Stage 5 legitimately
    await acknowledgeReferral({ referralId: refId, coordinatorId: 'coord-dr-priya', coordinatorName: 'Dr. Priya', facilityId });
    await recordPatientContact({ referralId: refId, actorId: 'coord-dr-priya', actorName: 'Dr. Priya', actorRole: 'hospital_coordinator', contactOutcome: 'contact_successful' });
    await recordArrival({ referralId: refId, actorId: 'nurse-geeta', actorName: 'Sister Geeta', actorRole: 'triage_nurse', verifierRole: 'triage_nurse', verifierName: 'Sister Geeta' });
    await updateCareStatus({ referralId: refId, actorId: 'dr-kulkarni', actorName: 'Dr. Kulkarni', actorRole: 'senior_consultant', currentCondition: 'under_observation', clinicalSummary: 'Hydration therapy started. Fetal biophysical profile reassuring.' });

    // Attempt Stage 6 with missing follow-up owner
    const missingOwnerRes = await assignFollowUp({
      referralId: refId,
      actorId: 'dr-kulkarni',
      actorName: 'Dr. Kulkarni',
      actorRole: 'senior_consultant',
      followUpOwnerName: '', // BLANK
      requiredAction: 'Weekly ultrasound follow-up',
      dueDate: '2026-11-05',
    });

    // Attempt Stage 6 with missing required action
    const missingActionRes = await assignFollowUp({
      referralId: refId,
      actorId: 'dr-kulkarni',
      actorName: 'Dr. Kulkarni',
      actorRole: 'senior_consultant',
      followUpOwnerName: 'Sunita Devi (ASHA)',
      requiredAction: '   ', // WHITESPACE
      dueDate: '2026-11-05',
    });

    const ownerBlocked = !missingOwnerRes.success && (missingOwnerRes.error?.includes('Clinical Governance Rule Violation') ?? false);
    const actionBlocked = !missingActionRes.success && (missingActionRes.error?.includes('Clinical Governance Rule Violation') ?? false);
    const passed = ownerBlocked && actionBlocked;

    results.push({
      testName: 'Mandatory Follow-up Ownership Rule Enforcement',
      passed,
      details: passed
        ? 'Referral closure blocked when follow-up owner or required action was blank. "Never end at an alert" rule strictly enforced.'
        : `Rule enforcement failure: ownerBlocked=${ownerBlocked}, actionBlocked=${actionBlocked}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Mandatory Follow-up Ownership Rule Enforcement',
      passed: false,
      details: `Exception in follow-up enforcement test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 5: Idempotent Duplicate Referral Prevention
  try {
    const patient5 = `test-pat-duplicate-${Date.now()}`;
    const facilityId = 'fac-dist-hosp-01';

    // First request
    const firstReq = await requestReferral({
      patientId: patient5,
      facilityId,
      triagePriority: 'critical',
      urgencyReason: 'Severe antepartum hemorrhage',
      actorId: 'asha-104',
      actorName: 'Sunita Devi',
      actorRole: 'asha_worker',
    });

    if (!firstReq.referral) throw new Error('First request failed');

    // Immediate second request (simulating rapid accidental double-tap on ASHA tablet)
    const secondReq = await requestReferral({
      patientId: patient5,
      facilityId,
      triagePriority: 'critical',
      urgencyReason: 'Severe antepartum hemorrhage',
      actorId: 'asha-104',
      actorName: 'Sunita Devi',
      actorRole: 'asha_worker',
    });

    const debounced = secondReq.error !== null && secondReq.error.includes('debounced');
    const returnedSameRef = secondReq.referral?.id === firstReq.referral.id;
    const passed = debounced && returnedSameRef;

    results.push({
      testName: 'Idempotent Duplicate Referral Prevention (Debounce)',
      passed,
      details: passed
        ? `Rapid duplicate request safely debounced. Returned existing active referral #${firstReq.referral.id.slice(0, 8)} to protect hospital triage.`
        : `Debounce failure: debounced=${debounced}, returnedSameRef=${returnedSameRef}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Idempotent Duplicate Referral Prevention (Debounce)',
      passed: false,
      details: `Exception in duplicate debounce test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  const allPassed = results.every((r) => r.passed);
  return {
    suiteName: 'Phase 6 Closed-Loop Referral Engine Test Suite',
    timestamp,
    allPassed,
    results,
  };
}
