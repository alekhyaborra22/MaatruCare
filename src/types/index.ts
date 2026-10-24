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

