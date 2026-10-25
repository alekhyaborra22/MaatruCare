import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { PregnancyOverviewCard } from '../../components/care-packet/PregnancyOverviewCard';
import { PregnancyRecord } from '../../types';
import { getPregnancyRecord } from '../../services/carePacketService';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Badge } from '../../components/ui/Badge';
import { Baby, Activity } from 'lucide-react';

export function PatientPregnancyPage() {
  const { user, profile } = useAuth();
  const patientId = user?.id || profile?.id || 'synthetic-patient-001';

  const [record, setRecord] = useState<PregnancyRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getPregnancyRecord(patientId);
        setRecord(data);
      } catch (err) {
        console.error('Error loading pregnancy record:', err);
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
        <p className="text-xs text-brand-muted">Loading pregnancy details...</p>
      </div>
    );
  }

  const week = record?.pregnancy_week || 28;
  const progressPercent = Math.min(100, Math.round((week / 40) * 100));
  const currentTrimester = week <= 12 ? 'First Trimester' : week <= 27 ? 'Second Trimester' : 'Third Trimester';

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-rose-500 to-pink-600 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Baby className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-rose-100">
              Maternal Health Profile
            </span>
            <Badge variant="success" size="sm" className="bg-white/20 text-white border-white/30">
              Week {week} Active
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            My Pregnancy Journey
          </h1>
          <p className="text-xs sm:text-sm text-rose-100 max-w-xl leading-relaxed">
            Manage your gestational age, estimated due date, blood group, allergies, conditions, and current medications.
          </p>
        </div>

        {/* Trimester Badge */}
        <div className="p-4 bg-white/15 backdrop-blur-xs rounded-2xl border border-white/20 text-center shrink-0">
          <span className="text-xs text-rose-100 block">Current Stage</span>
          <span className="text-lg font-bold">{currentTrimester}</span>
          <span className="text-[11px] text-rose-200 block mt-0.5">{40 - week} weeks to term</span>
        </div>
      </div>

      {/* Gestational Progress Card */}
      <div className="bg-white p-6 rounded-3xl border border-brand-lavender-light shadow-sm space-y-4">
        <div className="flex items-center justify-between text-xs sm:text-sm">
          <span className="font-bold text-brand-text flex items-center gap-2">
            <Activity className="w-4 h-4 text-rose-500" />
            Gestational Timeline Progress
          </span>
          <span className="font-extrabold text-brand-primary">
            Week {week} of 40 ({progressPercent}%)
          </span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden p-0.5 border border-slate-200">
          <div
            className="bg-gradient-to-r from-rose-400 via-pink-500 to-brand-primary h-full rounded-full transition-all duration-500 shadow-xs"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] text-brand-muted">
          <span>Conception (Wk 1)</span>
          <span className="font-semibold text-brand-deep">Trimester 2 (Wk 13-27)</span>
          <span className="font-semibold text-rose-600">Term (Wk 37-40)</span>
        </div>
      </div>

      {/* Core Pregnancy Overview Card with Provenance & Inline Editing */}
      <PregnancyOverviewCard
        record={record}
        patientId={patientId}
        onRecordUpdated={(updated) => setRecord(updated)}
      />
    </div>
  );
}
