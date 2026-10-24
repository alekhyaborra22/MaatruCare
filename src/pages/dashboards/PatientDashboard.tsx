import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { PregnancyOverviewCard } from '../../components/care-packet/PregnancyOverviewCard';
import { MedicalTimeline } from '../../components/care-packet/MedicalTimeline';
import { DailyCheckinModule } from '../../components/care-packet/DailyCheckinModule';
import { EmergencyContactsCard } from '../../components/care-packet/EmergencyContactsCard';
import { DataProvenanceLegend } from '../../components/care-packet/DataProvenanceLegend';
import { ReferralStageTracker } from '../../components/dashboard-preview/ReferralStageTracker';
import { 
  PregnancyRecord, 
  MedicalTimelineEntry, 
  DailyCheckin, 
  EmergencyContact 
} from '../../types';
import { 
  getPregnancyRecord, 
  getTimelineEntries, 
  getDailyCheckins, 
  getEmergencyContacts 
} from '../../services/carePacketService';
import { 
  Heart, 
  AlertOctagon, 
  LogOut, 
  ShieldCheck, 
  Layers
} from 'lucide-react';

export function PatientDashboard() {
  const { user, profile, signOut } = useAuth();

  // Active patient ID (use authenticated user ID or synthetic fallback)
  const patientId = user?.id || profile?.id || 'synthetic-patient-001';

  // Care Packet States
  const [pregnancyRecord, setPregnancyRecord] = useState<PregnancyRecord | null>(null);
  const [timelineEntries, setTimelineEntries] = useState<MedicalTimelineEntry[]>([]);
  const [dailyCheckins, setDailyCheckins] = useState<DailyCheckin[]>([]);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);

  // Active Section Tab
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'checkin' | 'contacts' | 'referral'>('overview');

  useEffect(() => {
    async function loadPatientCarePacket() {
      setLoading(true);
      try {
        const [record, timeline, checkins, contacts] = await Promise.all([
          getPregnancyRecord(patientId),
          getTimelineEntries(patientId),
          getDailyCheckins(patientId),
          getEmergencyContacts(patientId),
        ]);

        setPregnancyRecord(record);
        setTimelineEntries(timeline);
        setDailyCheckins(checkins);
        setEmergencyContacts(contacts);
      } catch (err) {
        console.error('Error loading care packet:', err);
      } finally {
        setLoading(false);
      }
    }

    loadPatientCarePacket();
  }, [patientId]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Welcome & Patient Header */}
      <div className="bg-gradient-to-r from-brand-primary to-brand-deep text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Heart className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-lavender-light">
              Maternal Care Packet Portal
            </span>
            <Badge variant="success" size="sm" className="bg-emerald-500/20 text-emerald-200 border-emerald-400/30">
              Patient Verified
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {profile?.full_name || 'Expectant Mother'}
          </h1>
          <p className="text-xs sm:text-sm text-brand-lavender max-w-xl leading-relaxed">
            Your unified maternal records, emergency handover packets, and active referral statuses are coordinated here.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="emergency"
            size="md"
            leftIcon={<AlertOctagon className="w-4 h-4" />}
            className="font-bold shadow-lg shadow-red-950/20"
            onClick={() => alert('Emergency Handover generation is scheduled for implementation in Phase 5.')}
          >
            Emergency Handover
          </Button>

          <Button
            variant="outline"
            size="md"
            onClick={signOut}
            leftIcon={<LogOut className="w-4 h-4" />}
            className="border-white/30 text-white hover:bg-white/10"
          >
            Sign Out
          </Button>
        </div>
      </div>

      {/* Navigation Pills for Care Packet Sub-Modules */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 ${
            activeTab === 'overview'
              ? 'bg-brand-primary text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text hover:bg-brand-lavender/40'
          }`}
        >
          A. Pregnancy Overview
        </button>

        <button
          onClick={() => setActiveTab('timeline')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 flex items-center gap-1.5 ${
            activeTab === 'timeline'
              ? 'bg-brand-primary text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text hover:bg-brand-lavender/40'
          }`}
        >
          <span>B. Medical Timeline</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-brand-lavender text-brand-deep">
            {timelineEntries.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('checkin')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 flex items-center gap-1.5 ${
            activeTab === 'checkin'
              ? 'bg-brand-primary text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text hover:bg-brand-lavender/40'
          }`}
        >
          <span>C. Daily Check-in</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
        </button>

        <button
          onClick={() => setActiveTab('contacts')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 flex items-center gap-1.5 ${
            activeTab === 'contacts'
              ? 'bg-brand-primary text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text hover:bg-brand-lavender/40'
          }`}
        >
          <span>D. Emergency Contacts</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-brand-lavender text-brand-deep">
            {emergencyContacts.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('referral')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 flex items-center gap-1.5 ${
            activeTab === 'referral'
              ? 'bg-brand-primary text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text hover:bg-brand-lavender/40'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Active Referral Loop</span>
        </button>
      </div>

      {loading ? (
        <div className="py-16">
          <LoadingSpinner size="lg" label="Loading clinical records from database..." />
        </div>
      ) : (
        <div className="space-y-8">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <PregnancyOverviewCard
                record={pregnancyRecord}
                patientId={patientId}
                onRecordUpdated={(updated) => setPregnancyRecord(updated)}
              />
              <DataProvenanceLegend />
            </div>
          )}

          {/* TAB 2: TIMELINE */}
          {activeTab === 'timeline' && (
            <div className="space-y-6">
              <MedicalTimeline
                entries={timelineEntries}
                patientId={patientId}
                onEntryAdded={(newEntry) => setTimelineEntries([newEntry, ...timelineEntries])}
              />
              <DataProvenanceLegend />
            </div>
          )}

          {/* TAB 3: DAILY CHECK-IN */}
          {activeTab === 'checkin' && (
            <div className="space-y-6">
              <DailyCheckinModule
                checkins={dailyCheckins}
                patientId={patientId}
                onCheckinSubmitted={(newCheckin) => setDailyCheckins([newCheckin, ...dailyCheckins])}
              />
            </div>
          )}

          {/* TAB 4: CONTACTS & CONSENT */}
          {activeTab === 'contacts' && (
            <div className="space-y-6">
              <EmergencyContactsCard
                contacts={emergencyContacts}
                patientId={patientId}
                onContactsUpdated={(updated) => setEmergencyContacts(updated)}
              />
            </div>
          )}

          {/* TAB 5: REFERRAL LIFECYCLE TRACKER */}
          {activeTab === 'referral' && (
            <div className="space-y-6">
              <ReferralStageTracker />
            </div>
          )}
        </div>
      )}

      {/* Security & RLS Compliance Notice */}
      <div className="p-4 rounded-2xl bg-white border border-brand-lavender-light shadow-card flex items-center justify-between text-xs text-brand-muted">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            <strong>Patient Data Confidentiality:</strong> Row-Level Security active. Only you and authorized healthcare providers can access your medical records.
          </span>
        </div>
        <span className="font-mono text-[11px] text-brand-deep hidden sm:inline-block">
          Patient ID: #{patientId.slice(0, 8)}
        </span>
      </div>
    </div>
  );
}
