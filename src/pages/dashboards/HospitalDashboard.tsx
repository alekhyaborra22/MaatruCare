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
  FileText,
  X,
  History,
} from 'lucide-react';

export function HospitalDashboard() {
  const { profile, signOut } = useAuth();

  const [facilities, setFacilities] = useState<AuthorizedFacility[]>([]);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>('fac-dist-hosp-01');
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'emergency' | 'info'; message: string } | null>(null);

  // Active Queue Tab
  const [activeQueue, setActiveQueue] = useState<
    'all' | 'help_requested' | 'hospital_acknowledged' | 'patient_contacted' | 'arrival_recorded' | 'care_status_updated' | 'closed'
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
      const facs = await getAuthorizedFacilities();
      setFacilities(facs);
      const refs = await getFacilityReferrals(selectedFacilityId);
      setReferrals(refs);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const refs = await getFacilityReferrals(selectedFacilityId);
      setReferrals(refs);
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
        setFeedback({ type: 'emergency', message: res.error || 'Contact recording failed.' });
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
        actorName: profile?.full_name || 'Coordinator Desk',
        actorRole: 'hospital_coordinator',
        verifierRole,
        verifierName,
        notes: arrivalNotes,
      });

      if (res.success) {
        setFeedback({ type: 'success', message: `Patient arrival verified by ${verifierName}.` });
        setActiveModal(null);
        handleRefresh();
      } else {
        setFeedback({ type: 'emergency', message: res.error || 'Arrival recording failed.' });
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
        actorName: profile?.full_name || 'Coordinator Desk',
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

  const openHistoryModal = async (ref: ReferralRecord) => {
    const events = await getReferralEvents(ref.id);
    setActiveModal({ type: 'history', referral: ref, events });
  };

  // Filter queues
  const filteredReferrals = referrals.filter((r) => {
    if (activeQueue === 'all') return true;
    if (activeQueue === 'closed') return r.is_closed;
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

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            isLoading={refreshing}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            className="border-white/30 text-white hover:bg-white/10 text-xs"
          >
            Refresh Queue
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
          className="px-3 py-1.5 rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-xs text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40 font-medium"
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
          <span className="text-[11px] font-bold uppercase text-purple-600 block flex items-center justify-between">
            <span>Admitted / In Triage</span>
            <Stethoscope className="w-3.5 h-3.5 text-purple-600" />
          </span>
          <div className="text-2xl font-black text-purple-700">
            {referrals.filter((r) => r.current_stage === 'arrival_recorded' || r.current_stage === 'care_status_updated').length}
          </div>
          <span className="text-[10px] text-gray-500">Stages 4 & 5: Physical evaluation</span>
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
          2. Contact Pending
        </button>

        <button
          onClick={() => setActiveQueue('patient_contacted')}
          className={`px-3.5 py-2 rounded-xl transition-all shrink-0 ${
            activeQueue === 'patient_contacted'
              ? 'bg-brand-primary text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text'
          }`}
        >
          3. Arrival Pending
        </button>

        <button
          onClick={() => setActiveQueue('arrival_recorded')}
          className={`px-3.5 py-2 rounded-xl transition-all shrink-0 ${
            activeQueue === 'arrival_recorded'
              ? 'bg-brand-primary text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text'
          }`}
        >
          4. Care Status Pending
        </button>

        <button
          onClick={() => setActiveQueue('care_status_updated')}
          className={`px-3.5 py-2 rounded-xl transition-all shrink-0 ${
            activeQueue === 'care_status_updated'
              ? 'bg-brand-primary text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text'
          }`}
        >
          5. Follow-up Pending
        </button>

        <button
          onClick={() => setActiveQueue('closed')}
          className={`px-3.5 py-2 rounded-xl transition-all shrink-0 ${
            activeQueue === 'closed'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-emerald-700 hover:bg-emerald-50'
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
            const elapsedMins = Math.round((Date.now() - new Date(ref.created_at).getTime()) / 60000);
            return (
              <Card
                key={ref.id}
                className="p-5 border border-purple-100 hover:shadow-md transition-shadow bg-white space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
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
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Elapsed: {elapsedMins}m
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-gray-900">
                      Patient: {ref.patient_name || 'Expectant Mother'}
                    </h3>
                    <p className="text-xs text-red-700 font-semibold flex items-center gap-1.5">
                      <AlertOctagon className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      {ref.urgency_reason}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openHistoryModal(ref)}
                      leftIcon={<History className="w-3.5 h-3.5" />}
                      className="text-xs border-purple-200 text-brand-primary hover:bg-purple-50"
                    >
                      Audit Trail
                    </Button>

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

      {/* MODAL 1: ACKNOWLEDGE REFERRAL */}
      {activeModal && activeModal.type === 'acknowledge' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-purple-100 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-purple-700" />
                Stage 2: Acknowledge Referral Receipt
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-gray-600">
              Confirm that {selectedFacility.name} has accepted incoming patient <strong>{activeModal.referral.patient_name}</strong> and reserved a bed.
            </p>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-gray-700 block mb-1">Triage Bay Assignment</label>
                <input
                  type="text"
                  value={bayAssignment}
                  onChange={(e) => setBayAssignment(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button variant="primary" size="sm" isLoading={modalLoading} onClick={handleAcknowledgeSubmit}>
                Confirm Acknowledgement
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: RECORD CONTACT */}
      {activeModal && activeModal.type === 'contact' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-purple-100 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <PhoneCall className="w-5 h-5 text-purple-700" />
                Stage 3: Record Patient Contact
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-gray-700 block mb-1">Contact Attempt Outcome</label>
                <select
                  value={contactOutcome}
                  onChange={(e) => setContactOutcome(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                >
                  <option value="contact_successful">Contact Successful (Spoke with Family/Driver)</option>
                  <option value="in_transit">Confirmed In-Transit with ETA</option>
                  <option value="contacted_via_asha">Contacted via Designated ASHA Escort</option>
                  <option value="phone_unreachable">Phone Unreachable / Network Busy</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-gray-700 block mb-1">Notes / Reported Patient Status</label>
                <textarea
                  rows={3}
                  value={contactNotes}
                  onChange={(e) => setContactNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button variant="primary" size="sm" isLoading={modalLoading} onClick={handleContactSubmit}>
                Save Contact Event
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: RECORD ARRIVAL */}
      {activeModal && activeModal.type === 'arrival' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-purple-100 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-purple-700" />
                Stage 4: Record Physical Arrival
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-gray-700 block mb-1">Verifying Personnel Role</label>
                <select
                  value={verifierRole}
                  onChange={(e) => setVerifierRole(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                >
                  <option value="triage_nurse">Triage Nurse</option>
                  <option value="asha_escort">Accompanying ASHA Escort</option>
                  <option value="ambulance_paramedic">Ambulance Paramedic / EMT</option>
                  <option value="security_gate">Emergency Gate Security</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-gray-700 block mb-1">Verifier Name</label>
                <input
                  type="text"
                  value={verifierName}
                  onChange={(e) => setVerifierName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
              </div>
              <div>
                <label className="font-semibold text-gray-700 block mb-1">Arrival Observations</label>
                <input
                  type="text"
                  value={arrivalNotes}
                  onChange={(e) => setArrivalNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button variant="primary" size="sm" isLoading={modalLoading} onClick={handleArrivalSubmit}>
                Confirm Patient Entry
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: CARE STATUS */}
      {activeModal && activeModal.type === 'care_status' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-purple-100 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-purple-700" />
                Stage 5: Update Clinical Care Status
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-gray-700 block mb-1">Clinical Placement Condition</label>
                <select
                  value={clinicalCondition}
                  onChange={(e) => setClinicalCondition(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                >
                  <option value="under_observation">Under Emergency Observation</option>
                  <option value="admitted_to_labor_ward">Admitted to Labor Ward</option>
                  <option value="emergency_c_section">Emergency Cesarean Section Underway</option>
                  <option value="transferred_to_icu">Transferred to Intensive Care (ICU/HDU)</option>
                  <option value="stabilized">Vitals Stabilized & Resting</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-gray-700 block mb-1">Clinical Summary / Interventions</label>
                <textarea
                  rows={3}
                  value={clinicalSummary}
                  onChange={(e) => setClinicalSummary(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button variant="primary" size="sm" isLoading={modalLoading} onClick={handleCareStatusSubmit}>
                Save Care Update
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: ASSIGN FOLLOW-UP (CLOSE LOOP) */}
      {activeModal && activeModal.type === 'follow_up' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-emerald-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-emerald-950 flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-emerald-600" />
                Stage 6: Assign Named Follow-up & Close Loop
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-gray-600">
              <strong>Clinical Governance Rule:</strong> A referral cannot end as an alert. You must assign a named responsible owner and specific follow-up actions before this referral can close.
            </p>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-gray-700 block mb-1">Named Responsible Owner *</label>
                <input
                  type="text"
                  value={followUpOwner}
                  onChange={(e) => setFollowUpOwner(e.target.value)}
                  placeholder="e.g. ASHA Sunita Devi & Dr. M. K. Kulkarni"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
              <div>
                <label className="font-semibold text-gray-700 block mb-1">Required Next Action *</label>
                <textarea
                  rows={2}
                  value={requiredAction}
                  onChange={(e) => setRequiredAction(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
              <div>
                <label className="font-semibold text-gray-700 block mb-1">Follow-up Due Date *</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button
                variant="primary"
                size="sm"
                isLoading={modalLoading}
                onClick={handleFollowUpSubmit}
                className="bg-emerald-700 hover:bg-emerald-800 font-bold"
              >
                Close Referral Loop
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 6: AUDIT TRAIL */}
      {activeModal && activeModal.type === 'history' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-purple-100 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-700" />
                Referral Audit Trail (#{activeModal.referral.id.slice(0, 10)})
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {activeModal.events.map((evt, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-purple-50/50 border border-purple-100 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-brand-deep capitalize">{evt.stage.replace(/_/g, ' ')}</span>
                    <span className="text-[10px] text-gray-400">{new Date(evt.created_at).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-gray-700">{evt.notes}</p>
                  <div className="text-[10px] text-gray-500 font-medium">
                    Actor: {evt.actor_name} ({evt.actor_role})
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="outline" size="sm" onClick={() => setActiveModal(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
