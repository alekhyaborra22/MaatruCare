import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { PatientReport, ReportDocumentType } from '../types';

export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
];

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const BANNED_EXTENSIONS = [
  '.exe', '.sh', '.bat', '.cmd', '.js', '.vbs', '.py', '.msi', '.dll', '.com', '.scr'
];

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validateReportFile(file: File): FileValidationResult {
  if (!file) {
    return { valid: false, error: 'No file provided.' };
  }

  // 1. File size check
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size exceeds the 10 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
    };
  }

  // 2. MIME type check
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `Unsupported file type (${file.type || 'unknown'}). Please upload a PDF or image (JPEG, PNG, WebP).`,
    };
  }

  // 3. Dangerous extension check
  const lowerName = file.name.toLowerCase();
  for (const ext of BANNED_EXTENSIONS) {
    if (lowerName.endsWith(ext)) {
      return {
        valid: false,
        error: `File type ${ext} is blocked for security reasons.`,
      };
    }
  }

  return { valid: true };
}

// In-memory store fallback partitioned by patient_id
const localReportsByPatient = new Map<string, PatientReport[]>();

function getPatientReportsStore(patientId: string): PatientReport[] {
  if (!localReportsByPatient.has(patientId)) {
    // Seed initial synthetic report for demo
    const initialReport: PatientReport = {
      id: `rep-demo-${patientId.slice(0, 6)}`,
      patient_id: patientId,
      file_name: 'District_Hospital_Antenatal_Discharge_Summary.pdf',
      file_path: `${patientId}/rep-demo-${patientId.slice(0, 6)}-discharge.pdf`,
      file_size: 245 * 1024,
      mime_type: 'application/pdf',
      document_type: 'discharge_summary',
      processing_status: 'review_required',
      signed_url: '#synthetic-signed-url-preview',
      created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
      updated_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    };
    localReportsByPatient.set(patientId, [initialReport]);
  }
  return localReportsByPatient.get(patientId)!;
}

/**
 * Uploads a validated medical report to private Supabase Storage
 */
export async function uploadReport(
  file: File,
  patientId: string,
  docType: ReportDocumentType
): Promise<{ report: PatientReport | null; error: string | null }> {
  // Validate file first
  const validation = validateReportFile(file);
  if (!validation.valid) {
    return { report: null, error: validation.error || 'Invalid file' };
  }

  const reportId = `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const cleanFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${patientId}/${reportId}-${cleanFileName}`;

  if (isSupabaseConfigured && supabase) {
    try {
      // 1. Upload file to private bucket
      const { error: storageError } = await supabase.storage
        .from('patient-medical-reports')
        .upload(storagePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (storageError) {
        return { report: null, error: `Storage upload failed: ${storageError.message}` };
      }

      // 2. Generate 5-minute time-limited signed URL
      const { data: signedData } = await supabase.storage
        .from('patient-medical-reports')
        .createSignedUrl(storagePath, 300);

      // 3. Save report metadata into patient_reports table
      const { data: dbData, error: dbError } = await supabase
        .from('patient_reports')
        .insert({
          id: reportId,
          patient_id: patientId,
          file_name: file.name,
          file_path: storagePath,
          file_size: file.size,
          mime_type: file.type,
          document_type: docType,
          processing_status: 'uploaded',
        })
        .select()
        .single();

      if (dbError) {
        return { report: null, error: `Failed to record report: ${dbError.message}` };
      }

      const report: PatientReport = {
        ...(dbData as PatientReport),
        signed_url: signedData?.signedUrl || null,
      };

      return { report, error: null };
    } catch (err: unknown) {
      return {
        report: null,
        error: err instanceof Error ? err.message : 'Unexpected upload failure',
      };
    }
  }

  // Local fallback storage
  const fallbackReport: PatientReport = {
    id: reportId,
    patient_id: patientId,
    file_name: file.name,
    file_path: storagePath,
    file_size: file.size,
    mime_type: file.type,
    document_type: docType,
    processing_status: 'uploaded',
    signed_url: `#signed-preview-${reportId}`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const store = getPatientReportsStore(patientId);
  store.unshift(fallbackReport);
  return { report: fallbackReport, error: null };
}

/**
 * Retrieves all private medical reports for a patient
 */
export async function fetchPatientReports(patientId: string): Promise<PatientReport[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('patient_reports')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false });

      if (!error && data) {
        // Resolve signed URLs for each report
        const reportsWithUrls = await Promise.all(
          data.map(async (rep: PatientReport) => {
            const { data: signed } = await supabase!.storage
              .from('patient-medical-reports')
              .createSignedUrl(rep.file_path, 300);
            return {
              ...rep,
              signed_url: signed?.signedUrl || null,
            };
          })
        );
        return reportsWithUrls;
      }
    } catch {
      // Fallback
    }
  }

  return [...getPatientReportsStore(patientId)];
}

/**
 * Updates a report's processing status
 */
export async function updateReportStatus(
  reportId: string,
  patientId: string,
  status: PatientReport['processing_status'],
  errorMessage?: string
): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from('patient_reports')
        .update({
          processing_status: status,
          error_message: errorMessage || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', reportId)
        .eq('patient_id', patientId);

      if (!error) return true;
    } catch {
      // Fallback
    }
  }

  const store = getPatientReportsStore(patientId);
  const target = store.find((r) => r.id === reportId);
  if (target) {
    target.processing_status = status;
    target.error_message = errorMessage || null;
    target.updated_at = new Date().toISOString();
    return true;
  }
  return false;
}
