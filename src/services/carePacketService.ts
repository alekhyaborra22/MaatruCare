import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { 
  PregnancyRecord, 
  MedicalTimelineEntry, 
  DailyCheckin, 
  EmergencyContact, 
  ConsentStatus
} from '../types';

// ==============================================================================
// LOCAL IN-MEMORY ISOLATION STORE (Fallback for unconfigured local testing)
// Partitioned strictly by patient_id to prevent any cross-patient data leaks
// ==============================================================================
interface PatientDataStore {
  pregnancyRecord: PregnancyRecord | null;
  timeline: MedicalTimelineEntry[];
  checkins: DailyCheckin[];
  contacts: EmergencyContact[];
}

const localStoreByPatient = new Map<string, PatientDataStore>();

function getPatientStore(patientId: string): PatientDataStore {
  if (!localStoreByPatient.has(patientId)) {
    // Seed initial synthetic record for first-time patient demo
    const initialRecord: PregnancyRecord = {
      id: `pr-${patientId.slice(0, 8)}`,
      patient_id: patientId,
      pregnancy_week: 28,
      estimated_due_date: '2026-11-14',
      blood_group: 'O+',
      existing_conditions: ['Gestational Hypertension (Mild)'],
      allergies: ['Penicillin (Severe)'],
      current_medications: ['Labetalol 100mg PO daily', 'Folic Acid 5mg', 'Calcium 500mg'],
      provenance_map: {
        pregnancy_week: 'patient_confirmed',
        estimated_due_date: 'patient_confirmed',
        blood_group: 'patient_confirmed',
        existing_conditions: 'patient_confirmed',
        allergies: 'ai_extracted',
        current_medications: 'patient_confirmed',
      },
      last_updated_by: patientId,
      created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    };

    const initialTimeline: MedicalTimelineEntry[] = [
      {
        id: `tl-1-${patientId.slice(0, 6)}`,
        patient_id: patientId,
        entry_type: 'antenatal_visit',
        title: '3rd Trimester Routine Antenatal Checkup #3',
        description: 'Fundal height 28cm corresponds to gestational age. Fetal heart rate 142 bpm regular. Maternal blood pressure 118/74 mmHg.',
        date: new Date(Date.now() - 4 * 86400000).toISOString(),
        facility_or_provider: 'PHC Sector 4 — Dr. Priya Nair',
        provenance: 'patient_confirmed',
        metadata: { systolic: 118, diastolic: 74, fhr: 142 },
        created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
      },
      {
        id: `tl-2-${patientId.slice(0, 6)}`,
        patient_id: patientId,
        entry_type: 'lab_report',
        title: 'Complete Blood Count (CBC) & Serum Ferritin',
        description: 'Hemoglobin: 10.8 g/dL (Mild microcytic hypochromic anemia). Platelets: 210,000 /mcL. Blood group re-verified: O Positive.',
        date: new Date(Date.now() - 14 * 86400000).toISOString(),
        facility_or_provider: 'District Civil Hospital Laboratory',
        provenance: 'ai_extracted',
        metadata: { hb: 10.8, platelets: 210000 },
        created_at: new Date(Date.now() - 14 * 86400000).toISOString(),
      },
      {
        id: `tl-3-${patientId.slice(0, 6)}`,
        patient_id: patientId,
        entry_type: 'prescription',
        title: 'Iron Supplementation & Antihypertensive Continuation',
        description: 'Ferrous Sulfate 200mg OD, Calcium Carbonate 500mg BD, Labetalol 100mg PO BD.',
        date: new Date(Date.now() - 20 * 86400000).toISOString(),
        facility_or_provider: 'Dr. M. K. Kulkarni (Senior Consultant)',
        provenance: 'patient_confirmed',
        created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
      },
    ];

    const initialCheckins: DailyCheckin[] = [
      {
        id: `chk-1-${patientId.slice(0, 6)}`,
        patient_id: patientId,
        wellbeing_score: 'good',
        reported_symptoms: ['Mild Lower Backache', 'Occasional Heartburn'],
        notes: 'Felt good after morning walk. Active fetal movements counted (>10 kicks in 2 hours).',
        recorded_at: new Date(Date.now() - 86400000).toISOString(),
        created_at: new Date(Date.now() - 86400000).toISOString(),
      },
    ];

    const initialContacts: EmergencyContact[] = [
      {
        id: `ec-1-${patientId.slice(0, 6)}`,
        patient_id: patientId,
        contact_name: 'Ramesh Sharma',
        relationship: 'Spouse / Primary Escort',
        phone_number: '+91 98765 43210',
        consent_status: 'sharing_authorized',
        is_primary: true,
        verified_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: `ec-2-${patientId.slice(0, 6)}`,
        patient_id: patientId,
        contact_name: 'Sunita Devi (ASHA #104)',
        relationship: 'Designated Community Health Worker',
        phone_number: '+91 91234 56789',
        consent_status: 'sharing_authorized',
        is_primary: false,
        verified_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];

    localStoreByPatient.set(patientId, {
      pregnancyRecord: initialRecord,
      timeline: initialTimeline,
      checkins: initialCheckins,
      contacts: initialContacts,
    });
  }

  return localStoreByPatient.get(patientId)!;
}

// ==============================================================================
// 1. PREGNANCY OVERVIEW OPERATIONS
// ==============================================================================
export async function getPregnancyRecord(patientId: string): Promise<PregnancyRecord | null> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('pregnancy_records')
        .select('*')
        .eq('patient_id', patientId)
        .single();

      if (error && error.code !== 'PGRST116') {
        // Table error or network issue
        return getPatientStore(patientId).pregnancyRecord;
      }
      return data as PregnancyRecord | null;
    } catch {
      return getPatientStore(patientId).pregnancyRecord;
    }
  }

  return getPatientStore(patientId).pregnancyRecord;
}

export async function upsertPregnancyRecord(
  record: Partial<PregnancyRecord> & { patient_id: string }
): Promise<PregnancyRecord> {
  const updatedData: Partial<PregnancyRecord> = {
    ...record,
    last_updated_by: record.patient_id,
    updated_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('pregnancy_records')
        .upsert(updatedData, { onConflict: 'patient_id' })
        .select()
        .single();

      if (!error && data) {
        return data as PregnancyRecord;
      }
    } catch {
      // Fallback to local store
    }
  }

  // Local fallback
  const store = getPatientStore(record.patient_id);
  const current = store.pregnancyRecord;
  const merged: PregnancyRecord = {
    id: current?.id || `pr-${record.patient_id.slice(0, 8)}`,
    patient_id: record.patient_id,
    pregnancy_week: record.pregnancy_week ?? current?.pregnancy_week ?? 28,
    estimated_due_date: record.estimated_due_date ?? current?.estimated_due_date ?? '2026-11-14',
    blood_group: record.blood_group ?? current?.blood_group ?? 'O+',
    existing_conditions: record.existing_conditions ?? current?.existing_conditions ?? [],
    allergies: record.allergies ?? current?.allergies ?? [],
    current_medications: record.current_medications ?? current?.current_medications ?? [],
    provenance_map: record.provenance_map ?? current?.provenance_map ?? {},
    last_updated_by: record.patient_id,
    created_at: current?.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  store.pregnancyRecord = merged;
  return merged;
}

// ==============================================================================
// 2. MEDICAL TIMELINE OPERATIONS
// ==============================================================================
export async function getTimelineEntries(patientId: string): Promise<MedicalTimelineEntry[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('medical_timeline_entries')
        .select('*')
        .eq('patient_id', patientId)
        .order('date', { ascending: false });

      if (!error && data) {
        return data as MedicalTimelineEntry[];
      }
    } catch {
      // Fallback
    }
  }

  return [...getPatientStore(patientId).timeline].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export async function addTimelineEntry(
  entry: Omit<MedicalTimelineEntry, 'id' | 'created_at'>
): Promise<MedicalTimelineEntry> {
  const newEntry = {
    ...entry,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('medical_timeline_entries')
        .insert(newEntry)
        .select()
        .single();

      if (!error && data) {
        return data as MedicalTimelineEntry;
      }
    } catch {
      // Fallback
    }
  }

  const store = getPatientStore(entry.patient_id);
  const created: MedicalTimelineEntry = {
    ...newEntry,
    id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  };
  store.timeline.unshift(created);
  return created;
}

// ==============================================================================
// 3. DAILY CHECK-IN OPERATIONS
// ==============================================================================
export async function getDailyCheckins(patientId: string): Promise<DailyCheckin[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('daily_checkins')
        .select('*')
        .eq('patient_id', patientId)
        .order('recorded_at', { ascending: false });

      if (!error && data) {
        return data as DailyCheckin[];
      }
    } catch {
      // Fallback
    }
  }

  return [...getPatientStore(patientId).checkins].sort(
    (a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime()
  );
}

export async function submitDailyCheckin(
  checkin: Omit<DailyCheckin, 'id' | 'created_at'>
): Promise<DailyCheckin> {
  const newCheckin = {
    ...checkin,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('daily_checkins')
        .insert(newCheckin)
        .select()
        .single();

      if (!error && data) {
        return data as DailyCheckin;
      }
    } catch {
      // Fallback
    }
  }

  const store = getPatientStore(checkin.patient_id);
  const created: DailyCheckin = {
    ...newCheckin,
    id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  };
  store.checkins.unshift(created);
  return created;
}

// ==============================================================================
// 4. EMERGENCY CONTACTS & CONSENT OPERATIONS
// ==============================================================================
export async function getEmergencyContacts(patientId: string): Promise<EmergencyContact[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('emergency_contacts')
        .select('*')
        .eq('patient_id', patientId)
        .order('is_primary', { ascending: false });

      if (!error && data) {
        return data as EmergencyContact[];
      }
    } catch {
      // Fallback
    }
  }

  return [...getPatientStore(patientId).contacts];
}

export async function addEmergencyContact(
  contact: Omit<EmergencyContact, 'id' | 'created_at' | 'updated_at'>
): Promise<EmergencyContact> {
  const timestamp = new Date().toISOString();
  const newContact = {
    ...contact,
    created_at: timestamp,
    updated_at: timestamp,
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('emergency_contacts')
        .insert(newContact)
        .select()
        .single();

      if (!error && data) {
        return data as EmergencyContact;
      }
    } catch {
      // Fallback
    }
  }

  const store = getPatientStore(contact.patient_id);
  const created: EmergencyContact = {
    ...newContact,
    id: `ec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  };
  store.contacts.push(created);
  return created;
}

export async function updateContactConsent(
  contactId: string,
  patientId: string,
  newConsent: ConsentStatus
): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from('emergency_contacts')
        .update({ consent_status: newConsent, updated_at: new Date().toISOString() })
        .eq('id', contactId)
        .eq('patient_id', patientId);

      if (!error) return true;
    } catch {
      // Fallback
    }
  }

  const store = getPatientStore(patientId);
  const contact = store.contacts.find((c) => c.id === contactId);
  if (contact) {
    contact.consent_status = newConsent;
    contact.updated_at = new Date().toISOString();
    return true;
  }
  return false;
}

export async function deleteEmergencyContact(contactId: string, patientId: string): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from('emergency_contacts')
        .delete()
        .eq('id', contactId)
        .eq('patient_id', patientId);

      if (!error) return true;
    } catch {
      // Fallback
    }
  }

  const store = getPatientStore(patientId);
  const index = store.contacts.findIndex((c) => c.id === contactId);
  if (index !== -1) {
    store.contacts.splice(index, 1);
    return true;
  }
  return false;
}
