import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Card, CardTitle } from '../../components/ui/Card';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { PregnancyOverviewCard } from '../../components/care-packet/PregnancyOverviewCard';
import { MedicalTimeline } from '../../components/care-packet/MedicalTimeline';
import { DailyCheckinModule } from '../../components/care-packet/DailyCheckinModule';
import { EmergencyContactsCard } from '../../components/care-packet/EmergencyContactsCard';
import { TrustedContactsManager } from '../../components/trusted-contacts/TrustedContactsManager';
import { DataProvenanceLegend } from '../../components/care-packet/DataProvenanceLegend';
import { ReferralStageTracker } from '../../components/dashboard-preview/ReferralStageTracker';
import { RequestReferralModal } from '../../components/referrals/RequestReferralModal';
import { 
  PregnancyRecord, 
  MedicalTimelineEntry, 
  DailyCheckin, 
  EmergencyContact,
  PatientReport,
  EmergencyHandoverPacket,
  ReferralRecord,
  ReferralEventRecord,
  FollowUpTaskRecord,
} from '../../types';
import { 
  getPregnancyRecord, 
  getTimelineEntries, 
  getDailyCheckins, 
  getEmergencyContacts 
} from '../../services/carePacketService';
import { fetchPatientReports } from '../../services/reportStorageService';
import { getPatientHandoverPackets } from '../../services/handoverService';
import { 
  getPatientReferrals, 
  getReferralEvents, 
  getFollowUpTasks 
} from '../../services/referralService';
import { calculateReferralSla } from '../../services/slaEscalationService';
import { ReportUploadModal } from '../../components/reports/ReportUploadModal';
import { ExtractionReviewModal } from '../../components/reports/ExtractionReviewModal';
import { ReportCard } from '../../components/reports/ReportCard';
import { EmergencyHandoverModal } from '../../components/handover/EmergencyHandoverModal';
import { Link } from 'react-router-dom';
import { 
  Heart, 
  AlertOctagon, 
  LogOut, 
  ShieldCheck, 
  Layers,
  FileText,
  UploadCloud,
  ArrowRight,
  PlusCircle,
  Building2,
  CalendarCheck,
  History,
  CheckCircle2,
  Clock,
  AlertTriangle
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
  const [reports, setReports] = useState<PatientReport[]>([]);
  const [handoverPackets, setHandoverPackets] = useState<EmergencyHandoverPacket[]>([]);

  // Phase 6 Referral States
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [selectedReferralId, setSelectedReferralId] = useState<string | null>(null);
  const [referralEvents, setReferralEvents] = useState<ReferralEventRecord[]>([]);
  const [followUpTasks, setFollowUpTasks] = useState<FollowUpTaskRecord[]>([]);

  const [loading, setLoading] = useState(true);

  // Modals for reports, handover, and referrals
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [reviewingReport, setReviewingReport] = useState<PatientReport | null>(null);
  const [isHandoverModalOpen, setIsHandoverModalOpen] = useState(false);
  const [isRequestReferralOpen, setIsRequestReferralOpen] = useState(false);

  // Active Section Tab
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'checkin' | 'contacts' | 'reports' | 'referral'>('overview');

  useEffect(() => {
    async function loadPatientCarePacket() {
      setLoading(true);
      try {
        const [record, timeline, checkins, contacts, reps, pkts, refs, tasks] = await Promise.all([
          getPregnancyRecord(patientId),
          getTimelineEntries(patientId),
          getDailyCheckins(patientId),
          getEmergencyContacts(patientId),
          fetchPatientReports(patientId),
          getPatientHandoverPackets(patientId),
          getPatientReferrals(patientId),
          getFollowUpTasks(patientId),
        ]);

        setPregnancyRecord(record);
        setTimelineEntries(timeline);
        setDailyCheckins(checkins);
        setEmergencyContacts(contacts);
        setReports(reps);
        setHandoverPackets(pkts);
        setReferrals(refs);
        setFollowUpTasks(tasks);

        if (refs.length > 0) {
          setSelectedReferralId(refs[0].id);
          const evts = await getReferralEvents(refs[0].id);
          setReferralEvents(evts);
        }
      } catch (err) {
        console.error('Error loading care packet:', err);
      } finally {
        setLoading(false);
      }
    }

    loadPatientCarePacket();
  }, [patientId]);

  // Load events whenever selected referral changes
  const handleSelectReferral = async (refId: string) => {
    setSelectedReferralId(refId);
    const evts = await getReferralEvents(refId);
    setReferralEvents(evts);
  };

  const refreshReports = async () => {
    const reps = await fetchPatientReports(patientId);
    setReports(reps);
  };

  const handleExtractionConfirmed = async () => {
    const [record, timeline, reps] = await Promise.all([
      getPregnancyRecord(patientId),
      getTimelineEntries(patientId),
      fetchPatientReports(patientId),
    ]);
    setPregnancyRecord(record);
    setTimelineEntries(timeline);
    setReports(reps);
  };

  const handleReferralCreated = async (newRef: ReferralRecord) => {
    const updated = [newRef, ...referrals];
    setReferrals(updated);
    setSelectedReferralId(newRef.id);
    const evts = await getReferralEvents(newRef.id);
    setReferralEvents(evts);
    setActiveTab('referral');
  };

  const selectedReferral = referrals.find((r) => r.id === selectedReferralId) || referrals[0] || null;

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
            onClick={() => setIsHandoverModalOpen(true)}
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

      {/* Active Handover Status Banner if a packet exists */}
      {handoverPackets.length > 0 && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-red-950">
            <AlertOctagon className="w-4 h-4 text-red-600 shrink-0" />
            <span>
              <strong>Active Emergency Handover Snapshot Ready:</strong> Packet #{handoverPackets[0].id.slice(0, 10)} generated ({handoverPackets[0].status.replace('_', ' ')}).
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/patient/emergency-handover"
              className="font-bold text-red-700 hover:text-red-900 inline-flex items-center gap-1"
            >
              View Handover Portal
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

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
          onClick={() => setActiveTab('reports')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 flex items-center gap-1.5 ${
            activeTab === 'reports'
              ? 'bg-brand-primary text-white shadow-xs'
              : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text hover:bg-brand-lavender/40'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>E. Medical Reports & AI</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-brand-lavender text-brand-deep">
            {reports.length}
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
          <span>F. Active Referral Loop</span>
          {referrals.length > 0 && (
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-brand-lavender text-brand-deep">
              {referrals.length}
            </span>
          )}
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

          {/* TAB 4: TRUSTED CONTACTS & CONSENT */}
          {activeTab === 'contacts' && (
            <div className="space-y-8">
              <TrustedContactsManager patientId={patientId} />
              <div className="pt-6 border-t border-brand-lavender-light">
                <EmergencyContactsCard
                  contacts={emergencyContacts}
                  patientId={patientId}
                  onContactsUpdated={(updated) => setEmergencyContacts(updated)}
                />
              </div>
            </div>
          )}

          {/* TAB 5: MEDICAL REPORTS & AI EXTRACTION */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-gradient-to-r from-purple-50 to-white rounded-2xl border border-purple-100">
                <div>
                  <h3 className="text-lg font-bold text-gray-950 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-purple-700" />
                    Private Medical Reports & AI-Assisted Extraction
                  </h3>
                  <p className="text-xs text-gray-600 mt-1 max-w-xl">
                    Upload PDF scans or images of ultrasound reports, lab tests, and discharge summaries. Our clinical AI pipeline extracts vital parameters with source citations for your review before anything updates your Care Packet.
                  </p>
                </div>

                <Button
                  variant="primary"
                  onClick={() => setIsUploadModalOpen(true)}
                  leftIcon={<UploadCloud className="w-4 h-4" />}
                  className="shrink-0 bg-purple-700 hover:bg-purple-800"
                >
                  Upload Medical Report
                </Button>
              </div>

              {reports.length === 0 ? (
                <div className="text-center py-12 px-4 rounded-2xl border-2 border-dashed border-purple-200 bg-purple-50/50">
                  <FileText className="w-12 h-12 text-purple-400 mx-auto mb-3" />
                  <h4 className="text-base font-semibold text-gray-800">No Medical Reports Uploaded Yet</h4>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1 mb-4">
                    Upload ultrasound scans, hospital discharge notes, or antenatal cards to automatically extract clinical details.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => setIsUploadModalOpen(true)}
                    leftIcon={<UploadCloud className="w-4 h-4" />}
                    className="text-xs"
                  >
                    Upload Your First Document
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {reports.map((report) => (
                    <ReportCard
                      key={report.id}
                      report={report}
                      onRefresh={refreshReports}
                      onOpenReview={(rep) => setReviewingReport(rep)}
                    />
                  ))}
                </div>
              )}

              <DataProvenanceLegend />
            </div>
          )}

          {/* TAB 6: REFERRAL LIFECYCLE TRACKER (PHASE 6 CLOSED LOOP) */}
          {activeTab === 'referral' && (
            <div className="space-y-6">
              {/* Top Action Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-gradient-to-r from-brand-lavender/40 to-white rounded-2xl border border-brand-lavender-light">
                <div>
                  <h3 className="text-lg font-bold text-brand-deep flex items-center gap-2">
                    <Layers className="w-5 h-5 text-brand-primary" />
                    Closed-Loop Emergency Referral Protocol
                  </h3>
                  <p className="text-xs text-brand-muted mt-1 max-w-xl">
                    "No referral should end at an alert." Track every sequential stage in real time from initial transfer request through triage admission and mandatory community follow-up.
                  </p>
                </div>

                <Button
                  variant="emergency"
                  size="md"
                  onClick={() => setIsRequestReferralOpen(true)}
                  leftIcon={<PlusCircle className="w-4 h-4" />}
                  className="shrink-0 font-bold shadow-md shadow-red-950/20"
                >
                  Initiate Urgent Referral
                </Button>
              </div>

              {/* Referral Switcher if multiple exist */}
              {referrals.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  <span className="text-xs font-bold text-brand-muted uppercase shrink-0">Your Referrals:</span>
                  {referrals.map((ref) => (
                    <button
                      key={ref.id}
                      onClick={() => handleSelectReferral(ref.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all border ${
                        selectedReferral?.id === ref.id
                          ? 'bg-brand-primary text-white border-brand-primary shadow-xs'
                          : 'bg-white text-brand-text border-brand-lavender-light hover:bg-brand-lavender/20'
                      }`}
                    >
                      #{ref.id.slice(0, 10)} ({ref.facility_name?.split(' ')[0]}...)
                    </button>
                  ))}
                </div>
              )}

              {/* Main Referral Tracker */}
              {selectedReferral ? (
                <div className="space-y-6">
                  {/* Active Referral Metadata Card */}
                  {(() => {
                    const sla = calculateReferralSla(selectedReferral, referralEvents);
                    return (
                      <div className="p-4 rounded-2xl bg-white border border-brand-lavender-light shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Building2 className="w-4 h-4 text-brand-primary" />
                            <span className="font-bold text-brand-deep text-sm">
                              {selectedReferral.facility_name}
                            </span>
                            <Badge
                              variant={
                                selectedReferral.triage_priority === 'critical'
                                  ? 'emergency'
                                  : selectedReferral.triage_priority === 'urgent'
                                  ? 'warning'
                                  : 'primary'
                              }
                              size="sm"
                            >
                              {selectedReferral.triage_priority.toUpperCase()} PRIORITY
                            </Badge>

                            {/* Transparent SLA Status */}
                            {sla.slaStatus === 'escalated' ? (
                              <Badge variant="emergency" size="sm" className="flex items-center gap-1 font-bold animate-pulse">
                                <AlertTriangle className="w-3 h-3 text-amber-300" />
                                EXPEDITED &bull; SUPERVISOR MONITORING ACTIVE
                              </Badge>
                            ) : sla.isBreached ? (
                              <Badge variant="warning" size="sm" className="flex items-center gap-1 font-bold">
                                <Clock className="w-3 h-3 text-amber-700" />
                                STAGE UNDER HOSPITAL TRIAGE REVIEW
                              </Badge>
                            ) : (
                              <Badge variant="success" size="sm" className="flex items-center gap-1 text-[11px]">
                                <Clock className="w-3 h-3 text-emerald-700" />
                                SLA ON TRACK ({sla.elapsedMinutes}m / {sla.targetSlaMinutes}m)
                              </Badge>
                            )}
                          </div>
                          <p className="text-brand-text">
                            <strong>Reason:</strong> {selectedReferral.urgency_reason}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <span className="text-brand-muted block text-[11px]">Logged Since</span>
                            <span className="font-medium text-brand-deep">
                              {new Date(selectedReferral.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Upgraded 6-Stage Visual Stepper */}
                  <ReferralStageTracker
                    referral={selectedReferral}
                    events={referralEvents}
                    onRefresh={() => handleSelectReferral(selectedReferral.id)}
                  />

                  {/* Follow-Up Tasks Section */}
                  {followUpTasks.length > 0 && (
                    <Card className="border-brand-lavender-light shadow-card bg-white p-5 space-y-4">
                      <CardTitle className="text-base font-bold text-brand-deep flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <CalendarCheck className="w-4 h-4 text-emerald-600" />
                          Mandatory Community Follow-Up Assignment (Closed Loop)
                        </span>
                        <Badge variant="success" size="sm">
                          GOVERNANCE ENFORCED
                        </Badge>
                      </CardTitle>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        {followUpTasks.map((task) => (
                          <div
                            key={task.id}
                            className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-emerald-950">
                                Assigned Owner: {task.assigned_to_name}
                              </span>
                              <span className="font-mono text-[10px] text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded">
                                Due: {task.due_date}
                              </span>
                            </div>
                            <p className="text-emerald-900 leading-relaxed">
                              <strong>Required Clinical Action:</strong> {task.required_action}
                            </p>
                            <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Status: {task.status.toUpperCase()}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}

                  {/* Audit Trail Timeline */}
                  {referralEvents.length > 0 && (
                    <Card className="border-brand-lavender-light shadow-card bg-white p-5 space-y-4">
                      <CardTitle className="text-base font-bold text-brand-deep flex items-center gap-2">
                        <History className="w-4 h-4 text-brand-primary" />
                        Referral Audit Trail & Sequence Log
                      </CardTitle>

                      <div className="space-y-2.5">
                        {referralEvents.map((evt, idx) => (
                          <div
                            key={evt.id || idx}
                            className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                          >
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-brand-deep uppercase text-[11px]">
                                  {evt.stage.replace('_', ' ')}
                                </span>
                                <span className="text-brand-muted text-[10px]">
                                  by {evt.actor_name} ({evt.actor_role.replace('_', ' ')})
                                </span>
                              </div>
                              <p className="text-brand-text">{evt.notes}</p>
                            </div>

                            <span className="text-brand-muted font-mono text-[10px] shrink-0">
                              {new Date(evt.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}
                </div>
              ) : (
                <div className="text-center py-12 px-4 rounded-2xl border-2 border-dashed border-brand-lavender bg-brand-lavender/20 space-y-3">
                  <Layers className="w-12 h-12 text-brand-primary/60 mx-auto" />
                  <h4 className="text-base font-bold text-brand-deep">No Active Emergency Referrals</h4>
                  <p className="text-xs text-brand-muted max-w-md mx-auto">
                    When high-risk obstetric conditions require transfer to a higher-level facility, an emergency referral is initiated with real-time tracking across all 6 stages.
                  </p>
                  <Button
                    variant="emergency"
                    size="sm"
                    onClick={() => setIsRequestReferralOpen(true)}
                    leftIcon={<PlusCircle className="w-4 h-4" />}
                    className="font-bold"
                  >
                    Initiate Urgent Referral
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Upload and Review Modals */}
      <ReportUploadModal
        patientId={patientId}
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onReportUploaded={(newReport) => {
          setReports([newReport, ...reports]);
          setIsUploadModalOpen(false);
        }}
      />

      {reviewingReport && (
        <ExtractionReviewModal
          report={reviewingReport}
          isOpen={Boolean(reviewingReport)}
          onClose={() => setReviewingReport(null)}
          onExtractionConfirmed={handleExtractionConfirmed}
        />
      )}

      {/* Emergency Handover Modal */}
      <EmergencyHandoverModal
        patientId={patientId}
        patientName={profile?.full_name || 'Expectant Mother'}
        isOpen={isHandoverModalOpen}
        onClose={() => setIsHandoverModalOpen(false)}
        onPacketCreated={(newPkt) => {
          setHandoverPackets([newPkt, ...handoverPackets]);
        }}
      />

      {/* Request Referral Modal (Phase 6) */}
      <RequestReferralModal
        patientId={patientId}
        patientName={profile?.full_name || 'Expectant Mother'}
        isOpen={isRequestReferralOpen}
        onClose={() => setIsRequestReferralOpen(false)}
        onReferralCreated={handleReferralCreated}
      />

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
