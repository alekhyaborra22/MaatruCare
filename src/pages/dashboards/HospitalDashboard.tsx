import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Alert } from '../../components/ui/Alert';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  ReferralRecord,
  ReferralEventRecord,
  AuthorizedFacility,
  ReferralStageKey,
  ReferralSlaConfig,
  ReferralEscalationRecord,
  SlaCalculationResult,
  EscalationSweepReport,
} from '../../types';
import {
  getAuthorizedFacilities,
  getFacilityReferrals,
  getReferralEvents,
  acknowledgeReferral,
  recordPatientContact,
  recordArrival,
  updateCareStatus,
  assignFollowUp,
} from '../../services/referralService';
import {
  calculateReferralSla,
  getSlaConfigs,
  getFacilityEscalations,
  runEscalationSweep,
} from '../../services/slaEscalationService';
import { EscalationModal } from '../../components/sla/EscalationModal';
import { ResolveEscalationModal } from '../../components/sla/ResolveEscalationModal';
import { SlaConfigModal } from '../../components/sla/SlaConfigModal';
import {
  Building2,
  Clock,
  AlertOctagon,
  LogOut,
  Activity,
  CheckCircle2,
  PhoneCall,
  UserCheck,
  Stethoscope,
  CalendarCheck,
  RefreshCw,
  X,
  History,
  AlertTriangle,
  Sliders,
  Search,
} from 'lucide-react';

export function HospitalDashboard() {
  const { profile, signOut } = useAuth();

  const [facilities, setFacilities] = useState<AuthorizedFacility[]>([]);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>('fac-dist-hosp-01');
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [eventsMap, setEventsMap] = useState<Record<string, ReferralEventRecord[]>>({});
  const [slaConfigs, setSlaConfigs] = useState<ReferralSlaConfig[]>([]);
  const [escalations, setEscalations] = useState<ReferralEscalationRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isSweeping, setIsSweeping] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'emergency' | 'info'; message: string } | null>(null);

  // Active Queue Tab
  const [activeQueue, setActiveQueue] = useState<
    'all' | 'help_requested' | 'hospital_acknowledged' | 'patient_contacted' | 'arrival_recorded' | 'care_status_updated' | 'closed' | 'overdue_escalated'
  >('all');

  // Modals state
  const [activeModal, setActiveModal] = useState<
    | { type: 'acknowledge'; referral: ReferralRecord }
    | { type: 'contact'; referral: ReferralRecord }
    | { type: 'arrival'; referral: ReferralRecord }
    | { type: 'care_status'; referral: ReferralRecord }
    | { type: 'follow_up'; referral: ReferralRecord }
    | { type: 'history'; referral: ReferralRecord; events: ReferralEventRecord[] }
    | null
  >(null);

  // SLA and Escalation Modals
  const [escalatingItem, setEscalatingItem] = useState<{ referral: ReferralRecord; sla: SlaCalculationResult } | null>(null);
  const [resolvingEscalation, setResolvingEscalation] = useState<ReferralEscalationRecord | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);

  // Modal form states
  const [modalLoading, setModalLoading] = useState(false);
  const [bayAssignment, setBayAssignment] = useState('Maternity HDU Bay 2');
  const [contactOutcome, setContactOutcome] = useState<'contact_successful' | 'phone_unreachable' | 'contacted_via_asha' | 'in_transit'>('contact_successful');
  const [contactNotes, setContactNotes] = useState('ETA ~15 mins via Janani Express. Patient resting left lateral.');
  const [verifierRole, setVerifierRole] = useState<'triage_nurse' | 'asha_escort' | 'ambulance_paramedic' | 'security_gate'>('triage_nurse');
  const [verifierName, setVerifierName] = useState('Sister Geeta (Triage Desk)');
  const [arrivalNotes, setArrivalNotes] = useState('Wheelchair admission directly to Labor Room HDU.');
  const [clinicalCondition, setClinicalCondition] = useState<'admitted_to_labor_ward' | 'under_observation' | 'emergency_c_section' | 'stabilized' | 'transferred_to_icu'>('under_observation');
  const [clinicalSummary, setClinicalSummary] = useState('Vitals: BP 142/88. IV Labetalol 20mg administered. Fetal heart rate 138 bpm regular.');
  const [followUpOwner, setFollowUpOwner] = useState('Sunita Devi (ASHA #104) & PHC Sector 4 Medical Officer');
  const [requiredAction, setRequiredAction] = useState('Post-discharge BP monitoring every 48 hours and daily fetal kick count review.');
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]);

  useEffect(() => {
    loadInitialData();
  }, [selectedFacilityId]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [facs, refs, configs, escs] = await Promise.all([
        getAuthorizedFacilities(),
        getFacilityReferrals(selectedFacilityId),
        getSlaConfigs(selectedFacilityId),
        getFacilityEscalations(selectedFacilityId),
      ]);
      setFacilities(facs);
      setReferrals(refs);
      setSlaConfigs(configs);
      setEscalations(escs);

      // Load events for all open referrals
      const eventsObj: Record<string, ReferralEventRecord[]> = {};
      await Promise.all(
        refs.map(async (r) => {
          const evts = await getReferralEvents(r.id);
          eventsObj[r.id] = evts;
        })
      );
      setEventsMap(eventsObj);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const [refs, escs] = await Promise.all([
        getFacilityReferrals(selectedFacilityId),
        getFacilityEscalations(selectedFacilityId),
      ]);
      setReferrals(refs);
      setEscalations(escs);

      const eventsObj: Record<string, ReferralEventRecord[]> = {};
      await Promise.all(
        refs.map(async (r) => {
          const evts = await getReferralEvents(r.id);
          eventsObj[r.id] = evts;
        })
      );
      setEventsMap(eventsObj);
    } finally {
      setRefreshing(false);
    }
  };

  const selectedFacility = facilities.find((f) => f.id === selectedFacilityId) || facilities[0];

  // Stage Action Handlers
  const handleAcknowledgeSubmit = async () => {
    if (!activeModal || activeModal.type !== 'acknowledge') return;
    setModalLoading(true);
    try {
      const res = await acknowledgeReferral({
        referralId: activeModal.referral.id,
        coordinatorId: profile?.id || 'coord-dr-priya',
        coordinatorName: profile?.full_name || 'Dr. Priya Nair (Coordinator)',
        facilityId: selectedFacilityId,
        bayAssignment,
        notes: `Bay allocated: ${bayAssignment}`,
      });

      if (res.success) {
        setFeedback({ type: 'success', message: `Referral #${activeModal.referral.id.slice(0, 8)} acknowledged. Triage bay allocated.` });
        setActiveModal(null);
        handleRefresh();
      } else {
        setFeedback({ type: 'emergency', message: res.error || 'Acknowledgement failed.' });
      }
    } finally {
      setModalLoading(false);
    }
  };

  const handleContactSubmit = async () => {
    if (!activeModal || activeModal.type !== 'contact') return;
    setModalLoading(true);
    try {
      const res = await recordPatientContact({
        referralId: activeModal.referral.id,
        actorId: profile?.id || 'coord-dr-priya',
        actorName: profile?.full_name || 'Coordinator Desk',
        actorRole: 'hospital_coordinator',
        contactOutcome,
        notes: contactNotes,
      });

      if (res.success) {
        setFeedback({ type: 'success', message: `Patient contact recorded (${contactOutcome.replace('_', ' ')}).` });
        setActiveModal(null);
        handleRefresh();
      } else {
        setFeedback({ type: 'emergency', message: res.error || 'Contact record failed.' });
      }
    } finally {
      setModalLoading(false);
    }
  };

  const handleArrivalSubmit = async () => {
    if (!activeModal || activeModal.type !== 'arrival') return;
    setModalLoading(true);
    try {
      const res = await recordArrival({
        referralId: activeModal.referral.id,
        actorId: profile?.id || 'coord-dr-priya',
        actorName: profile?.full_name || 'Sister Geeta (Triage)',
        actorRole: 'triage_nurse',
        verifierRole,
        verifierName,
        notes: arrivalNotes,
      });

      if (res.success) {
        setFeedback({ type: 'success', message: `Patient arrival verified by ${verifierName}. Admitted into triage.` });
        setActiveModal(null);
        handleRefresh();
      } else {
        setFeedback({ type: 'emergency', message: res.error || 'Arrival record failed.' });
      }
    } finally {
      setModalLoading(false);
    }
  };

  const handleCareStatusSubmit = async () => {
    if (!activeModal || activeModal.type !== 'care_status') return;
    setModalLoading(true);
    try {
      const res = await updateCareStatus({
        referralId: activeModal.referral.id,
        actorId: profile?.id || 'coord-dr-priya',
        actorName: profile?.full_name || 'Dr. Priya Nair',
        actorRole: 'hospital_coordinator',
        currentCondition: clinicalCondition,
        clinicalSummary,
      });

      if (res.success) {
        setFeedback({ type: 'success', message: `Care status updated: ${clinicalCondition.replace('_', ' ')}.` });
        setActiveModal(null);
        handleRefresh();
      } else {
        setFeedback({ type: 'emergency', message: res.error || 'Care status update failed.' });
      }
    } finally {
      setModalLoading(false);
    }
  };

  const handleFollowUpSubmit = async () => {
    if (!activeModal || activeModal.type !== 'follow_up') return;
    setModalLoading(true);
    try {
      const res = await assignFollowUp({
        referralId: activeModal.referral.id,
        actorId: profile?.id || 'coord-dr-priya',
        actorName: profile?.full_name || 'Coordinator Desk',
        actorRole: 'hospital_coordinator',
        followUpOwnerName: followUpOwner,
        requiredAction,
        dueDate,
      });

      if (res.success) {
        setFeedback({
          type: 'success',
          message: `Closed loop completed! Follow-up assigned to ${followUpOwner}. Referral closed.`,
        });
        setActiveModal(null);
        handleRefresh();
      } else {
        setFeedback({ type: 'emergency', message: res.error || 'Follow-up assignment failed.' });
      }
    } finally {
      setModalLoading(false);
    }
  };

  const handleRunSweep = async () => {
    setIsSweeping(true);
    try {
      const report: EscalationSweepReport = await runEscalationSweep(
        selectedFacilityId,
        referrals,
        eventsMap,
        {
          id: profile?.id || 'coord-dr-priya',
          name: profile?.full_name || 'Dr. Priya Nair',
          role: 'hospital_coordinator',
        },
        slaConfigs
      );

      setFeedback({
        type: 'info',
        message: `Escalation Sweep Complete: Scanned ${report.scannedCount} open referrals. Breached: ${report.breachedCount}, Newly escalated: ${report.newlyEscalatedCount}, Already escalated: ${report.alreadyEscalatedCount}.`,
      });

      await handleRefresh();
    } finally {
      setIsSweeping(false);
    }
  };

  const openHistoryModal = async (ref: ReferralRecord) => {
    const events = await getReferralEvents(ref.id);
    setActiveModal({ type: 'history', referral: ref, events });
  };

  // Filter queues
  const filteredReferrals = referrals.filter((r) => {
    if (activeQueue === 'all') return true;
    if (activeQueue === 'closed') return r.is_closed;
    if (activeQueue === 'overdue_escalated') {
      if (r.is_closed) return false;
      const sla = calculateReferralSla(r, eventsMap[r.id] || [], slaConfigs);
      return sla.isBreached || sla.slaStatus === 'escalated';
    }
    return r.current_stage === activeQueue && !r.is_closed;
  });

  const getStageBadge = (stage: ReferralStageKey) => {
    switch (stage) {
      case 'help_requested':
        return (
          <Badge variant="emergency" className="flex items-center gap-1 animate-pulse">
            <AlertOctagon className="w-3 h-3" />
            1. Help Requested
          </Badge>
        );
      case 'hospital_acknowledged':
        return (
          <Badge variant="warning" className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            2. Hospital Acknowledged
          </Badge>
        );
      case 'patient_contacted':
        return (
          <Badge variant="secondary" className="flex items-center gap-1 bg-purple-100 text-purple-900 border-purple-200">
            <PhoneCall className="w-3 h-3" />
            3. Patient Contacted
          </Badge>
        );
      case 'arrival_recorded':
        return (
          <Badge variant="primary" className="flex items-center gap-1">
            <UserCheck className="w-3 h-3" />
            4. Arrival Recorded
          </Badge>
        );
      case 'care_status_updated':
        return (
          <Badge variant="primary" className="flex items-center gap-1 bg-indigo-100 text-indigo-900 border-indigo-200">
            <Stethoscope className="w-3 h-3" />
            5. Care Status Updated
          </Badge>
        );
      case 'follow_up_assigned':
        return (
          <Badge variant="success" className="flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            6. Follow-up Assigned (Closed)
          </Badge>
        );
    }
  };

  // Count overdue & escalations
  const overdueCount = referrals.filter((r) => {
    if (r.is_closed) return false;
    const sla = calculateReferralSla(r, eventsMap[r.id] || [], slaConfigs);
    return sla.isBreached || sla.slaStatus === 'escalated';
  }).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-brand-deep to-[#2d1b54] text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Building2 className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-lavender-light">
              Facility Triage & Referral Coordination Desk
            </span>
            <Badge variant="success" size="sm" className="bg-emerald-500/20 text-emerald-200 border-emerald-400/30">
              Coordinator Authorized
            </Badge>
            <Badge variant="warning" size="sm" className="bg-amber-400/20 text-amber-200 border-amber-400/30">
              Simulated Facility Prototype
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {selectedFacility?.name || 'District Hospital Triage'}
          </h1>
          <p className="text-xs sm:text-sm text-brand-lavender max-w-xl leading-relaxed">
            Emergency hotline: {selectedFacility?.emergency_phone} &bull; Closed-loop 6-stage accountability: No referral ends at an alert.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="emergency"
            size="sm"
            onClick={handleRunSweep}
            isLoading={isSweeping}
            leftIcon={<Search className="w-3.5 h-3.5" />}
            className="font-bold text-xs shadow-md shadow-red-950/20"
          >
            Run Escalation Sweep
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsConfigModalOpen(true)}
            leftIcon={<Sliders className="w-3.5 h-3.5" />}
            className="border-white/30 text-white hover:bg-white/10 text-xs"
          >
            Configure SLAs
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            isLoading={refreshing}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            className="border-white/30 text-white hover:bg-white/10 text-xs"
          >
            Refresh
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={signOut}
            leftIcon={<LogOut className="w-3.5 h-3.5" />}
            className="border-white/30 text-white hover:bg-white/10 text-xs"
          >
            Sign Out
          </Button>
        </div>
      </div>

      {/* Facility Selector */}
      <div className="p-4 rounded-2xl bg-white border border-brand-lavender-light shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-brand-text font-semibold">
          <Building2 className="w-4 h-4 text-brand-primary" />
          <span>Active Facility View (Simulated Prototype):</span>
        </div>
        <select
          value={selectedFacilityId}
          onChange={(e) => setSelectedFacilityId(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-xs text-brand-text focus:outline-hidden font-medium"
        >
          {facilities.map((fac) => (
            <option key={fac.id} value={fac.id}>
              {fac.name} ({fac.district})
            </option>
          ))}
        </select>
      </div>

      {feedback && (
        <Alert variant={feedback.type} className="text-xs">
          {feedback.message}
        </Alert>
      )}

      {/* Queue Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-white border-brand-lavender-light space-y-1">
          <span className="text-[11px] font-bold uppercase text-red-600 block flex items-center justify-between">
            <span>Awaiting Ack</span>
            <AlertOctagon className="w-3.5 h-3.5 text-red-600" />
          </span>
          <div className="text-2xl font-black text-red-700">
            {referrals.filter((r) => r.current_stage === 'help_requested').length}
          </div>
          <span className="text-[10px] text-gray-500">Stage 1: Pending acceptance</span>
        </Card>

        <Card className="p-4 bg-white border-brand-lavender-light space-y-1">
          <span className="text-[11px] font-bold uppercase text-amber-600 block flex items-center justify-between">
            <span>In Transit & Contact</span>
            <PhoneCall className="w-3.5 h-3.5 text-amber-600" />
          </span>
          <div className="text-2xl font-black text-amber-700">
            {referrals.filter((r) => r.current_stage === 'hospital_acknowledged' || r.current_stage === 'patient_contacted').length}
          </div>
          <span className="text-[10px] text-gray-500">Stages 2 & 3: Bay ready / En route</span>
        </Card>

        <Card className="p-4 bg-white border-brand-lavender-light space-y-1">
          <span className="text-[11px] font-bold uppercase text-red-700 block flex items-center justify-between">
            <span>Overdue & Stalled</span>
            <AlertTriangle className="w-3.5 h-3.5 text-red-700" />
          </span>
          <div className="text-2xl font-black text-red-800">
            {overdueCount}
          </div>
          <span className="text-[10px] text-red-600 font-medium">SLA Breached / Escalated</span>
        </Card>

        <Card className="p-4 bg-white border-brand-lavender-light space-y-1">
          <span className="text-[11px] font-bold uppercase text-emerald-600 block flex items-center justify-between">
            <span>Closed Loop Complete</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          </span>
          <div className="text-2xl font-black text-emerald-700">
            {referrals.filter((r) => r.is_closed).length}
          </div>
          <span className="text-[10px] text-gray-500">Stage 6: Named follow-up locked</span>
        </Card>
      </div>

      {/* Queue Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-semibold">
        <button
          onClick={() => setActiveQueue('all')}
          className={`px-3.5 py-2 rounded-xl transition-all shrink-0 ${
            activeQueue === 'all'
              ? 'bg-brand-primary text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text'
          }`}
        >
          All Referrals ({referrals.length})
        </button>

        <button
          onClick={() => setActiveQueue('overdue_escalated')}
          className={`px-3.5 py-2 rounded-xl transition-all shrink-0 flex items-center gap-1.5 ${
            activeQueue === 'overdue_escalated'
              ? 'bg-red-700 text-white shadow-xs'
              : 'bg-white border border-red-200 text-red-800 hover:bg-red-50'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Overdue & Escalations</span>
          <span className="px-1.5 py-0.2 rounded-full bg-red-100 text-red-900 text-[10px]">
            {overdueCount}
          </span>
        </button>

        <button
          onClick={() => setActiveQueue('help_requested')}
          className={`px-3.5 py-2 rounded-xl transition-all shrink-0 flex items-center gap-1.5 ${
            activeQueue === 'help_requested'
              ? 'bg-red-600 text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-red-700 hover:bg-red-50'
          }`}
        >
          <span>1. Needs Ack</span>
          <span className="px-1.5 py-0.2 rounded-full bg-red-100 text-red-900 text-[10px]">
            {referrals.filter((r) => r.current_stage === 'help_requested').length}
          </span>
        </button>

        <button
          onClick={() => setActiveQueue('hospital_acknowledged')}
          className={`px-3.5 py-2 rounded-xl transition-all shrink-0 ${
            activeQueue === 'hospital_acknowledged'
              ? 'bg-brand-primary text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text'
          }`}
        >
          2. Hospital Acked
        </button>

        <button
          onClick={() => setActiveQueue('patient_contacted')}
          className={`px-3.5 py-2 rounded-xl transition-all shrink-0 ${
            activeQueue === 'patient_contacted'
              ? 'bg-brand-primary text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text'
          }`}
        >
          3. En Route
        </button>

        <button
          onClick={() => setActiveQueue('arrival_recorded')}
          className={`px-3.5 py-2 rounded-xl transition-all shrink-0 ${
            activeQueue === 'arrival_recorded'
              ? 'bg-brand-primary text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text'
          }`}
        >
          4. Arrived at Gate
        </button>

        <button
          onClick={() => setActiveQueue('care_status_updated')}
          className={`px-3.5 py-2 rounded-xl transition-all shrink-0 ${
            activeQueue === 'care_status_updated'
              ? 'bg-brand-primary text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text'
          }`}
        >
          5. Under Care
        </button>

        <button
          onClick={() => setActiveQueue('closed')}
          className={`px-3.5 py-2 rounded-xl transition-all shrink-0 ${
            activeQueue === 'closed'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text'
          }`}
        >
          6. Closed & Verified
        </button>
      </div>

      {/* Referrals List */}
      {loading ? (
        <div className="py-16">
          <LoadingSpinner size="lg" label="Loading facility triage queue..." />
        </div>
      ) : filteredReferrals.length === 0 ? (
        <Card className="p-12 text-center border-2 border-dashed border-purple-200 bg-purple-50/20 space-y-2">
          <Activity className="w-10 h-10 text-purple-400 mx-auto" />
          <h4 className="text-sm font-bold text-gray-800">Queue is Clear</h4>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            No active referrals matching this filter in {selectedFacility.name}.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredReferrals.map((ref) => {
            const sla = calculateReferralSla(ref, eventsMap[ref.id] || [], slaConfigs);
            const matchingEscalation = escalations.find(
              (e) => e.referral_id === ref.id && !e.is_resolved
            );

            return (
              <Card
                key={ref.id}
                className={`p-5 border transition-shadow bg-white space-y-4 ${
                  sla.slaStatus === 'escalated'
                    ? 'border-red-400 ring-2 ring-red-500/20 shadow-md'
                    : sla.isBreached
                    ? 'border-red-300 bg-red-50/10'
                    : sla.isWarning
                    ? 'border-amber-300'
                    : 'border-purple-100 hover:shadow-md'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand-deep">
                        #{ref.id.slice(0, 10)}
                      </span>
                      {getStageBadge(ref.current_stage)}
                      <Badge
                        variant={ref.triage_priority === 'critical' ? 'emergency' : 'warning'}
                        size="sm"
                        className="uppercase text-[10px]"
                      >
                        {ref.triage_priority} Triage
                      </Badge>

                      {/* SLA Status Pill */}
                      {sla.slaStatus === 'escalated' ? (
                        <Badge variant="emergency" size="sm" className="flex items-center gap-1 font-bold animate-pulse">
                          <AlertTriangle className="w-3 h-3 text-amber-300" />
                          SUPERVISOR ESCALATION ACTIVE
                        </Badge>
                      ) : sla.isBreached ? (
                        <Badge variant="emergency" size="sm" className="flex items-center gap-1 font-bold">
                          <AlertOctagon className="w-3 h-3" />
                          OVERDUE (+{(sla.elapsedMinutes - sla.targetSlaMinutes).toFixed(0)}m) &bull; BREACHED
                        </Badge>
                      ) : sla.isWarning ? (
                        <Badge variant="warning" size="sm" className="flex items-center gap-1 font-bold">
                          <Clock className="w-3 h-3" />
                          APPROACHING SLA ({sla.remainingMinutes}m left)
                        </Badge>
                      ) : (
                        <Badge variant="neutral" size="sm" className="flex items-center gap-1 text-[11px] text-brand-muted">
                          <Clock className="w-3 h-3 text-brand-primary" />
                          SLA {sla.elapsedMinutes}m / {sla.targetSlaMinutes}m
                        </Badge>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-gray-900">
                      Patient: {ref.patient_name || 'Expectant Mother'}
                    </h3>
                    <p className="text-xs text-red-700 font-semibold flex items-center gap-1.5">
                      <AlertOctagon className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      {ref.urgency_reason}
                    </p>

                    <div className="flex items-center gap-3 text-[11px] text-brand-muted pt-0.5">
                      <span>
                        <strong>Responsible:</strong> {sla.responsibleRole}
                      </span>
                      <span>&bull;</span>
                      <span>
                        Stage Elapsed: <strong>{sla.elapsedMinutes} mins</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openHistoryModal(ref)}
                      leftIcon={<History className="w-3.5 h-3.5" />}
                      className="text-xs border-purple-200 text-brand-primary hover:bg-purple-50"
                    >
                      Audit Trail
                    </Button>

                    {/* Escalation Actions */}
                    {matchingEscalation ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setResolvingEscalation(matchingEscalation)}
                        leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                        className="text-xs border-emerald-300 text-emerald-800 hover:bg-emerald-50 font-bold"
                      >
                        Resolve Escalation
                      </Button>
                    ) : sla.isBreached && !ref.is_closed ? (
                      <Button
                        variant="emergency"
                        size="sm"
                        onClick={() => setEscalatingItem({ referral: ref, sla })}
                        leftIcon={<AlertTriangle className="w-3.5 h-3.5" />}
                        className="text-xs font-bold shadow-xs"
                      >
                        Escalate
                      </Button>
                    ) : null}

                    {/* Stage Specific Action Triggers */}
                    {ref.current_stage === 'help_requested' && (
                      <Button
                        variant="emergency"
                        size="sm"
                        onClick={() => setActiveModal({ type: 'acknowledge', referral: ref })}
                        leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                        className="text-xs font-bold"
                      >
                        Acknowledge Receipt
                      </Button>
                    )}

                    {ref.current_stage === 'hospital_acknowledged' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setActiveModal({ type: 'contact', referral: ref })}
                        leftIcon={<PhoneCall className="w-3.5 h-3.5" />}
                        className="text-xs bg-purple-700 hover:bg-purple-800"
                      >
                        Record Contact
                      </Button>
                    )}

                    {ref.current_stage === 'patient_contacted' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setActiveModal({ type: 'arrival', referral: ref })}
                        leftIcon={<UserCheck className="w-3.5 h-3.5" />}
                        className="text-xs bg-purple-700 hover:bg-purple-800"
                      >
                        Record Arrival
                      </Button>
                    )}

                    {ref.current_stage === 'arrival_recorded' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setActiveModal({ type: 'care_status', referral: ref })}
                        leftIcon={<Stethoscope className="w-3.5 h-3.5" />}
                        className="text-xs bg-purple-700 hover:bg-purple-800"
                      >
                        Update Care Status
                      </Button>
                    )}

                    {ref.current_stage === 'care_status_updated' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setActiveModal({ type: 'follow_up', referral: ref })}
                        leftIcon={<CalendarCheck className="w-3.5 h-3.5" />}
                        className="text-xs bg-emerald-700 hover:bg-emerald-800 font-bold"
                      >
                        Assign Follow-up & Close Loop
                      </Button>
                    )}

                    {ref.current_stage === 'follow_up_assigned' && (
                      <Badge variant="success" size="sm" className="flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Closed Loop Complete
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Active Escalation Notice Banner on Card */}
                {matchingEscalation && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>
                        <strong>Escalated to {matchingEscalation.escalated_to_name}:</strong> {matchingEscalation.reason}
                      </span>
                    </div>
                    <span className="text-[11px] text-red-700 font-mono shrink-0">
                      Delivery: {matchingEscalation.delivery_status}
                    </span>
                  </div>
                )}

                {ref.assigned_follow_up_name && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-center justify-between">
                    <span>
                      <strong>Named Follow-up Responsibility:</strong> {ref.assigned_follow_up_name}
                    </span>
                    <span className="text-[11px] text-emerald-800">Closed Loop Certified</span>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Stage Specific Action Modals */}
      {/* 1. Acknowledge Receipt Modal */}
      {activeModal?.type === 'acknowledge' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <Card className="max-w-md w-full bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-red-600" />
                Stage 2: Acknowledge Incoming Referral
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              Confirm receipt of incoming emergency transfer for <strong>{activeModal.referral.patient_name || 'Expectant Mother'}</strong>. Triage coordinator verifies bed and clinical readiness.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Triage Bay / Room Allocation:</label>
              <input
                type="text"
                value={bayAssignment}
                onChange={(e) => setBayAssignment(e.target.value)}
                className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:outline-hidden text-brand-text"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button variant="emergency" size="sm" isLoading={modalLoading} onClick={handleAcknowledgeSubmit} className="font-bold">
                Confirm & Alert Triage Team
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* 2. Patient Contact Modal */}
      {activeModal?.type === 'contact' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <Card className="max-w-md w-full bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <PhoneCall className="w-5 h-5 text-purple-700" />
                Stage 3: Record In-Transit Patient Contact
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-700">Contact Outcome:</label>
              <select
                value={contactOutcome}
                onChange={(e) => setContactOutcome(e.target.value as any)}
                className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:outline-hidden text-brand-text"
              >
                <option value="contact_successful">Contact Successful — Patient en route</option>
                <option value="in_transit">Contacted Ambulance Paramedic</option>
                <option value="contacted_via_asha">Contacted Accompanying ASHA Worker</option>
                <option value="phone_unreachable">Phone Ringing / Unreachable</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Clinical / Transit Notes & ETA:</label>
              <input
                type="text"
                value={contactNotes}
                onChange={(e) => setContactNotes(e.target.value)}
                className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:outline-hidden text-brand-text"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button variant="primary" size="sm" isLoading={modalLoading} onClick={handleContactSubmit} className="bg-purple-700 hover:bg-purple-800">
                Record Contact
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* 3. Arrival Recording Modal */}
      {activeModal?.type === 'arrival' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <Card className="max-w-md w-full bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-purple-700" />
                Stage 4: Record Physical Patient Arrival
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-gray-700">Verifier Role:</label>
                <select
                  value={verifierRole}
                  onChange={(e) => setVerifierRole(e.target.value as any)}
                  className="w-full text-xs rounded-xl border border-gray-300 p-2 focus:outline-hidden text-brand-text"
                >
                  <option value="triage_nurse">Triage Nurse</option>
                  <option value="asha_escort">ASHA Escort</option>
                  <option value="ambulance_paramedic">Paramedic</option>
                  <option value="security_gate">Gate Security</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-gray-700">Verifier Full Name:</label>
                <input
                  type="text"
                  value={verifierName}
                  onChange={(e) => setVerifierName(e.target.value)}
                  className="w-full text-xs rounded-xl border border-gray-300 p-2 focus:outline-hidden text-brand-text"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Admission Notes & Immediate Bay Transfer:</label>
              <input
                type="text"
                value={arrivalNotes}
                onChange={(e) => setArrivalNotes(e.target.value)}
                className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:outline-hidden text-brand-text"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button variant="primary" size="sm" isLoading={modalLoading} onClick={handleArrivalSubmit} className="bg-purple-700 hover:bg-purple-800">
                Confirm Physical Arrival
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* 4. Care Status Update Modal */}
      {activeModal?.type === 'care_status' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <Card className="max-w-md w-full bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-indigo-700" />
                Stage 5: Update Clinical Care Status
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Current Condition / Admission Ward:</label>
              <select
                value={clinicalCondition}
                onChange={(e) => setClinicalCondition(e.target.value as any)}
                className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:outline-hidden text-brand-text"
              >
                <option value="under_observation">Under Observation (HDU Labor Ward)</option>
                <option value="admitted_to_labor_ward">Admitted to Active Labor Ward</option>
                <option value="emergency_c_section">Prepared for Emergency C-Section</option>
                <option value="stabilized">Vitals Stabilized / Routine Monitoring</option>
                <option value="transferred_to_icu">Transferred to Obstetric ICU</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Clinical Evaluation Summary & Vitals:</label>
              <textarea
                value={clinicalSummary}
                onChange={(e) => setClinicalSummary(e.target.value)}
                rows={3}
                className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:outline-hidden text-brand-text"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button variant="primary" size="sm" isLoading={modalLoading} onClick={handleCareStatusSubmit} className="bg-indigo-700 hover:bg-indigo-800">
                Update Care Record
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* 5. Follow-up Assignment Modal */}
      {activeModal?.type === 'follow_up' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <Card className="max-w-md w-full bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-emerald-600" />
                Stage 6: Mandatory Follow-up Assignment
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-purple-50 text-xs text-purple-950 border border-purple-200">
              <strong>Closed Loop Rule Enforced:</strong> A referral cannot be closed without a named follow-up owner and scheduled clinical action.
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Named Follow-up Responsible Person(s):</label>
              <input
                type="text"
                value={followUpOwner}
                onChange={(e) => setFollowUpOwner(e.target.value)}
                placeholder="e.g. Sunita Devi (ASHA) & Dr. Rao (PHC)"
                className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:outline-hidden text-brand-text"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Required Post-Discharge Action:</label>
              <textarea
                value={requiredAction}
                onChange={(e) => setRequiredAction(e.target.value)}
                rows={2}
                className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:outline-hidden text-brand-text"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Follow-up Due Date:</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:outline-hidden text-brand-text"
                required
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button variant="primary" size="sm" isLoading={modalLoading} onClick={handleFollowUpSubmit} className="bg-emerald-700 hover:bg-emerald-800 font-bold">
                Lock Follow-up & Close Referral
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* 6. History / Audit Log Modal */}
      {activeModal?.type === 'history' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <Card className="max-w-xl w-full bg-white p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <History className="w-5 h-5 text-brand-primary" />
                Referral Audit Trail #{activeModal.referral.id.slice(0, 10)}
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {activeModal.events.map((evt, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-purple-50/50 border border-purple-100 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-brand-deep uppercase text-[11px]">
                      {evt.stage.replace('_', ' ')}
                    </span>
                    <span className="text-gray-400 text-[10px] font-mono">
                      {new Date(evt.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="text-gray-600">
                    <strong>Actor:</strong> {evt.actor_name} ({evt.actor_role})
                  </div>
                  <p className="text-gray-800 italic text-[11px]">&ldquo;{evt.notes}&rdquo;</p>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2 border-t">
              <Button variant="primary" size="sm" onClick={() => setActiveModal(null)}>
                Close Trail
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Phase 7 Modals */}
      {escalatingItem && (
        <EscalationModal
          referral={escalatingItem.referral}
          sla={escalatingItem.sla}
          isOpen={Boolean(escalatingItem)}
          actorId={profile?.id || 'coord-dr-priya'}
          actorName={profile?.full_name || 'Dr. Priya Nair'}
          actorRole="hospital_coordinator"
          onClose={() => setEscalatingItem(null)}
          onEscalated={() => {
            setFeedback({
              type: 'emergency',
              message: `Escalation triggered for referral #${escalatingItem.referral.id.slice(0, 8)}. District supervisor alerted.`,
            });
            handleRefresh();
          }}
        />
      )}

      {resolvingEscalation && (
        <ResolveEscalationModal
          escalation={resolvingEscalation}
          isOpen={Boolean(resolvingEscalation)}
          resolverId={profile?.id || 'coord-dr-priya'}
          resolverName={profile?.full_name || 'Dr. Priya Nair'}
          resolverRole="hospital_coordinator"
          onClose={() => setResolvingEscalation(null)}
          onResolved={() => {
            setFeedback({
              type: 'success',
              message: `Escalation #${resolvingEscalation.id.slice(0, 8)} successfully resolved. Resolution notes logged.`,
            });
            handleRefresh();
          }}
        />
      )}

      <SlaConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        onConfigUpdated={() => {
          getSlaConfigs(selectedFacilityId).then((cfgs) => setSlaConfigs(cfgs));
        }}
      />
    </div>
  );
}
