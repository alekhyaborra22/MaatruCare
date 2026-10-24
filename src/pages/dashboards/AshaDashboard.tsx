import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  AshaPatientAssignment,
  FollowUpTaskRecord,
  AshaVisitCheckinParams,
} from '../../types';
import {
  getAssignedPatients,
  recordAshaVisitCheckin,
  getAshaPendingTasks,
} from '../../services/ashaService';
import {
  Stethoscope,
  Users,
  Calendar,
  LogOut,
  MapPin,
  HeartPulse,
  AlertTriangle,
  CheckCircle2,
  Phone,
  PlusCircle,
  Clock,
  ShieldCheck,
  RefreshCw,
  Baby,
} from 'lucide-react';

export function AshaDashboard() {
  const { profile, user, signOut } = useAuth();
  const { t } = useLanguage();

  const ashaWorkerId = user?.id || 'asha-worker-demo-001';
  const ashaName = profile?.full_name || 'Community ASHA Worker';

  const [assignedPatients, setAssignedPatients] = useState<AshaPatientAssignment[]>([]);
  const [pendingTasks, setPendingTasks] = useState<FollowUpTaskRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Home Visit Modal State
  const [selectedPatientForVisit, setSelectedPatientForVisit] =
    useState<AshaPatientAssignment | null>(null);
  const [systolic, setSystolic] = useState<string>('120');
  const [diastolic, setDiastolic] = useState<string>('80');
  const [weight, setWeight] = useState<string>('58');
  const [fhr, setFhr] = useState<string>('140');
  const [fundalHeight, setFundalHeight] = useState<string>('28');
  const [dangerSigns, setDangerSigns] = useState<string[]>([]);
  const [visitNotes, setVisitNotes] = useState<string>('');
  const [submittingVisit, setSubmittingVisit] = useState<boolean>(false);

  const DANGER_SIGNS_LIST = [
    'Severe persistent headache / blurred vision',
    'Vaginal bleeding or brown spotting',
    'High fever or chills (> 100.4°F)',
    'Reduced or absent fetal movements',
    'Fluid leakage / premature rupture of membranes',
    'Severe epigastric / abdominal pain',
  ];

  const loadData = async () => {
    try {
      setLoading(true);
      const [patients, tasks] = await Promise.all([
        getAssignedPatients(ashaWorkerId),
        getAshaPendingTasks(ashaWorkerId, ashaName),
      ]);
      setAssignedPatients(patients);
      setPendingTasks(tasks);
    } catch {
      setActionError('Failed to load ASHA workspace data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [ashaWorkerId]);

  const handleToggleDangerSign = (sign: string) => {
    setDangerSigns((prev) =>
      prev.includes(sign) ? prev.filter((s) => s !== sign) : [...prev, sign]
    );
  };

  const handleOpenVisitModal = (patient: AshaPatientAssignment) => {
    setSelectedPatientForVisit(patient);
    setSystolic('120');
    setDiastolic('80');
    setWeight('58');
    setFhr('140');
    setFundalHeight(patient.gestational_week?.toString() || '24');
    setDangerSigns([]);
    setVisitNotes('');
    setActionError(null);
  };

  const handleSubmitVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientForVisit) return;
    setActionError(null);
    setSubmittingVisit(true);

    try {
      const params: AshaVisitCheckinParams = {
        patient_id: selectedPatientForVisit.patient_id,
        asha_worker_id: ashaWorkerId,
        systolic_bp: systolic ? parseInt(systolic, 10) : undefined,
        diastolic_bp: diastolic ? parseInt(diastolic, 10) : undefined,
        weight_kg: weight ? parseFloat(weight) : undefined,
        fetal_heart_rate_bpm: fhr ? parseInt(fhr, 10) : undefined,
        fundal_height_cm: fundalHeight ? parseFloat(fundalHeight) : undefined,
        danger_signs_observed: dangerSigns,
        notes: visitNotes.trim(),
        visit_date: new Date().toISOString(),
      };

      const result = await recordAshaVisitCheckin(params);
      if (result.success) {
        setSuccessMessage(
          `Home visit check-in recorded for ${selectedPatientForVisit.patient_name || 'Patient'} and synced to medical timeline.`
        );
        setSelectedPatientForVisit(null);
        await loadData();
      }
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to record home visit check-in.');
    } finally {
      setSubmittingVisit(false);
    }
  };

  const getTrimesterBadge = (weeks: number = 20) => {
    if (weeks <= 12) {
      return (
        <Badge variant="primary" size="sm">
          1st Trimester (Wk {weeks})
        </Badge>
      );
    }
    if (weeks <= 27) {
      return (
        <Badge variant="neutral" size="sm">
          2nd Trimester (Wk {weeks})
        </Badge>
      );
    }
    return (
      <Badge variant="warning" size="sm">
        3rd Trimester (Wk {weeks})
      </Badge>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-brand-primary to-brand-deep text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Stethoscope className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-lavender-light">
              {t('ashaWorkspaceTitle')}
            </span>
            <Badge
              variant="success"
              size="sm"
              className="bg-emerald-500/20 text-emerald-200 border-emerald-400/30"
            >
              Authorized ASHA / ANM
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {profile?.full_name || 'Community Health Worker Workspace'}
          </h1>
          <p className="text-xs sm:text-sm text-brand-lavender max-w-xl leading-relaxed flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" /> Sector 4 Sub-Centre &bull; Assigned Population: 1,420
            &bull; Assigned Sector Roster Protected
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
            className="border-white/30 text-white hover:bg-white/10"
          >
            {t('refresh')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={signOut}
            leftIcon={<LogOut className="w-4 h-4" />}
            className="border-white/30 text-white hover:bg-white/10"
          >
            {t('signOut')}
          </Button>
        </div>
      </div>

      {/* Messages */}
      {actionError && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Key Metrics / Sector Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white border-brand-lavender-light p-6 shadow-card space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-brand-muted">
              {t('assignedMothers')}
            </span>
            <Users className="w-4 h-4 text-brand-primary" />
          </div>
          <div className="text-2xl font-extrabold text-brand-deep">
            {assignedPatients.length} Active
          </div>
          <p className="text-xs text-brand-muted">Enforced by Sector 4 assignment boundaries</p>
        </Card>

        <Card className="bg-white border-brand-lavender-light p-6 shadow-card space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-brand-muted">
              {t('pendingFollowUps')}
            </span>
            <Calendar className="w-4 h-4 text-brand-warning" />
          </div>
          <div className="text-2xl font-extrabold text-brand-warning">
            {pendingTasks.length} Due
          </div>
          <p className="text-xs text-brand-muted">Assigned from closed-loop hospital referrals</p>
        </Card>

        <Card className="bg-white border-brand-lavender-light p-6 shadow-card space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-brand-muted">
              High-Risk Monitored
            </span>
            <HeartPulse className="w-4 h-4 text-brand-emergency" />
          </div>
          <div className="text-2xl font-extrabold text-brand-emergency">
            {assignedPatients.filter((p) => (p.high_risk_flags?.length || 0) > 0).length} Patients
          </div>
          <p className="text-xs text-brand-muted">Active hypertension / severe allergies</p>
        </Card>
      </div>

      {/* SECTION 1: ASSIGNED MOTHERS ROSTER */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-brand-deep flex items-center gap-2">
              <Baby className="w-5 h-5 text-brand-primary" />
              {t('assignedMothers')} ({assignedPatients.length})
            </h2>
            <p className="text-xs text-brand-muted">
              Sector 4 Sub-Centre active caseload. Access is strictly isolated to your assigned
              mothers.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-12">
            <LoadingSpinner size="md" label="Loading assigned patient roster..." />
          </div>
        ) : assignedPatients.length === 0 ? (
          <Card className="p-8 text-center bg-gray-50/50 border border-dashed border-gray-200">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-gray-700">No patients assigned to your sector</p>
            <p className="text-xs text-gray-500 mt-1">
              Contact your sub-centre coordinator to update sector allocations.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {assignedPatients.map((patient) => (
              <Card
                key={patient.id}
                className="p-5 bg-white border-brand-lavender-light shadow-card hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-brand-deep text-base">
                        {patient.patient_name || 'Expectant Mother'}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-brand-muted mt-0.5">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        <span>{patient.patient_phone || '+91 98765 00000'}</span>
                      </div>
                    </div>
                    {getTrimesterBadge(patient.gestational_week || 20)}
                  </div>

                  <div className="text-xs space-y-1">
                    <span className="text-gray-500 block">Sector Allocation:</span>
                    <strong className="text-brand-deep bg-brand-lavender/50 px-2 py-0.5 rounded text-[11px]">
                      {patient.assigned_sector}
                    </strong>
                  </div>

                  {/* High Risk Conditions */}
                  {(patient.high_risk_flags?.length || 0) > 0 ? (
                    <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl space-y-1">
                      <span className="text-[11px] font-bold text-rose-800 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                        {t('highRiskNotice')}:
                      </span>
                      <ul className="text-xs text-rose-700 list-disc list-inside space-y-0.5">
                        {patient.high_risk_flags?.map((flag, idx) => (
                          <li key={idx}>{flag}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>No acute high-risk flags active</span>
                    </div>
                  )}

                  <div className="text-[11px] text-gray-500 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-gray-400" />
                    <span>
                      Last Check-in:{' '}
                      {patient.last_checkin_at
                        ? new Date(patient.last_checkin_at).toLocaleDateString()
                        : 'Pending'}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleOpenVisitModal(patient)}
                    leftIcon={<PlusCircle className="w-4 h-4" />}
                    className="w-full text-xs font-semibold"
                  >
                    {t('homeVisitCheckin')}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: MANDATORY REFERRAL FOLLOW-UP QUEUE */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-brand-deep flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              {t('pendingFollowUps')} ({pendingTasks.length})
            </h2>
            <p className="text-xs text-brand-muted">
              Clinical governance rule: Assigned hospital follow-ups require community home
              verification.
            </p>
          </div>
          <Badge variant="success" size="sm">
            Closed Loop Enforced
          </Badge>
        </div>

        {pendingTasks.length === 0 ? (
          <Card className="p-6 text-center bg-emerald-50/30 border border-emerald-100">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <p className="text-sm font-semibold text-emerald-900">All referral follow-ups completed!</p>
            <p className="text-xs text-emerald-700">No overdue community tasks in your queue.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingTasks.map((task) => (
              <Card
                key={task.id}
                className="p-5 bg-white border border-emerald-100 shadow-card space-y-3"
              >
                <div className="flex items-center justify-between">
                  <Badge variant="warning" size="sm">
                    DUE: {task.due_date}
                  </Badge>
                  <span className="text-xs text-brand-muted">
                    Referral ID: <strong className="font-mono text-gray-700">{task.referral_id}</strong>
                  </span>
                </div>

                <p className="text-sm font-semibold text-brand-deep leading-snug">
                  {task.required_action}
                </p>

                <div className="flex items-center justify-between text-xs text-gray-600 pt-2 border-t border-gray-100">
                  <span>Assigned to: {task.assigned_to_name}</span>
                  <span className="text-emerald-700 font-bold uppercase text-[10px]">
                    Status: {task.status}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* HOME VISIT CHECK-IN MODAL */}
      {selectedPatientForVisit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in">
          <Card className="w-full max-w-xl bg-white p-6 rounded-2xl shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-lg text-brand-deep flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-brand-primary" />
                  {t('homeVisitCheckin')}
                </h3>
                <p className="text-xs text-brand-muted mt-0.5">
                  Patient: <strong>{selectedPatientForVisit.patient_name}</strong> (Wk{' '}
                  {selectedPatientForVisit.gestational_week}) &bull; {selectedPatientForVisit.assigned_sector}
                </p>
              </div>
              <button
                onClick={() => setSelectedPatientForVisit(null)}
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitVisit} className="space-y-4">
              {/* Vitals Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Systolic BP
                  </label>
                  <input
                    type="number"
                    value={systolic}
                    onChange={(e) => setSystolic(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border rounded-xl focus:ring-2 focus:ring-brand-primary focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Diastolic BP
                  </label>
                  <input
                    type="number"
                    value={diastolic}
                    onChange={(e) => setDiastolic(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border rounded-xl focus:ring-2 focus:ring-brand-primary focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    {t('weightLabel')}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border rounded-xl focus:ring-2 focus:ring-brand-primary focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    FHR (bpm)
                  </label>
                  <input
                    type="number"
                    value={fhr}
                    onChange={(e) => setFhr(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border rounded-xl focus:ring-2 focus:ring-brand-primary focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Danger Signs Checklist */}
              <div className="p-4 bg-rose-50/60 border border-rose-200 rounded-2xl space-y-2.5">
                <span className="text-xs font-bold text-rose-900 block flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  {t('dangerSignsTitle')}:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {DANGER_SIGNS_LIST.map((sign, idx) => (
                    <label
                      key={idx}
                      className="flex items-start gap-2 text-xs text-rose-900 cursor-pointer p-1 rounded hover:bg-rose-100/50"
                    >
                      <input
                        type="checkbox"
                        checked={dangerSigns.includes(sign)}
                        onChange={() => handleToggleDangerSign(sign)}
                        className="mt-0.5 rounded border-rose-300 text-rose-600 focus:ring-rose-500"
                      />
                      <span>{sign}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Field Notes */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  {t('visitNotesLabel')}
                </label>
                <textarea
                  rows={3}
                  value={visitNotes}
                  onChange={(e) => setVisitNotes(e.target.value)}
                  placeholder="e.g. Advised on IFA tablets adherence, checked pedal edema, verified emergency transit contact."
                  className="w-full px-3 py-2 text-sm border rounded-xl focus:ring-2 focus:ring-brand-primary focus:outline-hidden"
                />
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedPatientForVisit(null)}
                >
                  {t('cancel')}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={submittingVisit}
                  className="font-semibold"
                >
                  {submittingVisit ? t('loading') : t('saveVisitBtn')}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
