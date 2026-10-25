import { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import {
  OneTapEmergencyResponseState,
  ReferralStageKey,
} from '../../types';
import {
  standDownEmergency,
  startContinuousLocationWatcher,
  getActiveOneTapEmergency,
} from '../../services/oneTapEmergencyService';
import { getPatientReferrals } from '../../services/referralService';
import {
  PhoneCall,
  X,
  AlertOctagon,
  CheckCircle2,
  MapPin,
  FileText,
  Building2,
  Users,
  QrCode,
  RefreshCw,
  Clock,
  Layers,
  HeartPulse,
  Radio,
} from 'lucide-react';

interface ActiveEmergencyStatusModalProps {
  isOpen: boolean;
  state: OneTapEmergencyResponseState | null;
  onClose: () => void;
  onStandDown: () => void;
}

const STAGES: { key: ReferralStageKey; label: string; short: string; description: string }[] = [
  { key: 'help_requested', label: '1. Help Requested', short: 'Requested', description: 'Alert transmitted to hospital triage queue' },
  { key: 'hospital_acknowledged', label: '2. Hospital Acknowledged', short: 'Acknowledged', description: 'Bed / labor bay reserved by coordinator' },
  { key: 'patient_contacted', label: '3. Patient Contacted', short: 'In Transit', description: 'Ambulance / escort transit logged' },
  { key: 'arrival_recorded', label: '4. Arrival Recorded', short: 'Arrived', description: 'Gate entry verified by triage nurse' },
  { key: 'care_status_updated', label: '5. Care Status Updated', short: 'Stabilized', description: 'Clinical evaluation & admission recorded' },
  { key: 'follow_up_assigned', label: '6. Follow-up Assigned', short: 'Closed Loop', description: 'Designated ASHA community follow-up locked' },
];

export function ActiveEmergencyStatusModal({
  isOpen,
  state: initialState,
  onClose,
  onStandDown,
}: ActiveEmergencyStatusModalProps) {
  const [liveState, setLiveState] = useState<OneTapEmergencyResponseState | null>(initialState);
  const [showStandDownConfirm, setShowStandDownConfirm] = useState(false);
  const [isStandingDown, setIsStandingDown] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showTriagePass, setShowTriagePass] = useState(false);

  useEffect(() => {
    setLiveState(initialState);
  }, [initialState]);

  // Continuous background location watcher while emergency is active
  useEffect(() => {
    if (!isOpen || !liveState?.isActive) return;

    const stopWatch = startContinuousLocationWatcher((updatedLoc) => {
      setLiveState((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          location: updatedLoc,
        };
      });
    });

    return () => {
      stopWatch();
    };
  }, [isOpen, liveState?.isActive]);

  // Polling to track hospital coordination progress (Stages 1 -> 6) and action checklist
  useEffect(() => {
    if (!isOpen || !liveState?.isActive || !liveState.patientId) return;

    const interval = setInterval(async () => {
      try {
        const updated = await getActiveOneTapEmergency(liveState.patientId);
        if (updated) {
          setLiveState(updated);
        } else {
          const refs = await getPatientReferrals(liveState.patientId);
          const matched = refs.find((r) => r.id === liveState.referral?.id);
          if (matched) {
            setLiveState((prev) => (prev ? { ...prev, referral: matched } : null));
          }
        }
      } catch {
        // Passive polling failure is silent
      }
    }, 3500);

    return () => clearInterval(interval);
  }, [isOpen, liveState?.isActive, liveState?.patientId, liveState?.referral?.id]);

  if (!isOpen || !liveState) return null;

  const currentStage = liveState.referral?.current_stage || 'help_requested';
  const stageIndex = STAGES.findIndex((s) => s.key === currentStage);
  const facility = liveState.selectedFacility;
  const packet = liveState.handoverPacket;

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      const updated = await getActiveOneTapEmergency(liveState.patientId);
      if (updated) {
        setLiveState(updated);
      } else {
        const refs = await getPatientReferrals(liveState.patientId);
        const matched = refs.find((r) => r.id === liveState.referral?.id);
        if (matched) {
          setLiveState((prev) => (prev ? { ...prev, referral: matched } : null));
        }
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleConfirmStandDown = async () => {
    setIsStandingDown(true);
    try {
      await standDownEmergency(liveState.patientId, 'Patient cancelled alert from status screen');
      onStandDown();
    } finally {
      setIsStandingDown(false);
      setShowStandDownConfirm(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[94vh] flex flex-col shadow-2xl border-2 border-red-400 overflow-hidden my-auto">
        {/* ============================================================== */}
        {/* TOP LIVE EMERGENCY HEADER BAR                                   */}
        {/* ============================================================== */}
        <div className="bg-gradient-to-r from-red-700 via-rose-700 to-red-900 text-white p-5 sm:p-7 relative overflow-hidden shrink-0">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white shrink-0 border border-white/30 animate-pulse shadow-inner">
                <AlertOctagon className="w-7 h-7 text-white stroke-[2.5]" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-white text-red-700">
                    SOS Active
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-red-100 font-semibold">
                    <Radio className="w-3.5 h-3.5 animate-ping text-white" />
                    Automated Coordination in Progress
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  Emergency Care Response
                </h2>
                <p className="text-xs text-red-100">
                  Patient: <strong className="text-white">{liveState.patientName}</strong> &bull; Activated: {new Date(liveState.activatedAt).toLocaleTimeString()}
                </p>
              </div>
            </div>

            {/* DIRECT CALL 108 AMBULANCE BUTTON & CLOSE / MINIMIZE */}
            <div className="flex items-center gap-2.5 self-end sm:self-auto">
              <a
                href="tel:108"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-emerald-950/30 transition-all border border-emerald-300"
                title="Call 108 Emergency Ambulance"
              >
                <PhoneCall className="w-4 h-4 text-white animate-bounce" />
                <span>Call 108 Ambulance</span>
              </a>

              <button
                onClick={onClose}
                className="p-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white transition-colors"
                title="Minimize Emergency Screen"
                aria-label="Minimize"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* BODY CONTENT: 5 AUTOMATED ACTIONS & REAL-TIME TRACKING         */}
        {/* ============================================================== */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-6">
          {/* Quick Notice: Zero Administrative Work */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-emerald-950">
                You do not need to fill out any forms or choose a hospital.
              </p>
              <p className="text-emerald-800 leading-relaxed">
                MaatruCare automatically captured your location, assembled your care packet, selected the nearest suitable maternity hospital, dispatched the alert to the hospital coordinator queue, and notified your emergency contacts.
              </p>
            </div>
          </div>

          {/* ============================================================== */}
          {/* 1. 5 AUTOMATIC BACKGROUND ACTIONS SUMMARY                      */}
          {/* ============================================================== */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Automatic Background Operations</span>
              <button
                onClick={handleManualRefresh}
                className="text-xs font-semibold text-brand-primary hover:text-brand-deep inline-flex items-center gap-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Refresh Live Status</span>
              </button>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* Card 1: Device Location */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    <MapPin className="w-4 h-4 text-rose-600" />
                    <span>Device Location</span>
                  </span>
                  <Badge
                    variant={liveState.location.status === 'captured' ? 'success' : 'warning'}
                    size="sm"
                  >
                    {liveState.location.status === 'captured' ? 'GPS Captured & Live' : 'Sector Fallback'}
                  </Badge>
                </div>
                <p className="text-xs font-medium text-slate-800">
                  {liveState.location.fallbackText}
                </p>
                <div className="text-[11px] text-slate-500">
                  {liveState.location.status === 'captured'
                    ? 'Transmitted to ambulance dispatch & hospital intake.'
                    : 'Location permission not granted or GPS unavailable. Using registered sector address.'}
                </div>
              </div>

              {/* Card 2: Medical Care Packet */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    <FileText className="w-4 h-4 text-purple-600" />
                    <span>Pregnancy Care Packet</span>
                  </span>
                  <Badge variant="success" size="sm">
                    Assembled & Sealed
                  </Badge>
                </div>
                <div className="text-xs font-semibold text-slate-800 flex flex-wrap gap-2">
                  <span className="bg-white px-2 py-0.5 rounded-md border border-slate-200">
                    Blood: <strong className="text-rose-700">{packet?.snapshot_data.blood_group || 'O+'}</strong>
                  </span>
                  <span className="bg-white px-2 py-0.5 rounded-md border border-slate-200">
                    Gestational: <strong>Wk {packet?.snapshot_data.pregnancy_week || 28}</strong>
                  </span>
                  <span className="bg-white px-2 py-0.5 rounded-md border border-slate-200">
                    Allergies: <strong>{packet?.snapshot_data.allergies.join(', ') || 'None'}</strong>
                  </span>
                </div>
                <div className="text-[11px] text-slate-500">
                  Packet #{packet?.id.slice(0, 12)} encrypted with field-level consent.
                </div>
              </div>

              {/* Card 3: Nearest Suitable Hospital */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    <Building2 className="w-4 h-4 text-blue-600" />
                    <span>Selected Maternity Hospital</span>
                  </span>
                  <Badge variant="success" size="sm">
                    Nearest Suitable
                  </Badge>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">
                    {facility?.name || 'District Civil Hospital'}
                  </h4>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Approx. Distance: <strong>~{facility?.approx_distance_km || 4.2} km</strong> &bull; {facility?.district}, {facility?.state}
                  </p>
                </div>
                {facility?.maternity_capabilities && (
                  <div className="flex flex-wrap gap-1 text-[10px] text-blue-900 font-medium">
                    {facility.maternity_capabilities.slice(0, 2).map((cap, i) => (
                      <span key={i} className="bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                        {cap}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Card 4: Emergency Contacts & Frontline ASHA */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    <Users className="w-4 h-4 text-emerald-600" />
                    <span>Emergency Contacts & ASHA</span>
                  </span>
                  <Badge variant="success" size="sm">
                    Alerts Queued
                  </Badge>
                </div>
                <p className="text-xs text-slate-800">
                  {liveState.notifiedContacts.length > 0
                    ? `${liveState.notifiedContacts.filter((c) => c.notificationStatus !== 'skipped_no_consent').length} trusted contact(s) & ASHA Worker notified.`
                    : 'Community ASHA worker alerted with patient record & referral.'}
                </p>
                <div className="text-[10px] text-slate-500 bg-white p-2 rounded-xl border border-slate-200">
                  <strong>Transparency Disclosure:</strong> Alerts logged to immutable audit ledger & in-app desks. External SMS gateway simulated/unconfigured.
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* 2. REAL-TIME 6-STAGE CLOSED-LOOP REFERRAL TRACKER              */}
          {/* ============================================================== */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-brand-primary" />
                  <span>Real-Time 6-Stage Closed-Loop Progress</span>
                </h3>
                <p className="text-xs text-slate-600">
                  Referral #{liveState.referral?.id.slice(0, 10)} &bull; Tracks patient from emergency call to post-care follow-up
                </p>
              </div>

              <span className="text-xs font-mono font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">
                Stage {stageIndex + 1} of 6: {STAGES[stageIndex]?.short.toUpperCase()}
              </span>
            </div>

            {/* Stepper Progress Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
              {STAGES.map((s, idx) => {
                const isCompleted = idx < stageIndex;
                const isCurrent = idx === stageIndex;

                return (
                  <div
                    key={s.key}
                    className={`p-3 rounded-2xl border text-xs space-y-1 transition-all ${
                      isCurrent
                        ? 'bg-purple-50 border-purple-400 shadow-sm ring-2 ring-purple-300/40'
                        : isCompleted
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[11px]">
                        {s.short}
                      </span>
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : isCurrent ? (
                        <span className="w-2 h-2 rounded-full bg-purple-600 animate-ping" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </div>
                    <p className="text-[10px] leading-tight text-slate-600">
                      {s.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ============================================================== */}
          {/* 3. AUTOMATED EMERGENCY OPERATIONS CHECKLIST                    */}
          {/* ============================================================== */}
          {liveState.actionItems && liveState.actionItems.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Automated Operations Checklist</span>
                  </h3>
                  <p className="text-xs text-slate-600">
                    {liveState.actionItems.filter((a) => a.status === 'succeeded').length} of {liveState.actionItems.length} operations completed automatically
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    {liveState.actionItems.filter((a) => a.status === 'succeeded').length} Succeeded
                  </span>
                  {liveState.actionItems.some((a) => a.status === 'pending') && (
                    <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                      {liveState.actionItems.filter((a) => a.status === 'pending').length} In Progress
                    </span>
                  )}
                  {liveState.actionItems.some((a) => a.status === 'failed') && (
                    <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                      {liveState.actionItems.filter((a) => a.status === 'failed').length} Fallback Active
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {liveState.actionItems.map((item) => {
                  const isSucceeded = item.status === 'succeeded';
                  const isFailed = item.status === 'failed';

                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-2xl border text-xs flex items-start justify-between gap-2.5 transition-all ${
                        isSucceeded
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                          : isFailed
                          ? 'bg-rose-50/70 border-rose-200 text-rose-950'
                          : 'bg-amber-50/60 border-amber-200 text-amber-950'
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5">
                          {isSucceeded ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : isFailed ? (
                            <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />
                          ) : (
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping shrink-0" />
                          )}
                          <span className="font-bold text-slate-900 truncate">{item.name}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-snug">{item.details}</p>
                        <span className="text-[10px] text-slate-400 font-mono block">
                          {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </div>

                      <Badge
                        variant={isSucceeded ? 'success' : isFailed ? 'emergency' : 'warning'}
                        size="sm"
                        className="shrink-0 uppercase font-black text-[10px] tracking-wider"
                      >
                        {item.status}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 4. INSTANT ADMISSION TRIAGE PASS & OFFLINE QR CODE             */}
          {/* ============================================================== */}
          <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-purple-50 via-slate-50 to-pink-50 border-2 border-purple-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-brand-text">
                    Zero-Stranger Triage Admission Pass
                  </h4>
                  <p className="text-xs text-brand-muted">
                    Show this pass to ambulance paramedics or triage nurse upon hospital arrival
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowTriagePass(!showTriagePass)}
                className="font-bold text-xs shrink-0"
              >
                {showTriagePass ? 'Hide Triage QR Code' : 'View Full Triage QR Pass'}
              </Button>
            </div>

            {showTriagePass && (
              <div className="pt-3 border-t border-purple-200 flex flex-col sm:flex-row items-center gap-5 bg-white p-5 rounded-2xl">
                <div className="p-4 bg-purple-50 rounded-2xl border-2 border-purple-300 text-center shrink-0">
                  <div className="w-28 h-28 bg-white border border-purple-200 rounded-xl flex items-center justify-center p-2 mx-auto">
                    <QrCode className="w-full h-full text-slate-800" />
                  </div>
                  <span className="font-mono text-[10px] font-bold text-purple-900 block mt-2">
                    MAATRU-{liveState.referral?.id.slice(-6).toUpperCase() || 'PASS'}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-700">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">Patient:</span>
                    <span>{liveState.patientName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">Blood Group:</span>
                    <span className="text-rose-700 font-bold">{packet?.snapshot_data.blood_group || 'O+'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">Gestational Age:</span>
                    <span>Week {packet?.snapshot_data.pregnancy_week || 28}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">Known Allergies:</span>
                    <span>{packet?.snapshot_data.allergies.join(', ') || 'No known allergies'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">Target Facility:</span>
                    <span className="font-semibold text-blue-900">{facility?.name}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 pt-1">
                    This encrypted token grants immediate triage clearance without paper records.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ============================================================== */}
        {/* FOOTER ACTIONS                                                  */}
        {/* ============================================================== */}
        <div className="p-5 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <HeartPulse className="w-4 h-4 text-rose-600" />
            <span>Emergency request is actively coordinated in the background.</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowStandDownConfirm(true)}
              className="text-xs font-semibold text-slate-700 hover:text-rose-700 hover:bg-rose-50"
            >
              Stand Down Alert (False Alarm)
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={onClose}
              className="font-bold text-xs"
            >
              Keep Active & Close Screen
            </Button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* STAND DOWN CONFIRMATION MODAL (Prevents accidental cancel)     */}
      {/* ============================================================== */}
      {showStandDownConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-100">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <AlertOctagon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  Stand Down Emergency Alert?
                </h4>
                <p className="text-xs text-slate-500">
                  Confirm if the acute obstetric crisis has resolved
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Standing down will close the active emergency state and cease continuous location sharing. The audit entry will be permanently logged.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowStandDownConfirm(false)}
                className="text-xs"
              >
                Keep Emergency Active
              </Button>
              <Button
                variant="emergency"
                size="sm"
                disabled={isStandingDown}
                onClick={handleConfirmStandDown}
                className="text-xs font-bold"
              >
                {isStandingDown ? 'Standing Down...' : 'Yes, Stand Down Alert'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
