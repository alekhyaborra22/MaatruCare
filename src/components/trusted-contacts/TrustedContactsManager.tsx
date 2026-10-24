import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import {
  TrustedContactRecord,
  TrustedContactPermissions,
} from '../../types';
import {
  getTrustedContacts,
  requestTrustedContact,
  verifyTrustedContact,
  updateContactPermissions,
  revokeTrustedContact,
  DEFAULT_TRUSTED_CONTACT_PERMISSIONS,
} from '../../services/trustedContactService';
import { useLanguage } from '../../context/LanguageContext';
import {
  Users,
  UserPlus,
  ShieldAlert,
  CheckCircle2,
  Clock,
  Ban,
  Phone,
  Lock,
  KeyRound,
  AlertTriangle,
  Bell,
  Ambulance,
  RefreshCw,
} from 'lucide-react';

interface TrustedContactsManagerProps {
  patientId: string;
}

export const TrustedContactsManager: React.FC<TrustedContactsManagerProps> = ({ patientId }) => {
  const { t } = useLanguage();
  const [contacts, setContacts] = useState<TrustedContactRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Invite Modal State
  const [isInviteOpen, setIsInviteOpen] = useState<boolean>(false);
  const [name, setName] = useState<string>('');
  const [relationship, setRelationship] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [permissions, setPermissions] = useState<TrustedContactPermissions>({
    ...DEFAULT_TRUSTED_CONTACT_PERMISSIONS,
  });

  // Verify PIN Modal State
  const [verifyingContact, setVerifyingContact] = useState<TrustedContactRecord | null>(null);
  const [enteredPin, setEnteredPin] = useState<string>('');

  const loadContacts = async () => {
    try {
      setLoading(true);
      const data = await getTrustedContacts(patientId);
      setContacts(data);
    } catch {
      setActionError('Failed to load trusted contacts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContacts();
  }, [patientId]);

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setSuccessMessage(null);

    if (!name.trim() || !relationship.trim() || !phone.trim()) {
      setActionError('Please complete all contact details.');
      return;
    }

    try {
      const created = await requestTrustedContact({
        patientId,
        contactName: name.trim(),
        relationship: relationship.trim(),
        phoneNumber: phone.trim(),
        permissions,
      });

      setSuccessMessage(
        `Verification code generated for ${created.contact_name}: ${created.verification_code}`
      );
      setIsInviteOpen(false);
      setName('');
      setRelationship('');
      setPhone('');
      await loadContacts();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to request contact.');
    }
  };

  const handleVerifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyingContact) return;
    setActionError(null);

    try {
      await verifyTrustedContact(verifyingContact.id, enteredPin);
      setSuccessMessage(`Contact ${verifyingContact.contact_name} successfully verified!`);
      setVerifyingContact(null);
      setEnteredPin('');
      await loadContacts();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Invalid verification PIN.');
    }
  };

  const handleTogglePermission = async (
    contact: TrustedContactRecord,
    permKey: keyof TrustedContactPermissions
  ) => {
    if (contact.status === 'revoked') return;
    setActionError(null);

    try {
      const updatedPerms = {
        ...contact.permissions,
        [permKey]: !contact.permissions[permKey],
      };
      await updateContactPermissions(contact.id, patientId, updatedPerms);
      await loadContacts();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to update permissions.');
    }
  };

  const handleRevoke = async (contact: TrustedContactRecord) => {
    if (!window.confirm(t('revokeWarning'))) return;
    setActionError(null);

    try {
      await revokeTrustedContact(contact.id, patientId);
      setSuccessMessage(`Access revoked for ${contact.contact_name}. No alerts will be sent.`);
      await loadContacts();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to revoke contact.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Strict Privacy Shield Callout */}
      <div className="p-4 bg-purple-50/70 border border-purple-200/80 rounded-2xl flex items-start gap-3.5 shadow-2xs">
        <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-purple-700 shrink-0">
          <Lock className="w-5 h-5" />
        </div>
        <div className="text-sm">
          <h4 className="font-semibold text-purple-900 flex items-center gap-1.5">
            {t('zeroMedicalAccessDisclaimer')}
          </h4>
          <p className="text-purple-700/90 text-xs mt-1">
            Trusted contacts receive emergency SMS/notifications and transit coordination updates only.
            Under no circumstances do trusted contacts have access to your clinical timeline, blood
            tests, ultrasound scans, or doctor notes.
          </p>
        </div>
      </div>

      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-brand-text flex items-center gap-2">
            <Users className="w-5 h-5 text-brand-primary" />
            {t('trustedContactsTitle')}
          </h3>
          <p className="text-sm text-brand-muted mt-0.5">
            {t('trustedContactsSubtitle')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadContacts}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
          >
            {t('refresh')}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsInviteOpen(true)}
            leftIcon={<UserPlus className="w-4 h-4" />}
          >
            {t('addTrustedContact')}
          </Button>
        </div>
      </div>

      {/* Action Messages */}
      {actionError && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Contacts List */}
      {contacts.length === 0 ? (
        <Card className="p-8 text-center bg-gray-50/50 border border-dashed border-gray-200">
          <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-gray-700">No trusted contacts configured yet</p>
          <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
            Add family members or trusted neighbors who can accompany you during transit or receive
            emergency ambulance notifications.
          </p>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsInviteOpen(true)}
            className="mt-4"
            leftIcon={<UserPlus className="w-4 h-4" />}
          >
            {t('addTrustedContact')}
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contacts.map((contact) => (
            <Card
              key={contact.id}
              className={`p-5 transition-all ${
                contact.status === 'revoked'
                  ? 'opacity-70 bg-gray-50/70 border-gray-200'
                  : 'bg-white hover:shadow-sm border-brand-lavender-light'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-brand-text text-base">{contact.contact_name}</h4>
                    <span className="text-xs text-brand-muted font-medium bg-gray-100 px-2 py-0.5 rounded-md">
                      {contact.relationship}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-600 mt-1">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    <span>{contact.phone_number}</span>
                  </div>
                </div>

                {/* Status Badge */}
                <div>
                  {contact.status === 'verified' && (
                    <Badge variant="success" className="flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {t('statusVerified')}
                    </Badge>
                  )}
                  {contact.status === 'requested' && (
                    <Badge variant="warning" className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {t('statusRequested')}
                    </Badge>
                  )}
                  {contact.status === 'revoked' && (
                    <Badge variant="emergency" className="flex items-center gap-1">
                      <Ban className="w-3 h-3" />
                      {t('statusRevoked')}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Pending OTP Verification Box */}
              {contact.status === 'requested' && (
                <div className="mt-4 p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-amber-800 font-medium flex items-center gap-1">
                      <KeyRound className="w-3.5 h-3.5" />
                      Simulated Verification PIN:
                    </span>
                    <strong className="text-amber-900 font-mono tracking-wider text-sm bg-white px-2 py-0.5 rounded border border-amber-300">
                      {contact.verification_code}
                    </strong>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setVerifyingContact(contact);
                      setEnteredPin(contact.verification_code);
                    }}
                    className="w-full text-xs font-semibold"
                  >
                    {t('verifyPinBtn')}
                  </Button>
                </div>
              )}

              {/* Granular Permission Toggles */}
              <div className="mt-4 pt-4 border-t border-gray-100 space-y-2.5">
                <span className="text-xs font-semibold text-gray-700 block">
                  {t('permissionsTitle')}:
                </span>

                <label className="flex items-center justify-between text-xs cursor-pointer group">
                  <span className="text-gray-600 flex items-center gap-1.5 group-hover:text-brand-text">
                    <ShieldAlert className="w-3.5 h-3.5 text-purple-600" />
                    {t('permEmergencyAlerts')}
                  </span>
                  <input
                    type="checkbox"
                    checked={contact.permissions.notify_on_emergency}
                    disabled={contact.status === 'revoked'}
                    onChange={() => handleTogglePermission(contact, 'notify_on_emergency')}
                    className="rounded border-gray-300 text-brand-primary focus:ring-brand-primary disabled:opacity-50"
                  />
                </label>

                <label className="flex items-center justify-between text-xs cursor-pointer group">
                  <span className="text-gray-600 flex items-center gap-1.5 group-hover:text-brand-text">
                    <Bell className="w-3.5 h-3.5 text-blue-600" />
                    {t('permReferralUpdates')}
                  </span>
                  <input
                    type="checkbox"
                    checked={contact.permissions.notify_on_referral_update}
                    disabled={contact.status === 'revoked'}
                    onChange={() => handleTogglePermission(contact, 'notify_on_referral_update')}
                    className="rounded border-gray-300 text-brand-primary focus:ring-brand-primary disabled:opacity-50"
                  />
                </label>

                <label className="flex items-center justify-between text-xs cursor-pointer group">
                  <span className="text-gray-600 flex items-center gap-1.5 group-hover:text-brand-text">
                    <Ambulance className="w-3.5 h-3.5 text-emerald-600" />
                    {t('permTransitAssist')}
                  </span>
                  <input
                    type="checkbox"
                    checked={contact.permissions.can_assist_transit}
                    disabled={contact.status === 'revoked'}
                    onChange={() => handleTogglePermission(contact, 'can_assist_transit')}
                    className="rounded border-gray-300 text-brand-primary focus:ring-brand-primary disabled:opacity-50"
                  />
                </label>
              </div>

              {/* Revoke Access Action */}
              {contact.status !== 'revoked' && (
                <div className="mt-4 pt-3 border-t border-gray-100 flex justify-end">
                  <button
                    onClick={() => handleRevoke(contact)}
                    className="text-xs font-semibold text-red-600 hover:text-red-700 hover:underline flex items-center gap-1"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    {t('revokeAccessBtn')}
                  </button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Add Contact Modal */}
      {isInviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in">
          <Card className="w-full max-w-md bg-white p-6 rounded-2xl shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-lg text-brand-text flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-brand-primary" />
                {t('addTrustedContact')}
              </h3>
              <button
                onClick={() => setIsInviteOpen(false)}
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateContact} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  {t('contactName')} *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ramesh Sharma"
                  className="w-full px-3 py-2 text-sm border rounded-xl focus:ring-2 focus:ring-brand-primary focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  {t('relationship')} *
                </label>
                <input
                  type="text"
                  required
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  placeholder="e.g. Husband / Mother / Sister / Neighbor"
                  className="w-full px-3 py-2 text-sm border rounded-xl focus:ring-2 focus:ring-brand-primary focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  {t('phoneNumber')} *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 text-sm border rounded-xl focus:ring-2 focus:ring-brand-primary focus:outline-hidden"
                />
              </div>

              <div className="space-y-2 pt-2 border-t">
                <span className="text-xs font-semibold text-gray-700 block">
                  {t('permissionsTitle')}:
                </span>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={permissions.notify_on_emergency}
                    onChange={(e) =>
                      setPermissions((p) => ({ ...p, notify_on_emergency: e.target.checked }))
                    }
                    className="rounded text-brand-primary"
                  />
                  <span>{t('permEmergencyAlerts')}</span>
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={permissions.notify_on_referral_update}
                    onChange={(e) =>
                      setPermissions((p) => ({ ...p, notify_on_referral_update: e.target.checked }))
                    }
                    className="rounded text-brand-primary"
                  />
                  <span>{t('permReferralUpdates')}</span>
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={permissions.can_assist_transit}
                    onChange={(e) =>
                      setPermissions((p) => ({ ...p, can_assist_transit: e.target.checked }))
                    }
                    className="rounded text-brand-primary"
                  />
                  <span>{t('permTransitAssist')}</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsInviteOpen(false)}
                >
                  {t('cancel')}
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  {t('submit')}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Verify PIN Modal */}
      {verifyingContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in">
          <Card className="w-full max-w-sm bg-white p-6 rounded-2xl shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base text-brand-text flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-brand-primary" />
                {t('verifyPinBtn')}
              </h3>
              <button
                onClick={() => setVerifyingContact(null)}
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleVerifyPin} className="space-y-4">
              <p className="text-xs text-gray-600">{t('enterVerificationCode')}</p>
              <input
                type="text"
                required
                maxLength={6}
                value={enteredPin}
                onChange={(e) => setEnteredPin(e.target.value)}
                placeholder="6-digit PIN"
                className="w-full text-center tracking-widest font-mono text-lg font-bold py-2 border rounded-xl focus:ring-2 focus:ring-brand-primary focus:outline-hidden"
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setVerifyingContact(null)}
                >
                  {t('cancel')}
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  {t('confirm')}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};
