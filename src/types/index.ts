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


