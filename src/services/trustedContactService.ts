import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  TrustedContactRecord,
  TrustedContactPermissions,
} from '../types';
import { logSecurityEvent } from './securityAuditService';

// In-memory fallback store
const localTrustedContacts: TrustedContactRecord[] = [];

// Default permissions for new trusted contacts
export const DEFAULT_TRUSTED_CONTACT_PERMISSIONS: TrustedContactPermissions = {
  notify_on_emergency: true,
  notify_on_referral_update: true,
  can_assist_transit: true,
};

/**
 * Creates a verification request for a new trusted contact
 */
export async function requestTrustedContact(params: {
  patientId: string;
  contactName: string;
  relationship: string;
  phoneNumber: string;
  permissions?: Partial<TrustedContactPermissions>;
}): Promise<TrustedContactRecord> {
  const contactId = `tc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  // Simulated 6-digit verification code for hackathon SMS/WhatsApp OTP simulation
  const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
  const createdAt = new Date().toISOString();

  const permissions: TrustedContactPermissions = {
    ...DEFAULT_TRUSTED_CONTACT_PERMISSIONS,
    ...(params.permissions || {}),
  };

  const newContact: TrustedContactRecord = {
    id: contactId,
    patient_id: params.patientId,
    contact_name: params.contactName,
    relationship: params.relationship,
    phone_number: params.phoneNumber,
    status: 'requested',
    permissions,
    verification_code: verificationCode,
    verified_at: null,
    revoked_at: null,
    created_at: createdAt,
    updated_at: createdAt,
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('trusted_contacts')
        .insert({
          id: newContact.id,
          patient_id: newContact.patient_id,
          contact_name: newContact.contact_name,
          relationship: newContact.relationship,
          phone_number: newContact.phone_number,
          status: newContact.status,
          permissions: newContact.permissions,
          verification_code: newContact.verification_code,
          created_at: newContact.created_at,
          updated_at: newContact.updated_at,
        })
        .select()
        .single();

      if (!error && data) {
        localTrustedContacts.push(newContact);
      }
    } catch {
      // Fallback to local
    }
  }

  // Ensure stored locally
  if (!localTrustedContacts.some((c) => c.id === newContact.id)) {
    localTrustedContacts.push(newContact);
  }

  // Log audit trail
  await logSecurityEvent({
    eventType: 'trusted_contact_invited',
    actorId: params.patientId,
    patientId: params.patientId,
    resourceId: contactId,
    details: {
      contact_name: params.contactName,
      relationship: params.relationship,
      status: 'requested',
    },
  });

  return newContact;
}

/**
 * Verifies a trusted contact using the simulated OTP
 */
export async function verifyTrustedContact(
  contactId: string,
  enteredCode: string
): Promise<TrustedContactRecord> {
  const contact = localTrustedContacts.find((c) => c.id === contactId);
  if (!contact) {
    throw new Error(`Trusted contact with ID ${contactId} not found.`);
  }

  if (contact.verification_code !== enteredCode.trim()) {
    throw new Error('Invalid verification code. Please enter the correct 6-digit code sent to the contact.');
  }

  const verifiedAt = new Date().toISOString();
  contact.status = 'verified';
  contact.verified_at = verifiedAt;
  contact.updated_at = verifiedAt;

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase
        .from('trusted_contacts')
        .update({
          status: 'verified',
          verified_at: verifiedAt,
          updated_at: verifiedAt,
        })
        .eq('id', contactId);
    } catch {
      // Ignore
    }
  }

  // Log audit trail
  await logSecurityEvent({
    eventType: 'trusted_contact_verified',
    actorId: contact.patient_id,
    patientId: contact.patient_id,
    resourceId: contactId,
    details: {
      contact_name: contact.contact_name,
      verified_at: verifiedAt,
    },
  });

  return { ...contact };
}

/**
 * Updates granular permissions for an authorized contact
 */
export async function updateContactPermissions(
  contactId: string,
  patientId: string,
  permissions: Partial<TrustedContactPermissions>
): Promise<TrustedContactRecord> {
  const contact = localTrustedContacts.find((c) => c.id === contactId && c.patient_id === patientId);
  if (!contact) {
    throw new Error(`Contact not found or patient does not own this contact.`);
  }

  if (contact.status === 'revoked') {
    throw new Error('Cannot update permissions on a revoked trusted contact.');
  }

  contact.permissions = {
    ...contact.permissions,
    ...permissions,
  };
  contact.updated_at = new Date().toISOString();

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase
        .from('trusted_contacts')
        .update({
          permissions: contact.permissions,
          updated_at: contact.updated_at,
        })
        .eq('id', contactId)
        .eq('patient_id', patientId);
    } catch {
      // Ignore
    }
  }

  await logSecurityEvent({
    eventType: 'consent_updated',
    actorId: patientId,
    patientId,
    resourceId: contactId,
    details: {
      updated_permissions: contact.permissions,
      target_contact: contact.contact_name,
    },
  });

  return { ...contact };
}

/**
 * Revokes a trusted contact immediately.
 * Terminates all operational alert access instantly.
 */
export async function revokeTrustedContact(
  contactId: string,
  patientId: string
): Promise<TrustedContactRecord> {
  const contact = localTrustedContacts.find((c) => c.id === contactId && c.patient_id === patientId);
  if (!contact) {
    throw new Error(`Contact not found or unauthorized revocation attempt.`);
  }

  const revokedAt = new Date().toISOString();
  contact.status = 'revoked';
  contact.revoked_at = revokedAt;
  contact.updated_at = revokedAt;
  // Clear all permissions immediately
  contact.permissions = {
    notify_on_emergency: false,
    notify_on_referral_update: false,
    can_assist_transit: false,
  };

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase
        .from('trusted_contacts')
        .update({
          status: 'revoked',
          revoked_at: revokedAt,
          permissions: contact.permissions,
          updated_at: revokedAt,
        })
        .eq('id', contactId)
        .eq('patient_id', patientId);
    } catch {
      // Ignore
    }
  }

  await logSecurityEvent({
    eventType: 'trusted_contact_revoked',
    actorId: patientId,
    patientId,
    resourceId: contactId,
    details: {
      revoked_contact: contact.contact_name,
      revoked_at: revokedAt,
    },
  });

  return { ...contact };
}

/**
 * Retrieves all trusted contacts for a patient
 */
export async function getTrustedContacts(patientId: string): Promise<TrustedContactRecord[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('trusted_contacts')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return data as TrustedContactRecord[];
      }
    } catch {
      // Fallback to local
    }
  }

  return localTrustedContacts.filter((c) => c.patient_id === patientId);
}

/**
 * Checks if a trusted contact is currently eligible to receive a specific alert type
 */
export function canContactReceiveNotification(
  contact: TrustedContactRecord,
  notificationType: 'emergency' | 'referral_update' | 'transit'
): boolean {
  if (contact.status !== 'verified') {
    return false;
  }
  if (notificationType === 'emergency') return contact.permissions.notify_on_emergency;
  if (notificationType === 'referral_update') return contact.permissions.notify_on_referral_update;
  if (notificationType === 'transit') return contact.permissions.can_assist_transit;
  return false;
}

/**
 * STRICT SECURITY BARRIER: Trusted Contacts Zero Medical Record Access
 * Throws 403 Forbidden whenever a trusted contact attempts to query clinical records.
 */
export function attemptMedicalRecordAccessByContact(
  _contactId: string,
  _patientId: string
): never {
  throw new Error(
    'ACCESS DENIED (403 Forbidden): Trusted contacts are restricted to operational transit and referral status alerts only. Direct access to medical timelines, clinical notes, and diagnostic reports is strictly blocked.'
  );
}

/**
 * Resets local store for testing
 */
export function resetLocalTrustedContactsForTesting(): void {
  localTrustedContacts.length = 0;
}
