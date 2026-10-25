import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ReferralRecord, ReferralEventRecord, FollowUpTaskRecord } from '../../types';
import { getPatientReferrals, getReferralEvents, getFollowUpTasks } from '../../services/referralService';
import { ReferralStageTracker } from '../../components/dashboard-preview/ReferralStageTracker';
import { RequestReferralModal } from '../../components/referrals/RequestReferralModal';
import { Card, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  Layers,
  CalendarCheck,
  CheckCircle2,
  History,
  PlusCircle
} from 'lucide-react';

export function PatientReferralsPage() {
  const { user, profile } = useAuth();
  const patientId = user?.id || profile?.id || 'synthetic-patient-001';

  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [selectedReferralId, setSelectedReferralId] = useState<string | null>(null);
  const [referralEvents, setReferralEvents] = useState<ReferralEventRecord[]>([]);
  const [followUpTasks, setFollowUpTasks] = useState<FollowUpTaskRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRequestReferralOpen, setIsRequestReferralOpen] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [refs, tasks] = await Promise.all([
          getPatientReferrals(patientId),
          getFollowUpTasks(patientId),
        ]);
        setReferrals(refs);
        setFollowUpTasks(tasks);

        if (refs.length > 0) {
          setSelectedReferralId(refs[0].id);
          const evts = await getReferralEvents(refs[0].id);
          setReferralEvents(evts);
        }
      } catch (err) {
        console.error('Error loading referrals:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [patientId]);

  const handleSelectReferral = async (refId: string) => {
    setSelectedReferralId(refId);
    const evts = await getReferralEvents(refId);
    setReferralEvents(evts);
  };

  const handleReferralCreated = async (newRef: ReferralRecord) => {
    const updated = [newRef, ...referrals];
    setReferrals(updated);
    setSelectedReferralId(newRef.id);
    const evts = await getReferralEvents(newRef.id);
    setReferralEvents(evts);
  };

  const selectedReferral = referrals.find((r) => r.id === selectedReferralId) || referrals[0] || null;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-700 via-brand-deep to-indigo-800 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Layers className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-200">
              Closed-Loop Care Tracking
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Referrals & Care Updates
          </h1>
          <p className="text-xs sm:text-sm text-purple-100 max-w-xl leading-relaxed">
            Every emergency transfer or facility referral follows strict sequential milestones: from hospital acknowledgement and arrival verification to care updates and mandatory follow-up.
          </p>
        </div>

        <Button
          variant="emergency"
          size="md"
          leftIcon={<PlusCircle className="w-4 h-4" />}
          onClick={() => setIsRequestReferralOpen(true)}
          className="font-bold shadow-md shadow-red-950/20 shrink-0"
        >
          Request Hospital Referral
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] space-y-3">
          <LoadingSpinner size="lg" />
          <p className="text-xs text-brand-muted">Loading referral records...</p>
        </div>
      ) : referrals.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-brand-lavender-light space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-50 text-brand-deep flex items-center justify-center mx-auto">
            <Layers className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-brand-text">No Active Hospital Referrals</h3>
          <p className="text-xs text-brand-muted max-w-md mx-auto">
            When high-risk obstetric conditions require care at a tertiary hospital, an emergency referral is initiated with real-time tracking across all 6 stages.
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
      ) : (
        <div className="space-y-6">
          {/* Multiple Referrals Picker */}
          {referrals.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              <span className="text-xs font-bold text-brand-muted shrink-0 mr-1">Your Referrals:</span>
              {referrals.map((ref) => {
                const isSelected = ref.id === selectedReferralId;
                return (
                  <button
                    key={ref.id}
                    onClick={() => handleSelectReferral(ref.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${
                      isSelected
                        ? 'bg-brand-primary text-white shadow-xs'
                        : 'bg-white border border-brand-lavender-light text-brand-muted hover:text-brand-text'
                    }`}
                  >
                    #{ref.id.slice(0, 10)} ({ref.facility_name ? ref.facility_name.split(' ')[0] : 'Hospital'})
                  </button>
                );
              })}
            </div>
          )}

          {/* Active 6-Stage Visual Stepper */}
          {selectedReferral && (
            <ReferralStageTracker
              referral={selectedReferral}
              events={referralEvents}
              onRefresh={() => handleSelectReferral(selectedReferral.id)}
            />
          )}

          {/* Follow-Up Tasks Section */}
          {followUpTasks.length > 0 && (
            <Card className="border-brand-lavender-light shadow-sm bg-white p-6 space-y-4">
              <CardTitle className="text-base font-bold text-brand-deep flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CalendarCheck className="w-4 h-4 text-emerald-600" />
                  Mandatory Post-Discharge Follow-Up Assignment
                </span>
                <Badge variant="success" size="sm">
                  CLOSED-LOOP GOVERNANCE
                </Badge>
              </CardTitle>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {followUpTasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-950">
                        Assigned Worker: {task.assigned_to_name}
                      </span>
                      <span className="font-mono text-[10px] text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded">
                        Target: {task.due_date}
                      </span>
                    </div>
                    <p className="text-emerald-900 leading-relaxed">
                      <strong>Required Care Action:</strong> {task.required_action}
                    </p>
                    <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Care Status: {task.status.toUpperCase()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Audit Trail Timeline */}
          {referralEvents.length > 0 && (
            <Card className="border-brand-lavender-light shadow-sm bg-white p-6 space-y-4">
              <CardTitle className="text-base font-bold text-brand-deep flex items-center gap-2">
                <History className="w-4 h-4 text-brand-primary" />
                Referral Audit Trail & Timestamped Log
              </CardTitle>

              <div className="space-y-2.5">
                {referralEvents.map((evt, idx) => (
                  <div
                    key={evt.id || idx}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-brand-deep uppercase text-[11px]">
                          {evt.stage.replace('_', ' ')}
                        </span>
                        <span className="text-brand-muted text-[10px]">
                          recorded by {evt.actor_name} ({evt.actor_role.replace('_', ' ')})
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
      )}

      {/* Request Referral Modal */}
      <RequestReferralModal
        patientId={patientId}
        patientName={profile?.full_name || 'Expectant Mother'}
        isOpen={isRequestReferralOpen}
        onClose={() => setIsRequestReferralOpen(false)}
        onReferralCreated={handleReferralCreated}
      />
    </div>
  );
}
