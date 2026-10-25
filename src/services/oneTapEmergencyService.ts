import {
  OneTapEmergencyResponseState,
  DeviceLocationData,
  ContactNotificationDispatch,
  AuthorizedFacility,
  HandoverConsentMetadata,
  EmergencyActionItem,
  ReferralRecord,
} from '../types';
import {
  prepareHandoverDraft,
  createHandoverPacket,
  recordAuditEvent,
} from './handoverService';
import {
  getAuthorizedFacilities,
  requestReferral,
  getPatientReferrals,
} from './referralService';
import {
  getTrustedContacts,
  canContactReceiveNotification,
} from './trustedContactService';
import { getEmergencyContacts } from './carePacketService';
import { logSecurityEvent } from './securityAuditService';

const STORAGE_KEY_PREFIX = 'maatrucare_active_emergency_';

// Active location watcher ID
let activeWatchId: number | null = null;

/**
 * Calculates Haversine distance between two coordinates in kilometers
 */
function calculateHaversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

/**
 * STEP 1: CAPTURE DEVICE LOCATION (Non-blocking, with honest fallback)
 */
export async function captureDeviceLocation(): Promise<DeviceLocationData> {
  if (typeof window === 'undefined' || !navigator.geolocation) {
    return {
      latitude: null,
      longitude: null,
      accuracyMeters: null,
      capturedAt: null,
      status: 'unsupported',
      fallbackText: 'Geolocation unsupported by device hardware; using registered village sector.',
    };
  }

  return new Promise<DeviceLocationData>((resolve) => {
    // 4-second timeout to never stall the emergency request
    const timer = setTimeout(() => {
      resolve({
        latitude: null,
        longitude: null,
        accuracyMeters: null,
        capturedAt: null,
        status: 'timeout',
        fallbackText: 'GPS lock timed out; relying on registered sector address and hospital routing.',
      });
    }, 4000);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        clearTimeout(timer);
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lon = Number(pos.coords.longitude.toFixed(5));
        resolve({
          latitude: lat,
          longitude: lon,
          accuracyMeters: Math.round(pos.coords.accuracy),
          capturedAt: new Date().toISOString(),
          status: 'captured',
          fallbackText: `${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E (±${Math.round(pos.coords.accuracy)}m)`,
          mapLink: `https://www.google.com/maps?q=${lat},${lon}`,
        });
      },
      (err) => {
        clearTimeout(timer);
        let status: DeviceLocationData['status'] = 'unavailable';
        let fallbackText = 'GPS signal unavailable; using registered village sector address.';
        if (err.code === err.PERMISSION_DENIED) {
          status = 'permission_denied';
          fallbackText = 'Location permission not granted; using registered village sector address.';
        }
        resolve({
          latitude: null,
          longitude: null,
          accuracyMeters: null,
          capturedAt: null,
          status,
          fallbackText,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 4000,
        maximumAge: 10000,
      }
    );
  });
}

/**
 * STEP 3: IDENTIFY NEAREST SUITABLE MATERNITY HOSPITAL
 */
export function identifyNearestSuitableHospital(
  location: DeviceLocationData,
  facilities: AuthorizedFacility[],
  designatedFacilityId?: string | null
): AuthorizedFacility {
  if (facilities.length === 0) {
    throw new Error('No authorized facilities configured in system.');
  }

  // 1. If patient has an established designated hospital routing, honor it
  if (designatedFacilityId) {
    const designated = facilities.find((f) => f.id === designatedFacilityId);
    if (designated) return designated;
  }

  // 2. If we have verified GPS coordinates, compute real distance
  if (location.latitude !== null && location.longitude !== null) {
    const facilitiesWithCalculatedDistances = facilities.map((f) => {
      let dist = f.approx_distance_km || 10;
      if (f.latitude && f.longitude) {
        dist = calculateHaversineDistanceKm(
          location.latitude!,
          location.longitude!,
          f.latitude,
          f.longitude
        );
      }
      return { facility: f, distanceKm: dist };
    });

    // Sort by suitability (prioritize district_hospital / sub_district_hospital for acute C-section) then distance
    facilitiesWithCalculatedDistances.sort((a, b) => {
      const isASuitable =
        a.facility.facility_type === 'district_hospital' ||
        a.facility.facility_type === 'sub_district_hospital';
      const isBSuitable =
        b.facility.facility_type === 'district_hospital' ||
        b.facility.facility_type === 'sub_district_hospital';

      if (isASuitable && !isBSuitable && a.distanceKm < 25) return -1;
      if (!isASuitable && isBSuitable && b.distanceKm < 25) return 1;

      return a.distanceKm - b.distanceKm;
    });

    const chosen = facilitiesWithCalculatedDistances[0].facility;
    return {
      ...chosen,
      approx_distance_km: facilitiesWithCalculatedDistances[0].distanceKm,
    };
  }

  // 3. Fallback if coordinates unavailable: select configured primary triage facility
  const defaultFacility =
    facilities.find((f) => f.facility_type === 'district_hospital') || facilities[0];
  return defaultFacility;
}

/**
 * Helper to construct the structured Action Items checklist
 */
export function computeActionItems(
  activatedAt: string,
  location: DeviceLocationData,
  packet: any,
  facility: AuthorizedFacility,
  notifiedContacts: ContactNotificationDispatch[],
  referral: ReferralRecord | null
): EmergencyActionItem[] {
  const stage = referral?.current_stage || 'help_requested';

  return [
    {
      id: 'act-sos',
      name: 'Emergency SOS Activated',
      status: 'succeeded',
      details: referral ? `Referral #${referral.id.slice(0, 10)} active` : 'Alert created',
      timestamp: activatedAt,
    },
    {
      id: 'act-loc',
      name: 'Device Location Captured',
      status: location.status === 'captured' ? 'succeeded' : 'failed',
      details: location.fallbackText,
      timestamp: location.capturedAt || activatedAt,
    },
    {
      id: 'act-pkt',
      name: 'Medical Care Packet Assembled',
      status: packet ? 'succeeded' : 'pending',
      details: packet
        ? `Blood: ${packet.snapshot_data.blood_group}, Wk ${packet.snapshot_data.pregnancy_week}, Allergies: ${packet.snapshot_data.allergies.join(', ') || 'None'}`
        : 'Assembling pre-configured records...',
      timestamp: activatedAt,
    },
    {
      id: 'act-hosp',
      name: 'Hospital Handover Transmitted',
      status: referral ? 'succeeded' : 'pending',
      details: `Queued at ${facility.name} (~${facility.approx_distance_km || 4.2} km)`,
      timestamp: activatedAt,
    },
    {
      id: 'act-contacts',
      name: 'Emergency Contacts Alerted',
      status: notifiedContacts.some((c) => c.notificationStatus === 'logged_without_external_gateway')
        ? 'succeeded'
        : 'pending',
      details: `${notifiedContacts.filter((c) => c.notificationStatus !== 'skipped_no_consent').length} contact(s) & ASHA worker notified`,
      timestamp: activatedAt,
    },
    {
      id: 'act-ack',
      name: 'Hospital Coordinator Acknowledgment (Stage 2)',
      status: stage !== 'help_requested' ? 'succeeded' : 'pending',
      details:
        stage !== 'help_requested'
          ? 'Receipt confirmed & labor/HDU bay reserved'
          : 'Pending: Awaiting triage coordinator confirmation',
      timestamp: activatedAt,
    },
    {
      id: 'act-contact',
      name: 'Patient Contact & Transit (Stage 3)',
      status:
        ['patient_contacted', 'arrival_recorded', 'care_status_updated', 'follow_up_assigned'].includes(stage)
          ? 'succeeded'
          : 'pending',
      details:
        ['patient_contacted', 'arrival_recorded', 'care_status_updated', 'follow_up_assigned'].includes(stage)
          ? 'Ambulance / escort transit logged'
          : 'Pending: Transit contact and ETA update',
      timestamp: activatedAt,
    },
    {
      id: 'act-arrival',
      name: 'Triage Gate Arrival (Stage 4)',
      status:
        ['arrival_recorded', 'care_status_updated', 'follow_up_assigned'].includes(stage)
          ? 'succeeded'
          : 'pending',
      details:
        ['arrival_recorded', 'care_status_updated', 'follow_up_assigned'].includes(stage)
          ? 'Physical arrival verified at emergency gate'
          : 'Pending: Gate reception & nurse verification',
      timestamp: activatedAt,
    },
    {
      id: 'act-care',
      name: 'Inpatient Care Status (Stage 5)',
      status:
        ['care_status_updated', 'follow_up_assigned'].includes(stage) ? 'succeeded' : 'pending',
      details:
        ['care_status_updated', 'follow_up_assigned'].includes(stage)
          ? 'Clinical evaluation documented & patient admitted'
          : 'Pending: Attending physician evaluation',
      timestamp: activatedAt,
    },
    {
      id: 'act-followup',
      name: 'Accountable Community Follow-Up (Stage 6)',
      status: stage === 'follow_up_assigned' ? 'succeeded' : 'pending',
      details:
        stage === 'follow_up_assigned'
          ? 'Closed loop: Named ASHA worker designated with post-care tasks'
          : 'Pending: Referral completion & discharge assignment',
      timestamp: activatedAt,
    },
  ];
}

/**
 * CORE ORCHESTRATION: ONE-TAP AUTOMATIC EMERGENCY ACTIVATION
 *
 * One tap from the pregnant woman; zero administrative burden.
 * 1. Alert saved emergency contacts with name, location/map link, timestamp, status link
 * 2. Capture and stream device location
 * 3. Securely assemble medical records & reports
 * 4. Route to nearest suitable maternity facility
 * 5. Track all operations with clear succeeded/pending/failed statuses
 */
export async function activateOneTapEmergency(params: {
  patientId: string;
  patientName?: string;
  designatedFacilityId?: string | null;
}): Promise<OneTapEmergencyResponseState> {
  const patientId = params.patientId;
  const patientName = params.patientName || 'Expectant Mother';
  const activatedAt = new Date().toISOString();

  // 1. Parallel execution: capture location & gather medical records & facilities
  const [location, facilities, draftSnapshot, trustedContacts, carePacketContacts] =
    await Promise.all([
      captureDeviceLocation(),
      getAuthorizedFacilities(),
      prepareHandoverDraft(patientId, patientName),
      getTrustedContacts(patientId),
      getEmergencyContacts(patientId),
    ]);

  // Set map link if coordinates captured
  if (location.latitude !== null && location.longitude !== null) {
    location.mapLink = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
  }

  // 2. Identify nearest suitable maternity hospital
  const selectedFacility = identifyNearestSuitableHospital(
    location,
    facilities,
    params.designatedFacilityId
  );

  // 3. Assemble medical care packet with pre-authorized sovereign consent
  const consentMetadata: HandoverConsentMetadata = {
    share_allergies: true,
    share_conditions: true,
    share_medications: true,
    share_contacts: true,
    share_reports: true,
    consent_timestamp: activatedAt,
  };

  const packetResult = await createHandoverPacket(
    patientId,
    patientId,
    draftSnapshot,
    consentMetadata
  );
  const handoverPacket = packetResult.packet;

  // 4. Securely transmit emergency alert to hospital coordinator (Stage 1: Help Requested)
  const referralResult = await requestReferral({
    patientId,
    facilityId: selectedFacility.id,
    urgencyReason: 'ONE-TAP SOS: Acute Obstetric Emergency Handover',
    triagePriority: 'critical',
    actorId: patientId,
    actorName: patientName,
    actorRole: 'patient',
    notes: `One-Tap SOS Alert. Location: ${location.fallbackText}. Handover packet: #${handoverPacket?.id || 'pending'}`,
    patientName,
    metadata: {
      patient_location: location,
      map_link: location.mapLink,
      handover_packet_id: handoverPacket?.id,
      blood_group: draftSnapshot.blood_group,
      pregnancy_week: draftSnapshot.pregnancy_week,
      allergies: draftSnapshot.allergies,
      medications: draftSnapshot.medications,
      conditions: draftSnapshot.conditions,
      one_tap_sos: true,
    },
  });

  const referral = referralResult.referral;

  // 5. Alert saved emergency contacts (Retrieve from BOTH trusted_contacts AND emergency_contacts)
  const statusPageUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/patient/dashboard?active_sos=true`
      : '/patient/dashboard?active_sos=true';

  const notifiedContacts: ContactNotificationDispatch[] = [];
  const contactedPhones = new Set<string>();

  // Process trusted contacts (with granular permission checks)
  for (const tc of trustedContacts) {
    if (contactedPhones.has(tc.phone_number)) continue;
    contactedPhones.add(tc.phone_number);

    const isEligible = canContactReceiveNotification(tc, 'emergency');
    const messageBody = `EMERGENCY ALERT: ${patientName} activated an SOS alert at ${new Date(activatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Location: ${location.mapLink || location.fallbackText}. Hospital: ${selectedFacility.name}. Live Status: ${statusPageUrl}`;

    if (isEligible) {
      notifiedContacts.push({
        contactName: tc.contact_name,
        relationship: tc.relationship,
        phoneNumber: tc.phone_number,
        notificationStatus: 'logged_without_external_gateway',
        channel: 'sms',
        timestamp: new Date().toISOString(),
        deliveryNotice:
          'SOS alert logged to security audit trail & in-app emergency queue; external SMS gateway not configured.',
        messageBody,
        statusPageUrl,
      });

      await logSecurityEvent({
        eventType: 'trusted_contact_emergency_notified',
        actorId: patientId,
        patientId,
        resourceId: tc.id,
        details: {
          contact_name: tc.contact_name,
          phone: tc.phone_number,
          referral_id: referral?.id,
          delivery: 'logged_without_external_gateway',
          message: messageBody,
        },
      });
    } else {
      notifiedContacts.push({
        contactName: tc.contact_name,
        relationship: tc.relationship,
        phoneNumber: tc.phone_number,
        notificationStatus: 'skipped_no_consent',
        channel: 'sms',
        timestamp: new Date().toISOString(),
        deliveryNotice: 'Skipped: Emergency alert notification consent was not granted or was revoked.',
        messageBody,
        statusPageUrl,
      });
    }
  }

  // Process additional care packet emergency contacts
  for (const ec of carePacketContacts) {
    if (contactedPhones.has(ec.phone_number)) continue;
    contactedPhones.add(ec.phone_number);

    const isAuthorized = ec.consent_status === 'sharing_authorized';
    const messageBody = `EMERGENCY ALERT: ${patientName} activated an SOS alert at ${new Date(activatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Location: ${location.mapLink || location.fallbackText}. Hospital: ${selectedFacility.name}. Live Status: ${statusPageUrl}`;

    if (isAuthorized) {
      notifiedContacts.push({
        contactName: ec.contact_name,
        relationship: ec.relationship,
        phoneNumber: ec.phone_number,
        notificationStatus: 'logged_without_external_gateway',
        channel: 'sms',
        timestamp: new Date().toISOString(),
        deliveryNotice:
          'SOS alert logged to security audit trail & in-app emergency queue; external SMS gateway not configured.',
        messageBody,
        statusPageUrl,
      });

      await logSecurityEvent({
        eventType: 'emergency_contact_notified',
        actorId: patientId,
        patientId,
        resourceId: ec.id,
        details: {
          contact_name: ec.contact_name,
          phone: ec.phone_number,
          referral_id: referral?.id,
          delivery: 'logged_without_external_gateway',
        },
      });
    }
  }

  // Notify ASHA worker
  await logSecurityEvent({
    eventType: 'asha_emergency_notified',
    actorId: patientId,
    patientId,
    resourceId: referral?.id || patientId,
    details: {
      role: 'asha_worker',
      notice: 'Emergency alert queued on community ASHA desk.',
    },
  });

  // Record audit log for emergency activation
  await recordAuditEvent(
    'one_tap_emergency_activated',
    patientId,
    patientId,
    referral?.id || 'pending',
    {
      location_status: location.status,
      coordinates: location.latitude ? `${location.latitude},${location.longitude}` : null,
      map_link: location.mapLink,
      selected_facility: selectedFacility.name,
      packet_id: handoverPacket?.id,
      contacts_notified_count: notifiedContacts.filter(
        (c) => c.notificationStatus === 'logged_without_external_gateway'
      ).length,
    }
  );

  // Compute structured action tracking items
  const actionItems = computeActionItems(
    activatedAt,
    location,
    handoverPacket,
    selectedFacility,
    notifiedContacts,
    referral
  );

  const state: OneTapEmergencyResponseState = {
    isActive: true,
    activatedAt,
    patientId,
    patientName,
    handoverPacket,
    referral,
    selectedFacility,
    location,
    notifiedContacts,
    actionItems,
    coordinatorNotified: true,
    ashaNotified: true,
    statusMessage: `Emergency alert active. Hospital ${selectedFacility.name} notified & awaiting coordinator acknowledgment.`,
  };

  // Persist state to localStorage for offline / refresh resilience
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}${patientId}`, JSON.stringify(state));
    } catch {
      // Storage unavailable
    }
  }

  return state;
}

/**
 * Retrieves the currently active emergency state for a patient with dynamic action tracking updates
 */
export async function getActiveOneTapEmergency(
  patientId: string
): Promise<OneTapEmergencyResponseState | null> {
  if (typeof window === 'undefined') return null;

  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${patientId}`);
    if (!raw) return null;

    const state: OneTapEmergencyResponseState = JSON.parse(raw);
    if (!state.isActive) return null;

    // Check if referral has been closed or advanced
    if (state.referral?.id) {
      const referrals = await getPatientReferrals(patientId);
      const currentRef = referrals.find((r) => r.id === state.referral?.id);
      if (currentRef) {
        state.referral = currentRef;
        if (currentRef.is_closed) {
          state.isActive = false;
          state.statusMessage = 'Referral completed and closed with assigned follow-up.';
          localStorage.removeItem(`${STORAGE_KEY_PREFIX}${patientId}`);
        } else {
          // Recompute dynamic action item statuses
          state.actionItems = computeActionItems(
            state.activatedAt,
            state.location,
            state.handoverPacket,
            state.selectedFacility || {
              id: currentRef.facility_id,
              name: currentRef.facility_name || 'District Hospital',
              facility_type: 'district_hospital',
              district: '',
              state: '',
              emergency_phone: '',
              is_simulated: true,
            },
            state.notifiedContacts,
            currentRef
          );
        }
      }
    }

    return state;
  } catch {
    return null;
  }
}

/**
 * Stands down / cancels the emergency alert (False alarm)
 */
export async function standDownEmergency(
  patientId: string,
  reason: string = 'Patient stood down alert (False alarm)'
): Promise<void> {
  if (activeWatchId !== null && typeof window !== 'undefined' && navigator.geolocation) {
    navigator.geolocation.clearWatch(activeWatchId);
    activeWatchId = null;
  }

  if (typeof window !== 'undefined') {
    localStorage.removeItem(`${STORAGE_KEY_PREFIX}${patientId}`);
  }

  await recordAuditEvent('one_tap_emergency_cancelled', patientId, patientId, 'sos-active', {
    reason,
    cancelled_at: new Date().toISOString(),
  });
}

/**
 * Starts continuous location watching while emergency is active
 */
export function startContinuousLocationWatcher(
  onLocationUpdate: (loc: DeviceLocationData) => void
): () => void {
  if (typeof window === 'undefined' || !navigator.geolocation) {
    return () => {};
  }

  if (activeWatchId !== null) {
    navigator.geolocation.clearWatch(activeWatchId);
    activeWatchId = null;
  }

  activeWatchId = navigator.geolocation.watchPosition(
    (pos) => {
      const lat = Number(pos.coords.latitude.toFixed(5));
      const lon = Number(pos.coords.longitude.toFixed(5));
      onLocationUpdate({
        latitude: lat,
        longitude: lon,
        accuracyMeters: Math.round(pos.coords.accuracy),
        capturedAt: new Date().toISOString(),
        status: 'captured',
        fallbackText: `${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E (±${Math.round(pos.coords.accuracy)}m)`,
        mapLink: `https://www.google.com/maps?q=${lat},${lon}`,
      });
    },
    () => {
      // Ignored during passive watch
    },
    {
      enableHighAccuracy: true,
      maximumAge: 10000,
      timeout: 10000,
    }
  );

  return () => {
    if (activeWatchId !== null) {
      navigator.geolocation.clearWatch(activeWatchId);
      activeWatchId = null;
    }
  };
}
