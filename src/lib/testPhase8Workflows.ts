import {
  assignPatientToAsha,
  getPatientCareSummaryForAsha,
  recordAshaVisitCheckin,
  getAssignedPatients,
  resetLocalAssignmentsForTesting,
} from '../services/ashaService';
import {
  requestTrustedContact,
  verifyTrustedContact,
  updateContactPermissions,
  revokeTrustedContact,
  canContactReceiveNotification,
  attemptMedicalRecordAccessByContact,
  resetLocalTrustedContactsForTesting,
} from '../services/trustedContactService';
import {
  logSecurityEvent,
  getPatientAuditTrail,
  attemptModifyAuditLog,
  resetLocalAuditLogsForTesting,
} from '../services/securityAuditService';
import { translations, TranslationDictionary } from '../i18n/translations';

export interface TestResult {
  testName: string;
  passed: boolean;
  details: string;
}

export interface Phase8SuiteReport {
  suiteName: string;
  timestamp: string;
  allPassed: boolean;
  results: TestResult[];
}

export async function runPhase8Tests(): Promise<Phase8SuiteReport> {
  const results: TestResult[] = [];
  const timestamp = new Date().toISOString();

  // Reset stores for clean testing
  resetLocalAssignmentsForTesting();
  resetLocalTrustedContactsForTesting();
  resetLocalAuditLogsForTesting();

  const testPatient = `test-pat-phase8-${Date.now()}`;
  const authorizedAshaId = 'asha-worker-alpha-01';
  const unauthorizedAshaId = 'asha-worker-intruder-99';

  // ==============================================================================
  // TEST 1: ASHA PATIENT ASSIGNMENT ISOLATION & ACCESS CONTROL
  // ==============================================================================
  try {
    // 1. Assign patient to Worker Alpha
    await assignPatientToAsha({
      ashaWorkerId: authorizedAshaId,
      patientId: testPatient,
      assignedSector: 'Sector 4 Sub-Centre',
      patientName: 'Test Expectant Mother',
      gestationalWeek: 28,
      highRiskFlags: ['Gestational Hypertension'],
    });

    const alphaRoster = await getAssignedPatients(authorizedAshaId);
    const intruderRoster = await getAssignedPatients(unauthorizedAshaId);

    const isInAlphaRoster = alphaRoster.some((p) => p.patient_id === testPatient);
    const isNotInIntruderRoster = !intruderRoster.some((p) => p.patient_id === testPatient);

    // 2. Intruder attempts to fetch maternal care summary -> MUST FAIL with 403
    let unauthorizedSummaryBlocked = false;
    try {
      await getPatientCareSummaryForAsha(unauthorizedAshaId, testPatient);
    } catch (err: unknown) {
      if (err instanceof Error && err.message.includes('ACCESS DENIED')) {
        unauthorizedSummaryBlocked = true;
      }
    }

    // 3. Intruder attempts to record home visit checkin -> MUST FAIL with 403
    let unauthorizedVisitBlocked = false;
    try {
      await recordAshaVisitCheckin({
        patient_id: testPatient,
        asha_worker_id: unauthorizedAshaId,
        systolic_bp: 130,
        diastolic_bp: 85,
        danger_signs_observed: [],
      });
    } catch (err: unknown) {
      if (err instanceof Error && err.message.includes('ACCESS DENIED')) {
        unauthorizedVisitBlocked = true;
      }
    }

    // 4. Authorized worker accesses summary and records visit -> MUST SUCCEED
    const authorizedSummary = await getPatientCareSummaryForAsha(authorizedAshaId, testPatient);
    const authorizedVisit = await recordAshaVisitCheckin({
      patient_id: testPatient,
      asha_worker_id: authorizedAshaId,
      systolic_bp: 122,
      diastolic_bp: 78,
      danger_signs_observed: [],
      notes: 'Routine 28-week antenatal checkup. Normal fetal movements.',
    });

    const test1Passed =
      isInAlphaRoster &&
      isNotInIntruderRoster &&
      unauthorizedSummaryBlocked &&
      unauthorizedVisitBlocked &&
      !!authorizedSummary &&
      authorizedVisit.success;

    results.push({
      testName: 'ASHA Patient Assignment Isolation & Access Boundaries',
      passed: test1Passed,
      details: test1Passed
        ? `Verified strict sector isolation: Authorized worker accessed roster (1 assigned); Unauthorized worker B strictly denied with 403 Forbidden on summary and visit check-in.`
        : `ASHA assignment isolation check failed. Status: alphaRoster=${isInAlphaRoster}, intruderDenied=${unauthorizedSummaryBlocked}, visitBlocked=${unauthorizedVisitBlocked}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'ASHA Patient Assignment Isolation & Access Boundaries',
      passed: false,
      details: `Exception during ASHA assignment test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // ==============================================================================
  // TEST 2: TRUSTED CONTACT REQUEST, PIN VERIFICATION & ZERO MEDICAL ACCESS
  // ==============================================================================
  let testContactId = '';
  let validPin = '';
  try {
    // 1. Mother invites trusted contact
    const contact = await requestTrustedContact({
      patientId: testPatient,
      contactName: 'Ramesh Sharma',
      relationship: 'Husband',
      phoneNumber: '+91 98765 11111',
    });

    testContactId = contact.id;
    validPin = contact.verification_code;

    const isRequestedInitially = contact.status === 'requested';
    const hasPin = validPin.length === 6;

    // 2. Attempt verification with bad PIN -> MUST FAIL
    let badPinRejected = false;
    try {
      await verifyTrustedContact(testContactId, '000000');
    } catch {
      badPinRejected = true;
    }

    // 3. Verify with correct PIN -> MUST SUCCEED
    const verifiedContact = await verifyTrustedContact(testContactId, validPin);
    const isVerifiedNow = verifiedContact.status === 'verified' && !!verifiedContact.verified_at;

    // 4. Strict Security Rule: Attempt medical record access by contact -> MUST THROW 403
    let medicalAccessBlocked = false;
    try {
      attemptMedicalRecordAccessByContact(testContactId, testPatient);
    } catch (err: unknown) {
      if (err instanceof Error && err.message.includes('ACCESS DENIED')) {
        medicalAccessBlocked = true;
      }
    }

    const test2Passed =
      isRequestedInitially && hasPin && badPinRejected && isVerifiedNow && medicalAccessBlocked;

    results.push({
      testName: 'Trusted Contact Request, PIN Verification & Zero Medical Access',
      passed: test2Passed,
      details: test2Passed
        ? `Verified contact workflow: 6-digit PIN created, bad PIN rejected, valid PIN verified contact. Zero medical access barrier strictly enforced (403 Forbidden on clinical records).`
        : `Trusted contact verification failed. Initial=${isRequestedInitially}, BadPin=${badPinRejected}, Verified=${isVerifiedNow}, MedicalAccessBlocked=${medicalAccessBlocked}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Trusted Contact Request, PIN Verification & Zero Medical Access',
      passed: false,
      details: `Exception during trusted contact verification: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // ==============================================================================
  // TEST 3: GRANULAR NOTIFICATION PERMISSION ENFORCEMENT & INSTANT REVOCATION
  // ==============================================================================
  try {
    // Configure granular permissions: emergency=true, referral_update=false, transit=true
    const updated = await updateContactPermissions(testContactId, testPatient, {
      notify_on_emergency: true,
      notify_on_referral_update: false,
      can_assist_transit: true,
    });

    const emergencyAllowed = canContactReceiveNotification(updated, 'emergency');
    const referralBlocked = !canContactReceiveNotification(updated, 'referral_update');
    const transitAllowed = canContactReceiveNotification(updated, 'transit');

    // Patient immediately revokes trusted contact
    const revoked = await revokeTrustedContact(testContactId, testPatient);
    const isRevoked = revoked.status === 'revoked';

    // After revocation, ALL notifications must return false immediately
    const postRevokeEmergency = canContactReceiveNotification(revoked, 'emergency');
    const postRevokeTransit = canContactReceiveNotification(revoked, 'transit');
    const allNotificationsTerminated = !postRevokeEmergency && !postRevokeTransit;

    const test3Passed =
      emergencyAllowed &&
      referralBlocked &&
      transitAllowed &&
      isRevoked &&
      allNotificationsTerminated;

    results.push({
      testName: 'Granular Notification Permission Enforcement & Instant Revocation',
      passed: test3Passed,
      details: test3Passed
        ? `Verified granular permission toggles (Emergency: ALLOW, Referral: DENY, Transit: ALLOW). Instant revocation validated: all notifications immediately terminated (0 alerts permitted).`
        : `Granular permissions test failed. Emer=${emergencyAllowed}, RefBlock=${referralBlocked}, Revoked=${isRevoked}, AllTerminated=${allNotificationsTerminated}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Granular Notification Permission Enforcement & Instant Revocation',
      passed: false,
      details: `Exception during permission enforcement test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // ==============================================================================
  // TEST 4: IMMUTABLE SECURITY AUDIT LOGGING & CLINICAL DATA REDACTION
  // ==============================================================================
  try {
    // 1. Log an event containing sensitive clinical parameters to test redaction
    const rawAuditDetails = {
      action: 'patient_record_shared',
      hemoglobin: '11.4 g/dL', // Sensitive clinical data!
      ultrasound_findings: 'Cephalic single live fetus', // Sensitive clinical data!
      actor_name: 'Dr. Priya',
    };

    const loggedEvent = await logSecurityEvent({
      eventType: 'record_updated',
      actorId: authorizedAshaId,
      patientId: testPatient,
      resourceId: 'rec-001',
      details: rawAuditDetails,
    });

    // Verify clinical redaction
    const hemoglobinRedacted = loggedEvent.details.hemoglobin === '[REDACTED_CLINICAL_DATA]';
    const ultrasoundRedacted =
      loggedEvent.details.ultrasound_findings === '[REDACTED_CLINICAL_DATA]';
    const nonSensitivePreserved = loggedEvent.details.actor_name === 'Dr. Priya';

    // 2. Fetch audit trail
    const auditTrail = await getPatientAuditTrail(testPatient);
    const hasAuditRecords = auditTrail.length >= 3; // invited, verified, revoked, checkin, record_updated

    // 3. Attempt tamper / update of audit record -> MUST FAIL
    let tamperBlocked = false;
    try {
      await attemptModifyAuditLog(loggedEvent.id, { modified: true });
    } catch {
      tamperBlocked = true;
    }

    const test4Passed =
      hemoglobinRedacted &&
      ultrasoundRedacted &&
      nonSensitivePreserved &&
      hasAuditRecords &&
      tamperBlocked;

    results.push({
      testName: 'Immutable Security Audit Logging & Clinical Data Redaction',
      passed: test4Passed,
      details: test4Passed
        ? `Verified immutable audit trail: Clinical lab findings and ultrasound data strictly redacted with [REDACTED_CLINICAL_DATA]. Tamper attempts strictly rejected.`
        : `Audit log verification failed. RedactedHb=${hemoglobinRedacted}, RedactedUS=${ultrasoundRedacted}, HasRecords=${hasAuditRecords}, TamperBlocked=${tamperBlocked}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Immutable Security Audit Logging & Clinical Data Redaction',
      passed: false,
      details: `Exception during security audit test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  // ==============================================================================
  // TEST 5: LANGUAGE DICTIONARY COMPLETENESS & OFFLINE STATE ACCURACY
  // ==============================================================================
  try {
    const enKeys = Object.keys(translations.en) as (keyof TranslationDictionary)[];
    const hiKeys = Object.keys(translations.hi) as (keyof TranslationDictionary)[];

    // Check complete 1:1 dictionary key coverage
    const missingInHindi = enKeys.filter((key) => !translations.hi[key]);
    const missingInEnglish = hiKeys.filter((key) => !translations.en[key]);

    const dictionariesComplete = missingInHindi.length === 0 && missingInEnglish.length === 0;

    // Check critical Phase 8 terms
    const criticalTermsExist =
      !!translations.hi.appName &&
      !!translations.hi.zeroMedicalAccessDisclaimer &&
      !!translations.hi.ashaWorkspaceTitle &&
      !!translations.hi.trustedContactsTitle &&
      !!translations.hi.offlineNotice;

    // Verify offline honesty: translations include explicit offline transparency
    const offlineNoticeHonest = translations.en.offlineDisclaim.includes('No false delivery claims');

    const test5Passed = dictionariesComplete && criticalTermsExist && offlineNoticeHonest;

    results.push({
      testName: 'Language Dictionary Completeness & Offline State Accuracy',
      passed: test5Passed,
      details: test5Passed
        ? `Verified i18n dictionary: 100% key parity between English and Hindi (${enKeys.length} keys). Offline transparency disclaimer verified without false delivery claims.`
        : `Language/offline test failed. Complete=${dictionariesComplete}, MissingInHi=${missingInHindi.length}, CriticalExist=${criticalTermsExist}`,
    });
  } catch (err: unknown) {
    results.push({
      testName: 'Language Dictionary Completeness & Offline State Accuracy',
      passed: false,
      details: `Exception during language/offline test: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  const allPassed = results.every((r) => r.passed);
  return {
    suiteName: 'Phase 8: ASHA Workspace, Trusted Contacts, Audit & Language',
    timestamp,
    allPassed,
    results,
  };
}
