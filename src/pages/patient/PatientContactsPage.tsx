import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { TrustedContactsManager } from '../../components/trusted-contacts/TrustedContactsManager';
import { EmergencyContactsCard } from '../../components/care-packet/EmergencyContactsCard';
import { EmergencyContact } from '../../types';
import { getEmergencyContacts } from '../../services/carePacketService';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ShieldCheck, Lock } from 'lucide-react';

export function PatientContactsPage() {
  const { user, profile } = useAuth();
  const patientId = user?.id || profile?.id || 'synthetic-patient-001';

  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getEmergencyContacts(patientId);
        setEmergencyContacts(data);
      } catch (err) {
        console.error('Error loading emergency contacts:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [patientId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <LoadingSpinner size="lg" />
        <p className="text-xs text-brand-muted">Loading trusted contacts and consent configurations...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-700 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <ShieldCheck className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-100">
              Patient Sovereignty & Privacy
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Consent & Trusted Contacts
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 max-w-xl leading-relaxed">
            Specify trusted family members, define granular notification permissions for emergency alerts, and instantly revoke access at any time.
          </p>
        </div>

        <div className="p-4 bg-white/15 backdrop-blur-xs rounded-2xl border border-white/20 flex items-center gap-3 shrink-0">
          <Lock className="w-5 h-5 text-cyan-200" />
          <div className="text-xs">
            <strong className="block text-white">Clinical Data Barrier</strong>
            <span className="text-blue-100 text-[11px]">Contacts never see raw medical scans</span>
          </div>
        </div>
      </div>

      {/* Trusted Contacts Manager with Granular Permission Toggles */}
      <TrustedContactsManager patientId={patientId} />

      {/* Primary Emergency Care-Packet Contacts */}
      <EmergencyContactsCard
        contacts={emergencyContacts}
        patientId={patientId}
        onContactsUpdated={(updated) => setEmergencyContacts(updated)}
      />
    </div>
  );
}
