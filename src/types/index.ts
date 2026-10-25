export type ReferralStage =
  | 'Help Requested'
  | 'Hospital Acknowledged'
  | 'Patient Contacted'
  | 'Arrival Recorded'
  | 'Care Status Updated'
  | 'Follow-up Assigned';

export interface ReferralStageDetail {
  id: number;
  name: ReferralStage;
  label: string;
  description: string;
  defaultActor: string;
  status: 'completed' | 'current' | 'pending';
  timestamp?: string;
  notes?: string;
  owner?: string;
}

export interface IllustrativeCarePacket {
  patientCode: string;
  age: number;
  gestationalWeek: number;
  estimatedDueDate: string;
  gravidaPara: string;
  bloodGroup: string;
  hemoglobin: string;
  bloodPressure: string;
  knownConditions: string[];
  allergies: string[];
  currentMedications: string[];
  lastCheckinStatus: 'Normal' | 'Mild Discomfort' | 'Emergency Flagged';
  dataProvenance: 'Patient-confirmed' | 'AI-extracted' | 'Uncertain' | 'Missing';
  ashaWorker: string;
  assignedFacility: string;
}

export interface SupabaseHealthStatus {
  isConfigured: boolean;
  isConnected: boolean;
  status: 'configured_connected' | 'configured_unreachable' | 'unconfigured';
  urlProvided: boolean;
  keyProvided: boolean;
  urlMasked: string | null;
  latencyMs: number | null;
  errorMessage: string | null;
  checkedAt: string;
}

export type UserRole = 'pregnant_woman' | 'asha_worker' | 'hospital_coordinator';

export interface UserProfile {
  id: string;
  full_name: string;
  phone?: string | null;
  preferred_language: string;
  role: UserRole;
  is_approved: boolean;
  created_at?: string;
  updated_at?: string;
}

export type DataProvenance = 'patient_confirmed' | 'ai_extracted' | 'uncertain' | 'missing';

export interface PregnancyRecord {
  id: string;
  patient_id: string;
  pregnancy_week: number;
  estimated_due_date: string;
  blood_group: string;
  existing_conditions: string[];
  allergies: string[];
  current_medications: string[];
  provenance_map: Record<string, DataProvenance>;
  last_updated_by?: string | null;
  created_at?: string;
  updated_at?: string;
}

export type TimelineEntryType =
  | 'antenatal_visit'
  | 'lab_report'
  | 'prescription'
  | 'clinician_note'
  | 'follow_up';

export interface MedicalTimelineEntry {
  id: string;
  patient_id: string;
  entry_type: TimelineEntryType;
  title: string;
  description?: string | null;
  date: string;
  facility_or_provider?: string | null;
  provenance: DataProvenance;
  metadata?: Record<string, unknown>;
  created_by?: string | null;
  created_at?: string;
}

export type WellbeingScore = 'great' | 'good' | 'fair' | 'poor' | 'danger_signs';

export interface DailyCheckin {
  id: string;
  patient_id: string;
  wellbeing_score: WellbeingScore;
  reported_symptoms: string[];
  notes?: string | null;
  recorded_at: string;
  created_at?: string;
}

export type ConsentStatus = 'sharing_authorized' | 'consent_revoked' | 'pending_verification';

export interface EmergencyContact {
  id: string;
  patient_id: string;
  contact_name: string;
  relationship: string;
  phone_number: string;
  consent_status: ConsentStatus;
  is_primary: boolean;
  verified_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export type ReportDocumentType =
  | 'ultrasound'
  | 'blood_lab'
  | 'prescription'
  | 'discharge_summary'
  | 'antenatal_card'
  | 'other';

export type ReportProcessingStatus =
  | 'uploaded'
  | 'processing'
  | 'review_required'
  | 'confirmed'
  | 'failed';

export type ExtractionStatus =
  | 'ai_extracted'
  | 'uncertain'
  | 'missing'
  | 'patient_confirmed'
  | 'rejected';

export interface PatientReport {
  id: string;
  patient_id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  document_type: ReportDocumentType;
  processing_status: ReportProcessingStatus;
  error_message?: string | null;
  signed_url?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ReportExtraction {
  id: string;
  report_id: string;
  patient_id: string;
  field_name: string;
  field_label: string;
  extracted_value: string;
  corrected_value?: string | null;
  source_reference: string;
  confidence_score: number;
  status: ExtractionStatus;
  created_at?: string;
  updated_at?: string;
}

export type HandoverPacketStatus =
  | 'draft'
  | 'ready_for_review'
  | 'created'
  | 'shared'
  | 'delivery_unconfirmed';

export type SharingChannel =
  | 'hospital_qr'
  | 'sms_direct'
  | 'simulated_test_handover';

export interface HandoverConsentMetadata {
  share_allergies: boolean;
  share_conditions: boolean;
  share_medications: boolean;
  share_contacts: boolean;
  share_reports: boolean;
  consent_timestamp: string;
}

export interface HandoverSnapshotData {
  patient_id: string;
  patient_name: string;
  blood_group: string;
  pregnancy_week: number;
  estimated_due_date: string;
  symptoms: string[];
  allergies: string[];
  conditions: string[];
  medications: string[];
  emergency_contacts: {
    name: string;
    relationship: string;
    phone_number: string;
  }[];
  recent_reports: {
    id: string;
    file_name: string;
    document_type: string;
  }[];
  provenance_map: Record<string, DataProvenance>;
  triage_urgency: 'critical' | 'urgent' | 'routine';
  prepared_at: string;
}

export interface EmergencyHandoverPacket {
  id: string;
  patient_id: string;
  status: HandoverPacketStatus;
  snapshot_data: HandoverSnapshotData;
  consent_metadata: HandoverConsentMetadata;
  referral_id?: string | null;
  sharing_channel?: SharingChannel | null;
  shared_at?: string | null;
  created_at: string;
  created_by: string;
  is_immutable: boolean;
}

export interface AuditLogEntry {
  id: string;
  event_type: string;
  actor_id: string;
  patient_id: string;
  resource_id: string;
  details: Record<string, unknown>;
  created_at: string;
}

export type ReferralStageKey =
  | 'help_requested'
  | 'hospital_acknowledged'
  | 'patient_contacted'
  | 'arrival_recorded'
  | 'care_status_updated'
  | 'follow_up_assigned';

export type TriagePriority = 'critical' | 'urgent' | 'routine';

export type FacilityType =
  | 'district_hospital'
  | 'sub_district_hospital'
  | 'chc'
  | 'tertiary_medical_college';

export interface AuthorizedFacility {
  id: string;
  name: string;
  facility_type: FacilityType;
  district: string;
  state: string;
  emergency_phone: string;
  is_simulated: boolean;
  latitude?: number;
  longitude?: number;
  approx_distance_km?: number;
  maternity_capabilities?: string[];
  created_at?: string;
}

export interface ReferralRecord {
  id: string;
  patient_id: string;
  facility_id: string;
  current_stage: ReferralStageKey;
  triage_priority: TriagePriority;
  urgency_reason: string;
  assigned_coordinator_id?: string | null;
  assigned_follow_up_name?: string | null;
  is_closed: boolean;
  created_at: string;
  created_by: string;
  updated_at: string;
  patient_name?: string;
  facility_name?: string;
  sla_status?: SlaStatus;
  last_escalated_at?: string | null;
  metadata?: Record<string, unknown>;
}

export interface ReferralEventRecord {
  id: string;
  referral_id: string;
  stage: ReferralStageKey;
  actor_id: string;
  actor_name: string;
  actor_role: string;
  notes?: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface FollowUpTaskRecord {
  id: string;
  referral_id: string;
  patient_id: string;
  assigned_to_name: string;
  required_action: string;
  due_date: string;
  status: 'pending' | 'in_progress' | 'completed';
  completed_at?: string | null;
  created_at: string;
}

// Phase 7: SLA Clocks & Escalation Engine Types
export type SlaStatus = 'normal' | 'warning' | 'breached' | 'escalated';

export type EscalationDeliveryStatus =
  | 'delivered'
  | 'pending_delivery'
  | 'logged_without_external_gateway';

export interface ReferralSlaConfig {
  id: string;
  facility_id?: string | null;
  triage_priority: TriagePriority;
  stage: ReferralStageKey;
  threshold_minutes: number;
  warning_threshold_minutes: number;
  is_demo_config: boolean;
  description?: string;
  updated_at: string;
}

export interface ReferralEscalationRecord {
  id: string;
  referral_id: string;
  facility_id: string;
  stage: ReferralStageKey;
  elapsed_minutes: number;
  breached_sla_minutes: number;
  triage_priority: TriagePriority;
  reason: string;
  escalated_to_role: string;
  escalated_to_name: string;
  escalated_to_phone?: string;
  delivery_status: EscalationDeliveryStatus;
  delivery_notes: string;
  is_resolved: boolean;
  resolved_by_id?: string | null;
  resolved_by_name?: string | null;
  resolved_at?: string | null;
  resolution_notes?: string | null;
  created_at: string;
  created_by: string;
}

export interface SlaCalculationResult {
  referralId: string;
  currentStage: ReferralStageKey;
  stageStartedAt: string;
  elapsedMinutes: number;
  targetSlaMinutes: number;
  warningMinutes: number;
  remainingMinutes: number;
  isWarning: boolean;
  isBreached: boolean;
  responsibleRole: string;
  slaStatus: SlaStatus;
}

export interface EscalationSweepReport {
  facilityId: string;
  scannedCount: number;
  breachedCount: number;
  newlyEscalatedCount: number;
  alreadyEscalatedCount: number;
  timestamp: string;
}

// Phase 8: ASHA Workspace, Trusted Contacts, Audit & Language Types

export interface AshaPatientAssignment {
  id: string;
  asha_worker_id: string;
  patient_id: string;
  assigned_sector: string;
  status: 'active' | 'transferred' | 'inactive';
  assigned_at: string;
  created_at: string;
  // Augmented UI fields
  patient_name?: string;
  patient_phone?: string;
  gestational_week?: number;
  high_risk_flags?: string[];
  last_checkin_at?: string;
}

export type TrustedContactStatus = 'requested' | 'verified' | 'revoked';

export interface TrustedContactPermissions {
  notify_on_emergency: boolean;
  notify_on_referral_update: boolean;
  can_assist_transit: boolean;
}

export interface TrustedContactRecord {
  id: string;
  patient_id: string;
  contact_name: string;
  relationship: string;
  phone_number: string;
  status: TrustedContactStatus;
  permissions: TrustedContactPermissions;
  verification_code: string;
  verified_at?: string | null;
  revoked_at?: string | null;
  created_at: string;
  updated_at?: string;
}

export type SecurityAuditEventType =
  | 'auth_login'
  | 'consent_updated'
  | 'record_updated'
  | 'report_accessed'
  | 'handover_created'
  | 'referral_stage_advanced'
  | 'referral_escalated'
  | 'trusted_contact_invited'
  | 'trusted_contact_verified'
  | 'trusted_contact_revoked'
  | 'home_visit_checkin';

export interface SecurityAuditEvent {
  id: string;
  event_type: SecurityAuditEventType | string;
  actor_id: string;
  patient_id: string;
  resource_id: string;
  details: Record<string, unknown>;
  created_at: string;
}

export type LanguageCode = 'en' | 'hi';

export type SyncStatus = 'online_synced' | 'online_syncing' | 'offline_cached' | 'sync_failed';

export interface AshaVisitCheckinParams {
  patient_id: string;
  asha_worker_id: string;
  systolic_bp?: number;
  diastolic_bp?: number;
  weight_kg?: number;
  fetal_heart_rate_bpm?: number;
  fundal_height_cm?: number;
  danger_signs_observed: string[];
  notes?: string;
  visit_date?: string;
}

// One-Tap Automatic Emergency Response Types
export type DeviceLocationStatus =
  | 'capturing'
  | 'captured'
  | 'permission_denied'
  | 'unavailable'
  | 'timeout'
  | 'unsupported';

export interface DeviceLocationData {
  latitude: number | null;
  longitude: number | null;
  accuracyMeters: number | null;
  capturedAt: string | null;
  status: DeviceLocationStatus;
  fallbackText: string;
  mapLink?: string;
}

export interface ContactNotificationDispatch {
  contactName: string;
  relationship: string;
  phoneNumber: string;
  notificationStatus: 'sent_via_gateway' | 'logged_without_external_gateway' | 'skipped_no_consent';
  channel: 'sms' | 'whatsapp' | 'in_app';
  timestamp: string;
  deliveryNotice: string;
  messageBody?: string;
  statusPageUrl?: string;
}

export type EmergencySubActionStatus = 'succeeded' | 'failed' | 'pending';

export interface EmergencyActionItem {
  id: string;
  name: string;
  status: EmergencySubActionStatus;
  details: string;
  timestamp: string;
}

export interface OneTapEmergencyResponseState {
  isActive: boolean;
  activatedAt: string;
  patientId: string;
  patientName: string;
  handoverPacket: EmergencyHandoverPacket | null;
  referral: ReferralRecord | null;
  selectedFacility: AuthorizedFacility | null;
  location: DeviceLocationData;
  notifiedContacts: ContactNotificationDispatch[];
  actionItems: EmergencyActionItem[];
  coordinatorNotified: boolean;
  ashaNotified: boolean;
  statusMessage: string;
}



