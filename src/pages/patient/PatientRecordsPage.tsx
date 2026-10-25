import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { DailyCheckinModule } from '../../components/care-packet/DailyCheckinModule';
import { MedicalTimeline } from '../../components/care-packet/MedicalTimeline';
import { DailyCheckin, MedicalTimelineEntry } from '../../types';
import { getDailyCheckins, getTimelineEntries } from '../../services/carePacketService';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ClipboardList, HeartPulse, History } from 'lucide-react';

export function PatientRecordsPage() {
  const { user, profile } = useAuth();
  const patientId = user?.id || profile?.id || 'synthetic-patient-001';

  const [checkins, setCheckins] = useState<DailyCheckin[]>([]);
  const [timelineEntries, setTimelineEntries] = useState<MedicalTimelineEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<'checkin' | 'timeline'>('checkin');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [chk, tml] = await Promise.all([
          getDailyCheckins(patientId),
          getTimelineEntries(patientId),
        ]);
        setCheckins(chk);
        setTimelineEntries(tml);
      } catch (err) {
        console.error('Error loading patient records:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [patientId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <LoadingSpinner size="lg" />
        <p className="text-xs text-brand-muted">Loading clinical records and symptoms...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-600 to-emerald-700 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <ClipboardList className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-100">
              Clinical Monitoring & Timeline
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Symptoms & Health Records
          </h1>
          <p className="text-xs sm:text-sm text-teal-100 max-w-xl leading-relaxed">
            Record your daily physical sensations and monitor your complete chronological clinical timeline across hospital visits and antenatal checkups.
          </p>
        </div>

        {/* Quick Tabs Toggle */}
        <div className="flex items-center gap-2 bg-white/10 p-1.5 rounded-2xl border border-white/20 shrink-0">
          <button
            onClick={() => setActiveSubTab('checkin')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeSubTab === 'checkin'
                ? 'bg-white text-teal-800 shadow-sm'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <HeartPulse className="w-4 h-4" />
            <span>Daily Check-in</span>
          </button>
          <button
            onClick={() => setActiveSubTab('timeline')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeSubTab === 'timeline'
                ? 'bg-white text-teal-800 shadow-sm'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Clinical Timeline ({timelineEntries.length})</span>
          </button>
        </div>
      </div>

      {/* Active Sub-Section */}
      {activeSubTab === 'checkin' ? (
        <DailyCheckinModule
          checkins={checkins}
          patientId={patientId}
          onCheckinSubmitted={(newCheckin) => setCheckins([newCheckin, ...checkins])}
        />
      ) : (
        <MedicalTimeline
          entries={timelineEntries}
          patientId={patientId}
          onEntryAdded={(newEntry) => setTimelineEntries([newEntry, ...timelineEntries])}
        />
      )}
    </div>
  );
}
