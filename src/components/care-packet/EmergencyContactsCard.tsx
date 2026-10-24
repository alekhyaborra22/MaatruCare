import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EmergencyContact, ConsentStatus } from '../../types';
import { 
  addEmergencyContact, 
  updateContactConsent, 
  deleteEmergencyContact 
} from '../../services/carePacketService';
import { 
  Users, 
  PlusCircle, 
  Phone, 
  ShieldCheck, 
  ShieldAlert, 
  Trash2, 
  X
} from 'lucide-react';

interface EmergencyContactsCardProps {
  contacts: EmergencyContact[];
  patientId: string;
  onContactsUpdated: (contacts: EmergencyContact[]) => void;
}

export function EmergencyContactsCard({
  contacts,
  patientId,
  onContactsUpdated,
}: EmergencyContactsCardProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);

  // New Contact Form States
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('Spouse');
  const [phone, setPhone] = useState('');
  const [isPrimary, setIsPrimary] = useState(contacts.length === 0);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    setLoading(true);
    const created = await addEmergencyContact({
      patient_id: patientId,
      contact_name: name.trim(),
      relationship: relationship.trim(),
      phone_number: phone.trim(),
      consent_status: 'sharing_authorized',
      is_primary: isPrimary,
      verified_at: new Date().toISOString(),
    });

    setLoading(false);
    setIsAdding(false);
    setName('');
    setPhone('');
    onContactsUpdated([...contacts, created]);
  };

  const handleToggleConsent = async (contactId: string, currentStatus: ConsentStatus) => {
    const newStatus: ConsentStatus =
      currentStatus === 'sharing_authorized' ? 'consent_revoked' : 'sharing_authorized';

    const success = await updateContactConsent(contactId, patientId, newStatus);
    if (success) {
      const updatedList = contacts.map((c) =>
        c.id === contactId ? { ...c, consent_status: newStatus } : c
      );
      onContactsUpdated(updatedList);
    }
  };

  const handleDelete = async (contactId: string) => {
    if (confirm('Are you sure you want to remove this emergency contact?')) {
      const success = await deleteEmergencyContact(contactId, patientId);
      if (success) {
        onContactsUpdated(contacts.filter((c) => c.id !== contactId));
      }
    }
  };

  return (
    <Card className="border-brand-lavender-light shadow-card bg-white">
      <CardHeader className="pb-3 border-b border-brand-lavender flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-brand-lavender flex items-center justify-center text-brand-primary">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-base font-bold text-brand-text">
              Emergency Contacts & Consent Permissions
            </CardTitle>
            <span className="text-xs text-brand-muted">
              Designated escorts and guardians with revocable sharing authorization
            </span>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsAdding(!isAdding)}
          leftIcon={isAdding ? <X className="w-3.5 h-3.5" /> : <PlusCircle className="w-3.5 h-3.5 text-brand-primary" />}
          className="text-xs"
        >
          {isAdding ? 'Cancel' : 'Add Contact'}
        </Button>
      </CardHeader>

      <CardContent className="pt-5 space-y-4">
        {/* ADD CONTACT FORM */}
        {isAdding && (
          <form
            onSubmit={handleAddSubmit}
            className="p-4 rounded-2xl bg-brand-lavender/40 border border-brand-lavender-light space-y-3"
          >
            <span className="text-xs font-bold text-brand-deep uppercase tracking-wider block">
              New Emergency Contact
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-brand-text">Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ramesh Sharma"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-brand-lavender-light bg-white text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-brand-text">Relationship *</label>
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-brand-lavender-light bg-white text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
                >
                  <option value="Spouse / Husband">Spouse / Husband</option>
                  <option value="Mother / Mother-in-law">Mother / Mother-in-law</option>
                  <option value="Father / Father-in-law">Father / Father-in-law</option>
                  <option value="Sister / Sister-in-law">Sister / Sister-in-law</option>
                  <option value="ASHA Worker">ASHA Worker</option>
                  <option value="Neighbor / Family Escort">Neighbor / Family Escort</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-brand-text">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-brand-lavender-light bg-white text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="text-xs font-medium text-brand-deep flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPrimary}
                  onChange={(e) => setIsPrimary(e.target.checked)}
                  className="rounded text-brand-primary focus:ring-brand-primary"
                />
                <span>Set as primary emergency escort</span>
              </label>

              <Button type="submit" variant="primary" size="sm" isLoading={loading}>
                Save Contact
              </Button>
            </div>
          </form>
        )}

        {/* CONTACTS LIST */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {contacts.map((contact) => {
            const isAuthorized = contact.consent_status === 'sharing_authorized';

            return (
              <div
                key={contact.id}
                className="p-4 rounded-2xl bg-white border border-brand-lavender-light shadow-card space-y-3 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-brand-text">
                        {contact.contact_name}
                      </h4>
                      {contact.is_primary && (
                        <Badge variant="primary" size="sm">
                          Primary
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-brand-muted">{contact.relationship}</span>
                  </div>

                  <button
                    onClick={() => handleDelete(contact.id)}
                    className="p-1.5 text-brand-muted hover:text-brand-emergency rounded-lg transition-colors"
                    title="Remove contact"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-brand-deep">
                    <Phone className="w-3.5 h-3.5 text-brand-primary" />
                    <span>{contact.phone_number}</span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      isAuthorized
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    {isAuthorized ? (
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <ShieldAlert className="w-3 h-3 text-red-600" />
                    )}
                    <span>{isAuthorized ? 'Sharing Authorized' : 'Consent Revoked'}</span>
                  </span>
                </div>

                {/* Granular Consent Switch */}
                <div className="pt-2 border-t border-brand-lavender flex items-center justify-between text-xs">
                  <span className="text-[11px] text-brand-muted">
                    {isAuthorized ? 'Authorized for triage handover' : 'Excluded from handovers'}
                  </span>
                  <button
                    onClick={() => handleToggleConsent(contact.id, contact.consent_status)}
                    className={`text-[11px] font-semibold underline transition-colors ${
                      isAuthorized
                        ? 'text-brand-emergency hover:text-red-800'
                        : 'text-brand-success hover:text-emerald-800'
                    }`}
                  >
                    {isAuthorized ? 'Revoke Consent' : 'Authorize Sharing'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
