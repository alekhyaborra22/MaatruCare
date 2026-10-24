import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { SecurityAuditEvent, SecurityAuditEventType } from '../types';

// In-memory fallback store for local demo / testing without remote database
const localAuditLogs: SecurityAuditEvent[] = [];

// Fields that must be redacted from audit logs to preserve patient health data privacy
const SENSITIVE_CLINICAL_KEYS = [
  'hemoglobin',
  'blood_group',
  'hiv_status',
  'ultrasound_findings',
  'lab_results',
  'clinical_diagnosis',
  'extracted_entities',
  'raw_text',
  'image_base64',
  'medical_notes',
];

/**
 * Redacts raw clinical lab findings or sensitive health data from audit payloads
 */
function sanitizeAuditDetails(details: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(details)) {
    if (SENSITIVE_CLINICAL_KEYS.includes(key.toLowerCase())) {
      sanitized[key] = '[REDACTED_CLINICAL_DATA]';
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      sanitized[key] = sanitizeAuditDetails(value as Record<string, unknown>);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

/**
 * Appends an immutable security audit event.
 * Rejects UPDATE or DELETE by design.
 */
export async function logSecurityEvent(params: {
  eventType: SecurityAuditEventType | string;
  actorId: string;
  patientId: string;
  resourceId: string;
  details?: Record<string, unknown>;
}): Promise<SecurityAuditEvent> {
  const sanitizedDetails = params.details ? sanitizeAuditDetails(params.details) : {};
  const eventId = `aud-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const createdAt = new Date().toISOString();

  const auditEntry: SecurityAuditEvent = {
    id: eventId,
    event_type: params.eventType,
    actor_id: params.actorId,
    patient_id: params.patientId,
    resource_id: params.resourceId,
    details: sanitizedDetails,
    created_at: createdAt,
  };

  // Attempt remote persistence if Supabase is configured
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .insert({
          id: auditEntry.id,
          event_type: auditEntry.event_type,
          actor_id: auditEntry.actor_id,
          patient_id: auditEntry.patient_id,
          resource_id: auditEntry.resource_id,
          details: auditEntry.details,
          created_at: auditEntry.created_at,
        })
        .select()
        .single();

      if (!error && data) {
        localAuditLogs.unshift(auditEntry);
        return auditEntry;
      }
    } catch {
      // Fall through to local immutable store
    }
  }

  // Always retain in append-only in-memory store
  localAuditLogs.unshift(auditEntry);
  return auditEntry;
}

/**
 * Fetches the immutable audit trail for a patient.
 */
export async function getPatientAuditTrail(patientId: string): Promise<SecurityAuditEvent[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return data as SecurityAuditEvent[];
      }
    } catch {
      // Fallback to local
    }
  }

  return localAuditLogs.filter((entry) => entry.patient_id === patientId);
}

/**
 * Attempts to modify an audit log entry.
 * STRICT SECURITY RULE: Audit logs are immutable. Modifying or deleting audit logs is strictly rejected.
 */
export async function attemptModifyAuditLog(
  _auditId: string,
  _newDetails: Record<string, unknown>
): Promise<never> {
  throw new Error('SECURITY VIOLATION: Audit logs are strictly immutable and cannot be updated or deleted.');
}

/**
 * Clears local test audit store (Used ONLY in automated test resets)
 */
export function resetLocalAuditLogsForTesting(): void {
  localAuditLogs.length = 0;
}
