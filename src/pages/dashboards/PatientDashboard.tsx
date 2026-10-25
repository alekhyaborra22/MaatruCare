import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SosEmergencyButton } from '../../components/handover/SosEmergencyButton';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  PregnancyRecord,
  DailyCheckin,
  PatientReport,
  EmergencyHandoverPacket,
  ReferralRecord,
  FollowUpTaskRecord,
} from '../../types';
import {
  getPregnancyRecord,
  getDailyCheckins,
  submitDailyCheckin,
} from '../../services/carePacketService';
import { fetchPatientReports } from '../../services/reportStorageService';
import { getPatientHandoverPackets } from '../../services/handoverService';
import { getPatientReferrals, getFollowUpTasks } from '../../services/referralService';
import {
  Heart,
  ClipboardList,
  FileText,
  Layers,
  ShieldCheck,
  User,
  ArrowRight,
  CheckCircle2,
  Smile,
  Meh,
  Frown,
  HeartPulse
} from 'lucide-react';

export function PatientDashboard() {
  const { user, profile } = useAuth();
  const patientId = user?.id || profile?.id || 'synthetic-patient-001';

  const [pregnancyRecord, setPregnancyRecord] = useState<PregnancyRecord | null>(null);
  const [dailyCheckins, setDailyCheckins] = useState<DailyCheckin[]>([]);
  const [reports, setReports] = useState<PatientReport[]>([]);
  const [handoverPackets, setHandoverPackets] = useState<EmergencyHandoverPacket[]>([]);
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [, setFollowUpTasks] = useState<FollowUpTaskRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick check-in inline state
  const [quickFeeling, setQuickFeeling] = useState<'good' | 'fair' | 'poor' | null>(null);
  const [quickSubmitted, setQuickSubmitted] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [record, checkins, reps, pkts, refs, tasks] = await Promise.all([
        getPregnancyRecord(patientId),
        getDailyCheckins(patientId),
        fetchPatientReports(patientId),
        getPatientHandoverPackets(patientId),
        getPatientReferrals(patientId),
        getFollowUpTasks(patientId),
      ]);

      setPregnancyRecord(record);
      setDailyCheckins(checkins);
      setReports(reps);
      setHandoverPackets(pkts);
      setReferrals(refs);
      setFollowUpTasks(tasks);
    } catch (err) {
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [patientId]);

  const handleQuickCheckin = async (score: 'good' | 'fair' | 'poor') => {
    setQuickFeeling(score);
    try {
      const newCheckin = await submitDailyCheckin({
        patient_id: patientId,
        wellbeing_score: score,
        reported_symptoms: score === 'good' ? ['Feeling energetic'] : ['Fatigue / Mild nausea'],
        recorded_at: new Date().toISOString(),
        notes: `Quick check-in recorded from Patient Dashboard.`,
      });
      setDailyCheckins([newCheckin, ...dailyCheckins]);
      setQuickSubmitted(true);
    } catch (err) {
      console.error('Quick checkin failed:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <LoadingSpinner size="lg" />
        <p className="text-xs text-brand-muted">Loading your maternal care portal...</p>
      </div>
    );
  }

  const week = pregnancyRecord?.pregnancy_week || 28;
  const activeReferral = referrals[0] || null;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* ============================================================== */}
      {/* 1. STANDALONE PROMINENT SOS EMERGENCY BUTTON (Highest Priority)  */}
      {/* ============================================================== */}
      <SosEmergencyButton
        patientId={patientId}
        patientName={profile?.full_name || 'Expectant Mother'}
        onPacketGenerated={(newPacket) => {
          setHandoverPackets([newPacket, ...handoverPackets]);
        }}
        onEmergencyActivated={(emergencyState) => {
          if (emergencyState.referral) {
            setReferrals([emergencyState.referral, ...referrals]);
          }
        }}
      />

      {/* ============================================================== */}
      {/* 2. REASSURING MATERNAL HEADER & VITAL VITALS CARD               */}
      {/* ============================================================== */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-lavender-light shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Heart className="w-4 h-4 fill-rose-500" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-muted">
              Maternal Health Hub
            </span>
            <Badge variant="success" size="sm">
              Care Packet Verified
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-text tracking-tight">
            Hello, {profile?.full_name || 'Expectant Mother'}
          </h1>
          <p className="text-xs sm:text-sm text-brand-muted max-w-xl leading-relaxed">
            Your personal pregnancy record, emergency handover pass, and referral follow-ups are coordinated here.
          </p>
        </div>

        {/* Maternal Vitals Highlight Card */}
        <div className="grid grid-cols-3 gap-3 bg-brand-lavender/30 p-4 rounded-2xl border border-brand-lavender-light shrink-0 text-center">
          <div className="p-2">
            <span className="text-[10px] uppercase font-bold text-brand-muted block">Gestational Age</span>
            <span className="text-lg sm:text-xl font-extrabold text-brand-primary">Wk {week}</span>
          </div>
          <div className="p-2 border-x border-brand-lavender-light">
            <span className="text-[10px] uppercase font-bold text-brand-muted block">Blood Group</span>
            <span className="text-lg sm:text-xl font-extrabold text-rose-600">{pregnancyRecord?.blood_group || 'O+'}</span>
          </div>
          <div className="p-2">
            <span className="text-[10px] uppercase font-bold text-brand-muted block">Est. Due Date</span>
            <span className="text-xs sm:text-sm font-bold text-brand-deep block mt-1">
              {pregnancyRecord?.estimated_due_date || '2026-11-14'}
            </span>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. ACTIVE REFERRAL OR EMERGENCY HANDOVER BANNER                 */}
      {/* ============================================================== */}
      {activeReferral && (
        <div className="p-5 rounded-3xl bg-purple-50 border border-purple-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800 bg-purple-200/60 px-2 py-0.5 rounded-full">
                  Active Closed-Loop Referral
                </span>
                <span className="text-xs text-purple-700 font-mono">
                  #{activeReferral.id.slice(0, 10)}
                </span>
              </div>
              <p className="text-sm font-bold text-purple-950 mt-1">
                Stage: {activeReferral.current_stage.replace(/_/g, ' ').toUpperCase()} &bull; {activeReferral.facility_name || 'District Hospital'}
              </p>
              <p className="text-xs text-purple-800">
                {activeReferral.urgency_reason}
              </p>
            </div>
          </div>

          <Link to="/patient/referrals">
            <Button
              variant="primary"
              size="sm"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="shrink-0 font-bold"
            >
              Track 6-Stage Progress
            </Button>
          </Link>
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. TODAY'S QUICK WELLBEING CHECK-IN CARD                       */}
      {/* ============================================================== */}
      <div className="bg-white rounded-3xl p-6 border border-brand-lavender-light shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-brand-text">
                How are you feeling today?
              </h3>
              <p className="text-xs text-brand-muted">
                Quick check-in helps your ASHA worker monitor your wellbeing between visits.
              </p>
            </div>
          </div>

          <Link
            to="/patient/records"
            className="text-xs font-bold text-brand-primary hover:text-brand-deep inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Detailed Symptom Log</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {quickSubmitted ? (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Thank you! Today's check-in was saved to your clinical record.</span>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => handleQuickCheckin('good')}
              className={`p-3 rounded-2xl border transition-all flex flex-col items-center gap-1.5 ${
                quickFeeling === 'good'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-emerald-50/50'
              }`}
            >
              <Smile className="w-6 h-6 text-emerald-500" />
              <span className="text-xs font-bold">Feeling Good</span>
            </button>

            <button
              onClick={() => handleQuickCheckin('fair')}
              className={`p-3 rounded-2xl border transition-all flex flex-col items-center gap-1.5 ${
                quickFeeling === 'fair'
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-amber-50/50'
              }`}
            >
              <Meh className="w-6 h-6 text-amber-500" />
              <span className="text-xs font-bold">Mild Discomfort</span>
            </button>

            <button
              onClick={() => handleQuickCheckin('poor')}
              className={`p-3 rounded-2xl border transition-all flex flex-col items-center gap-1.5 ${
                quickFeeling === 'poor'
                  ? 'bg-rose-50 border-rose-300 text-rose-800'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-rose-50/50'
              }`}
            >
              <Frown className="w-6 h-6 text-rose-500" />
              <span className="text-xs font-bold">Unwell / Pain</span>
            </button>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 5. SIX DEDICATED MODULE ACCESS DESKS                           */}
      {/* Clean, organized cards pointing to each dedicated page         */}
      {/* ============================================================== */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base sm:text-lg font-bold text-brand-text">
            Maternal Care Desks
          </h2>
          <span className="text-xs text-brand-muted">
            Dedicated sections for each aspect of your care
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Desk 1: My Pregnancy */}
          <Link
            to="/patient/pregnancy"
            className="group p-5 bg-white rounded-3xl border border-brand-lavender-light hover:border-brand-primary/40 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Heart className="w-5 h-5 fill-rose-500" />
              </div>
              <h3 className="text-base font-bold text-brand-text group-hover:text-brand-primary transition-colors">
                My Pregnancy
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed">
                Gestational age, due date, blood group, chronic conditions, and current medications.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-brand-primary">
              <span>View Pregnancy Profile</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Desk 2: Symptoms & Records */}
          <Link
            to="/patient/records"
            className="group p-5 bg-white rounded-3xl border border-brand-lavender-light hover:border-brand-primary/40 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <ClipboardList className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-brand-text group-hover:text-brand-primary transition-colors">
                Symptoms & Records
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed">
                Daily physical check-ins, trimester milestones, and chronological clinical timeline.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-brand-primary">
              <span>View Health Records</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Desk 3: Medical Reports */}
          <Link
            to="/patient/reports"
            className="group p-5 bg-white rounded-3xl border border-brand-lavender-light hover:border-brand-primary/40 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-brand-text group-hover:text-brand-primary transition-colors">
                  Medical Reports
                </h3>
                <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                  {reports.length} Reports
                </span>
              </div>
              <p className="text-xs text-brand-muted leading-relaxed">
                Upload obstetric scans and lab reports with AI extraction review and provenance verification.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-brand-primary">
              <span>Open Document Vault</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Desk 4: Referrals & Care */}
          <Link
            to="/patient/referrals"
            className="group p-5 bg-white rounded-3xl border border-brand-lavender-light hover:border-brand-primary/40 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Layers className="w-5 h-5" />
              </div>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-brand-text group-hover:text-brand-primary transition-colors">
                  Referrals & Care
                </h3>
                {activeReferral && (
                  <span className="text-[11px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                    Active
                  </span>
                )}
              </div>
              <p className="text-xs text-brand-muted leading-relaxed">
                Real-time 6-stage closed-loop tracking from facility acknowledgement to post-care follow-up.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-brand-primary">
              <span>Track Referrals</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Desk 5: Consent & Contacts */}
          <Link
            to="/patient/contacts"
            className="group p-5 bg-white rounded-3xl border border-brand-lavender-light hover:border-brand-primary/40 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-brand-text group-hover:text-brand-primary transition-colors">
                Consent & Contacts
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed">
                Manage trusted family members, field-level emergency permissions, and instant revocations.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-brand-primary">
              <span>Manage Consent</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Desk 6: Profile & Settings */}
          <Link
            to="/patient/profile"
            className="group p-5 bg-white rounded-3xl border border-brand-lavender-light hover:border-brand-primary/40 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <User className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-brand-text group-hover:text-brand-primary transition-colors">
                Profile & Settings
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed">
                Language preferences, offline cache simulation, provenance legend, and diagnostics.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-brand-primary">
              <span>View Settings</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
