import {
  calculateReferralSla,
  triggerEscalation,
  resolveEscalation,
  getReferralEscalations,
} from '../services/slaEscalationService';
import { ReferralRecord, ReferralSlaConfig } from '../types';

export interface TestResult {
  testName: string;
  passed: boolean;
  details: string;
}

export interface SlaEscalationSuiteReport {
  suiteName: string;
  timestamp: string;
  allPassed: boolean;
  results: TestResult[];
}

export async function runSlaEscalationTests(): Promise<SlaEscalationSuiteReport> {
  const results: TestResult[] = [];
  const timestamp = new Date().toISOString();

  const testPatient = `test-pat-sla-${Date.now()}`;
  const testFacility = 'fac-dist-hosp-01';

  // Demo short thresholds for automated testing
  const demoSlaConfigs: ReferralSlaConfig[] = [
    {
      id: 'demo-sla-crit-help-req',
      triage_priority: 'critical',
      stage: 'help_requested',
      threshold_minutes: 10,
      warning_threshold_minutes: 5,
      is_demo_config: true,
      updated_at: new Date().toISOString(),
    },
    {
      id: 'demo-sla-crit-hosp-ack',
      triage_priority: 'critical',
      stage: 'hospital_acknowledged',
      threshold_minutes: 15,
      warning_threshold_minutes: 8,
      is_demo_config: true,
      updated_at: new Date().toISOString(),
    },
  ];

  // Test 1: SLA Clock & Overdue Duration Calculation
  let stalledReferralId = '';
  try {
    stalledReferralId = `ref-sla-test-${Date.now()}`;
    const fortyMinutesAgo = new Date(Date.now() - 40 * 60000).toISOString();

    const mockStalledReferral: ReferralRecord = {
      id: stalledReferralId,
      patient_id: testPatient,
      facility_id: testFacility,
      current_stage: 'help_requested',
      triage_priority: 'critical',
      urgency_reason: 'Imminent Eclampsia Risk with hyperreflexia',
      is_closed: false,
      created_at: fortyMinutesAgo,
      created_by: 'asha-104',
      updated_at: fortyMinutesAgo,
      patient_name: 'Savitri Bai',
      facility_name: 'District Civil Hospital [Simulated Prototype Facility]',
    };

    const sla = calculateReferralSla(mockStalledReferral, [], demoSlaConfigs);

    const elapsedCorrect = sla.elapsedMinutes >= 39 && sla.elapsedMinutes <= 41;
    const isOverdue = sla.isBreached === true;
    const statusBreached = sla.slaStatus === 'breached';
    const roleAttributed = sla.responsibleRole.includes('Triage');

    const passed = elapsedCorrect && isOverdue && statusBreached && roleAttributed;

    results.push({
      testName: 'SLA Clock & Overdue Duration Calculation',
      passed,
      details: passed
        ? `Accurately calculated ${sla.elapsedMinutes}m elapsed duration against ${sla.targetSlaMinutes}m threshold. Marked 'breached' with responsible role assigned.`
        : `Calculation failure: elapsed=${sla.elapsedMinutes}, isBreached=${sla.isBreached}, status=${sla.slaStatus}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'SLA Clock & Overdue Duration Calculation',
      passed: false,
      details: `Exception in SLA calculation test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 2: Escalation Persistence & Honest Delivery Reporting
  let createdEscalationId = '';
  try {
    const escRes = await triggerEscalation({
      referralId: stalledReferralId,
      facilityId: testFacility,
      stage: 'help_requested',
      triagePriority: 'critical',
      elapsedMinutes: 40,
      breachedSlaMinutes: 10,
      reason: 'Critical eclampsia referral unacknowledged for 40 minutes (exceeded 10m threshold).',
      actorId: 'coord-dr-priya',
      actorName: 'Dr. Priya Nair',
      actorRole: 'hospital_coordinator',
      escalatedToRole: 'District Maternal Health Supervisor',
      escalatedToName: 'Dr. Sunita Rao (District CMO)',
    });

    if (!escRes.success || !escRes.escalation) {
      throw new Error(`Escalation creation failed: ${escRes.error}`);
    }

    createdEscalationId = escRes.escalation.id;
    const isHonestDelivery = escRes.escalation.delivery_status === 'logged_without_external_gateway';
    const hasNotes = escRes.escalation.delivery_notes.includes('external SMS gateway not configured');
    const hasSupervisor = escRes.escalation.escalated_to_name.includes('Dr. Sunita Rao');

    const passed = isHonestDelivery && hasNotes && hasSupervisor && !escRes.escalation.is_resolved;

    results.push({
      testName: 'Escalation Persistence, Actor Attribution & Honest Delivery Status',
      passed,
      details: passed
        ? `Escalation #${createdEscalationId.slice(0, 8)} persisted with supervisor attribution. Delivery status honestly flagged as 'logged_without_external_gateway' (no fake SMS claims).`
        : `Escalation attributes incorrect: status=${escRes.escalation?.delivery_status}, notes=${escRes.escalation?.delivery_notes}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Escalation Persistence, Actor Attribution & Honest Delivery Status',
      passed: false,
      details: `Exception in escalation trigger test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 3: Deduplication Guardrail (Prevent Duplicate Escalation Floods)
  try {
    // Attempt immediate duplicate trigger for the same unresolved referral and stage
    const dupRes = await triggerEscalation({
      referralId: stalledReferralId,
      facilityId: testFacility,
      stage: 'help_requested',
      triagePriority: 'critical',
      elapsedMinutes: 42,
      breachedSlaMinutes: 10,
      reason: 'Repeated automated sweep check for eclampsia referral.',
      actorId: 'system-sweeper-01',
      actorName: 'Automated Polling Sweeper',
      actorRole: 'system_sweeper',
    });

    const debounced = dupRes.duplicateDebounced === true && !dupRes.success;
    const hasGuardError = dupRes.error?.includes('Deduplication Guard') ?? false;

    // Verify only 1 escalation exists for this referral
    const escalations = await getReferralEscalations(stalledReferralId);
    const countIsOne = escalations.length === 1;

    const passed = debounced && hasGuardError && countIsOne;

    results.push({
      testName: 'Escalation Deduplication Guardrail (Anti-Flooding)',
      passed,
      details: passed
        ? 'Repeated sweep checks safely debounced. Prevented duplicate escalation records for the same unresolved stage breach.'
        : `Deduplication failure: debounced=${debounced}, count=${escalations.length}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Escalation Deduplication Guardrail (Anti-Flooding)',
      passed: false,
      details: `Exception in deduplication test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 4: Role-Based Authorization Enforcement
  try {
    const unauthTriggerRes = await triggerEscalation({
      referralId: `ref-dummy-${Date.now()}`,
      facilityId: testFacility,
      stage: 'help_requested',
      triagePriority: 'urgent',
      elapsedMinutes: 35,
      breachedSlaMinutes: 20,
      reason: 'Unauthorized guest attempting clinical escalation.',
      actorId: 'guest-user-999',
      actorName: 'Random Visitor',
      actorRole: 'unauthorized_guest',
    });

    const unauthResolveRes = await resolveEscalation({
      escalationId: createdEscalationId,
      resolverId: 'guest-user-999',
      resolverName: 'Random Visitor',
      resolverRole: 'unauthorized_guest',
      resolutionNotes: 'Unauthorized close attempt',
    });

    const triggerDenied = !unauthTriggerRes.success && (unauthTriggerRes.error?.includes('Authorization Violation') ?? false);
    const resolveDenied = !unauthResolveRes.success && (unauthResolveRes.error?.includes('Authorization Violation') ?? false);

    const passed = triggerDenied && resolveDenied;

    results.push({
      testName: 'Role-Based Escalation Authorization Enforcement',
      passed,
      details: passed
        ? 'Unauthorized trigger and resolution attempts were strictly rejected with Authorization Violation.'
        : `Authorization failure: triggerDenied=${triggerDenied}, resolveDenied=${resolveDenied}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Role-Based Escalation Authorization Enforcement',
      passed: false,
      details: `Exception in authorization test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // Test 5: Escalation Acknowledgment & Resolution Workflow
  try {
    // Attempt resolve without notes -> should fail
    const blankNotesRes = await resolveEscalation({
      escalationId: createdEscalationId,
      resolverId: 'coord-dr-priya',
      resolverName: 'Dr. Priya Nair',
      resolverRole: 'hospital_coordinator',
      resolutionNotes: '   ', // Blank
    });

    // Valid resolve with clinical explanation
    const validResolveRes = await resolveEscalation({
      escalationId: createdEscalationId,
      resolverId: 'coord-dr-priya',
      resolverName: 'Dr. Priya Nair',
      resolverRole: 'hospital_coordinator',
      resolutionNotes: 'Triage bay 2 prepared. OBGYN registrar dispatched to gate for direct patient transfer.',
    });

    const blankNotesBlocked = !blankNotesRes.success && (blankNotesRes.error?.includes('Resolution Policy Violation') ?? false);
    const validPassed = validResolveRes.success;

    const escalations = await getReferralEscalations(stalledReferralId);
    const resolvedEscalation = escalations.find((e) => e.id === createdEscalationId);
    const markedResolved = resolvedEscalation?.is_resolved === true;

    const passed = blankNotesBlocked && validPassed && markedResolved;

    results.push({
      testName: 'Escalation Acknowledgment & Documented Resolution Workflow',
      passed,
      details: passed
        ? `Escalation #${createdEscalationId.slice(0, 8)} successfully resolved by Dr. Priya Nair with documented clinical actions.`
        : `Resolution failure: blankNotesBlocked=${blankNotesBlocked}, validPassed=${validPassed}, markedResolved=${markedResolved}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Escalation Acknowledgment & Documented Resolution Workflow',
      passed: false,
      details: `Exception in escalation resolution test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  const allPassed = results.every((r) => r.passed);
  return {
    suiteName: 'Phase 7 SLA Clocks & Escalation Engine Test Suite',
    timestamp,
    allPassed,
    results,
  };
}
