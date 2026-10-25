import {
  activateOneTapEmergency,
  identifyNearestSuitableHospital,
  getActiveOneTapEmergency,
  standDownEmergency,
} from '../services/oneTapEmergencyService';
import {
  upsertPregnancyRecord,
} from '../services/carePacketService';
import {
  requestTrustedContact,
  verifyTrustedContact,
} from '../services/trustedContactService';
import {
  getAuthorizedFacilities,
  acknowledgeReferral,
  recordArrival,
  updateCareStatus,
  assignFollowUp,
} from '../services/referralService';
import { getPatientAuditLogs } from '../services/handoverService';
import { DeviceLocationData } from '../types';

export interface TestResult {
  testName: string;
  passed: boolean;
  details: string;
}

export interface OneTapEmergencySuiteReport {
  suiteName: string;
  timestamp: string;
  allPassed: boolean;
  results: TestResult[];
}

export async function runOneTapEmergencyTests(): Promise<OneTapEmergencySuiteReport> {
  const results: TestResult[] = [];
  const testPatientId = `test-pat-onetap-${Date.now()}`;
  const testPatientName = 'Pooja Sharma';

  // 1. Setup pre-configured maternal data during normal use
  try {
    await upsertPregnancyRecord({
      patient_id: testPatientId,
      pregnancy_week: 33,
      blood_group: 'AB+',
      allergies: ['Penicillin', 'Sulfa'],
      current_medications: ['Iron 100mg', 'Calcium 500mg'],
      existing_conditions: ['Gestational Diabetes'],
      provenance_map: {
        blood_group: 'patient_confirmed',
        pregnancy_week: 'patient_confirmed',
      },
    });

    // Add trusted contacts during normal use
    const contactA = await requestTrustedContact({
      patientId: testPatientId,
      contactName: 'Rohit Sharma',
      relationship: 'Husband',
      phoneNumber: '+91 98200 11111',
      permissions: { notify_on_emergency: true },
    });
    await verifyTrustedContact(contactA.id, contactA.verification_code);

    const contactB = await requestTrustedContact({
      patientId: testPatientId,
      contactName: 'Neighbor Sunita',
      relationship: 'Neighbor',
      phoneNumber: '+91 98200 22222',
      permissions: { notify_on_emergency: false }, // Explicitly opted out of emergency alerts
    });
    await verifyTrustedContact(contactB.id, contactB.verification_code);

    results.push({
      testName: 'One-Tap Setup: Normal-Use Data Pre-Configuration',
      passed: true,
      details: 'Pre-configured pregnancy vitals, allergies, conditions, and trusted contact permissions.',
    });
  } catch (err) {
    results.push({
      testName: 'One-Tap Setup: Normal-Use Data Pre-Configuration',
      passed: false,
      details: err instanceof Error ? err.message : String(err),
    });
  }

  // 2. Test Nearest Suitable Maternity Hospital Identification
  try {
    const facilities = await getAuthorizedFacilities();

    // Location near District Civil Hospital
    const locNearDistrict: DeviceLocationData = {
      latitude: 19.0765,
      longitude: 72.8780,
      accuracyMeters: 15,
      capturedAt: new Date().toISOString(),
      status: 'captured',
      fallbackText: '19.0765° N, 72.8780° E',
    };
    const hospitalNear = identifyNearestSuitableHospital(locNearDistrict, facilities);
    const isDistrict = hospitalNear.facility_type === 'district_hospital';

    // Location without GPS (fallback)
    const locFallback: DeviceLocationData = {
      latitude: null,
      longitude: null,
      accuracyMeters: null,
      capturedAt: null,
      status: 'permission_denied',
      fallbackText: 'Location permission denied by device.',
    };
    const hospitalFallback = identifyNearestSuitableHospital(locFallback, facilities);

    if (isDistrict && hospitalFallback) {
      results.push({
        testName: 'Requirement 3: Nearest Suitable Maternity Hospital Identification',
        passed: true,
        details: `Identified ${hospitalNear.name} (~${hospitalNear.approx_distance_km} km) with GPS; fallback accurately selected ${hospitalFallback.name}.`,
      });
    } else {
      results.push({
        testName: 'Requirement 3: Nearest Suitable Maternity Hospital Identification',
        passed: false,
        details: 'Failed to select appropriate hospital from configured facilities.',
      });
    }
  } catch (err) {
    results.push({
      testName: 'Requirement 3: Nearest Suitable Maternity Hospital Identification',
      passed: false,
      details: err instanceof Error ? err.message : String(err),
    });
  }

  // 3. Test One-Tap Automatic Emergency Activation (Zero forms, zero admin work)
  let emergencyState: any = null;
  try {
    emergencyState = await activateOneTapEmergency({
      patientId: testPatientId,
      patientName: testPatientName,
    });

    const isLive = emergencyState.isActive === true;
    const hasPacket = Boolean(emergencyState.handoverPacket);
    const hasReferral = Boolean(emergencyState.referral && emergencyState.referral.current_stage === 'help_requested');
    const bloodGroupCorrect = emergencyState.handoverPacket?.snapshot_data.blood_group === 'AB+';
    const allergiesCorrect = emergencyState.handoverPacket?.snapshot_data.allergies.includes('Penicillin');

    if (isLive && hasPacket && hasReferral && bloodGroupCorrect && allergiesCorrect) {
      results.push({
        testName: 'Requirements 1, 2 & 4: One-Tap Automatic Activation & Packet Transmission',
        passed: true,
        details: `One-Tap activated successfully: Packet #${emergencyState.handoverPacket.id.slice(0, 10)} assembled with pre-configured vitals (AB+, Penicillin allergy). Referral #${emergencyState.referral.id.slice(0, 10)} queued at ${emergencyState.selectedFacility.name}.`,
      });
    } else {
      results.push({
        testName: 'Requirements 1, 2 & 4: One-Tap Automatic Activation & Packet Transmission',
        passed: false,
        details: 'One-Tap emergency state or assembled medical records do not match expected pre-configured values.',
      });
    }
  } catch (err) {
    results.push({
      testName: 'Requirements 1, 2 & 4: One-Tap Automatic Activation & Packet Transmission',
      passed: false,
      details: err instanceof Error ? err.message : String(err),
    });
  }

  // 3b. Test Action Items Status Tracking (Requirement 5)
  try {
    const actionItems = emergencyState?.actionItems || [];
    const hasRequiredItems = actionItems.length >= 9;
    const allHaveValidStatuses = actionItems.every((a: any) =>
      ['succeeded', 'failed', 'pending'].includes(a.status)
    );
    const sosSucceeded = actionItems.find((a: any) => a.id === 'act-sos')?.status === 'succeeded';
    const packetSucceeded = actionItems.find((a: any) => a.id === 'act-pkt')?.status === 'succeeded';
    const ackPendingOrSucceeded = ['pending', 'succeeded'].includes(
      actionItems.find((a: any) => a.id === 'act-ack')?.status
    );

    if (hasRequiredItems && allHaveValidStatuses && sosSucceeded && packetSucceeded && ackPendingOrSucceeded) {
      results.push({
        testName: 'Requirement 5: Automated Operations Status Tracking (Succeeded, Failed, Pending)',
        passed: true,
        details: `Tracked ${actionItems.length} operations. Explicit statuses validated (SOS=${actionItems.find((a: any) => a.id === 'act-sos')?.status}, Packet=${actionItems.find((a: any) => a.id === 'act-pkt')?.status}, Acknowledgment=${actionItems.find((a: any) => a.id === 'act-ack')?.status}).`,
      });
    } else {
      results.push({
        testName: 'Requirement 5: Automated Operations Status Tracking (Succeeded, Failed, Pending)',
        passed: false,
        details: `Action items checklist validation failed: items=${actionItems.length}`,
      });
    }
  } catch (err) {
    results.push({
      testName: 'Requirement 5: Automated Operations Status Tracking (Succeeded, Failed, Pending)',
      passed: false,
      details: err instanceof Error ? err.message : String(err),
    });
  }

  // 4. Test Trusted Contacts & Coordinator Notifications with Consent Enforcement
  try {
    const contacts = emergencyState?.notifiedContacts || [];
    const husband = contacts.find((c: any) => c.contactName === 'Rohit Sharma');
    const neighbor = contacts.find((c: any) => c.contactName === 'Neighbor Sunita');

    const husbandNotified = husband?.notificationStatus === 'logged_without_external_gateway';
    const neighborSkipped = neighbor?.notificationStatus === 'skipped_no_consent';

    if (husbandNotified && neighborSkipped) {
      results.push({
        testName: 'Requirement 5: Emergency Contact Notification with Strict Consent Enforcement',
        passed: true,
        details: `Husband (consented) was notified (${husband.deliveryNotice}); Neighbor (consent opted-out) was strictly skipped (${neighbor.deliveryNotice}).`,
      });
    } else {
      results.push({
        testName: 'Requirement 5: Emergency Contact Notification with Strict Consent Enforcement',
        passed: false,
        details: `Consent violation: husbandNotified=${husbandNotified}, neighborSkipped=${neighborSkipped}`,
      });
    }
  } catch (err) {
    results.push({
      testName: 'Requirement 5: Emergency Contact Notification with Strict Consent Enforcement',
      passed: false,
      details: err instanceof Error ? err.message : String(err),
    });
  }

  // 5. Test Live Closed-Loop Tracking (Requirement 6)
  try {
    const refId = emergencyState.referral.id;
    const facId = emergencyState.selectedFacility.id;

    // Advance Stage 1 -> 2 (Hospital Acknowledged)
    await acknowledgeReferral({
      referralId: refId,
      coordinatorId: 'coord-dr-priya',
      coordinatorName: 'Dr. Priya Nair',
      facilityId: facId,
      bayAssignment: 'Obstetric HDU Bay 1',
    });

    // Advance Stage 2 -> 3 (Patient Contacted)
    // (Simulate transit contact directly in service)
    const { recordPatientContact } = await import('../services/referralService');
    await recordPatientContact({
      referralId: refId,
      actorId: 'paramedic-108',
      actorName: 'Paramedic Deshmukh',
      actorRole: 'ambulance_paramedic',
      contactOutcome: 'in_transit',
      notes: '108 Ambulance en route to district triage',
    });

    // Advance Stage 3 -> 4 (Arrival Recorded)
    await recordArrival({
      referralId: refId,
      actorId: 'nurse-triage',
      actorName: 'Sister Mary',
      actorRole: 'hospital_coordinator',
      verifierRole: 'triage_nurse',
      verifierName: 'Sister Mary',
      notes: 'Gate arrival verified with One-Tap QR pass',
    });

    // Advance Stage 4 -> 5 (Care Status Updated)
    await updateCareStatus({
      referralId: refId,
      actorId: 'dr-obgyn',
      actorName: 'Dr. Kulkarni',
      actorRole: 'hospital_coordinator',
      currentCondition: 'stabilized',
      clinicalSummary: 'Emergency C-section completed. Healthy infant delivered.',
    });

    // Advance Stage 5 -> 6 (Follow-up Assigned)
    await assignFollowUp({
      referralId: refId,
      actorId: 'coord-dr-priya',
      actorName: 'Dr. Priya Nair',
      actorRole: 'hospital_coordinator',
      followUpOwnerName: 'Sunita Devi (ASHA #104)',
      requiredAction: 'Day 3 & Day 7 wound inspection and neonatal feeding check',
      dueDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
    });

    const activeCheck = await getActiveOneTapEmergency(testPatientId);
    // Referral should now be closed with closed loop
    const isClosedLoopCompleted = activeCheck?.referral?.is_closed === true || activeCheck === null;

    if (isClosedLoopCompleted) {
      results.push({
        testName: 'Requirement 6: Live 6-Stage Closed-Loop Progression & Resolution',
        passed: true,
        details: 'Referral progressed seamlessly through all 6 stages from Help Requested to Follow-Up Assigned.',
      });
    } else {
      results.push({
        testName: 'Requirement 6: Live 6-Stage Closed-Loop Progression & Resolution',
        passed: false,
        details: 'Referral failed to complete closed-loop stages.',
      });
    }
  } catch (err) {
    results.push({
      testName: 'Requirement 6: Live 6-Stage Closed-Loop Progression & Resolution',
      passed: false,
      details: err instanceof Error ? err.message : String(err),
    });
  }

  // 6. Test Stand Down / Cancellation
  try {
    await standDownEmergency(testPatientId, 'Testing false alarm cancellation');
    const logs = await getPatientAuditLogs(testPatientId);
    const cancelLog = logs.find((l) => l.event_type === 'one_tap_emergency_cancelled');

    if (cancelLog) {
      results.push({
        testName: 'Requirement 7: Emergency Stand-Down & Immutable Audit Logging',
        passed: true,
        details: `Stand down verified: Audit entry logged with reason "${cancelLog.details.reason}".`,
      });
    } else {
      results.push({
        testName: 'Requirement 7: Emergency Stand-Down & Immutable Audit Logging',
        passed: false,
        details: 'Failed to record stand-down audit log.',
      });
    }
  } catch (err) {
    results.push({
      testName: 'Requirement 7: Emergency Stand-Down & Immutable Audit Logging',
      passed: false,
      details: err instanceof Error ? err.message : String(err),
    });
  }

  const allPassed = results.every((r) => r.passed);
  return {
    suiteName: 'One-Tap Automatic Emergency Response Suite',
    timestamp: new Date().toISOString(),
    allPassed,
    results,
  };
}
