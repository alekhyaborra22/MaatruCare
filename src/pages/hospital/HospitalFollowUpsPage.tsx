import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  ReferralRecord,
  AuthorizedFacility
} from '../../types';
import {
  getAuthorizedFacilities,
  getFacilityReferrals,
  assignFollowUp
} from '../../services/referralService';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  ClipboardList,
  CalendarCheck,
  CheckCircle2,
  X,
  AlertTriangle,
} from 'lucide-react';

export function HospitalFollowUpsPage() {
  const { profile } = useAuth();

  const [facilities, setFacilities] = useState<AuthorizedFacility[]>([]);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>('fac-dist-hosp-01');
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Follow-up Assignment Modal
  const [selectedReferral, setSelectedReferral] = useState<ReferralRecord | null>(null);
  const [followUpOwner, setFollowUpOwner] = useState('Sunita Devi (ASHA #104) & PHC Sector 4 Medical Officer');
  const [requiredAction, setRequiredAction] = useState('Post-discharge BP monitoring every 48 hours and daily fetal kick count review.');
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]);
  const [modalLoading, setModalLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [facs, refs] = await Promise.all([
        getAuthorizedFacilities(),
        getFacilityReferrals(selectedFacilityId),
      ]);
      setFacilities(facs);
      setReferrals(refs);
    } catch (err) {
      console.error('Error loading referrals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedFacilityId]);

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReferral) return;
    setModalLoading(true);
    try {
      const res = await assignFollowUp({
        referralId: selectedReferral.id,
        actorId: profile?.id || 'coord-dr-priya',
        actorName: profile?.full_name || 'Dr. Priya Nair (Coordinator)',
        actorRole: 'hospital_coordinator',
        followUpOwnerName: followUpOwner,
        requiredAction,
        dueDate,
      });

      if (res.success) {
        setFeedback({
          type: 'success',
          message: `Closed-loop completed for Referral #${selectedReferral.id.slice(0, 8)}. Follow-up assigned to ${followUpOwner}.`,
        });
        setSelectedReferral(null);
        await loadData();
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to assign follow-up.',
      });
    } finally {
      setModalLoading(false);
    }
  };

  const readyForAssignment = referrals.filter((r) => r.current_stage === 'care_status_updated');
  const closedReferrals = referrals.filter((r) => r.current_stage === 'follow_up_assigned');

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-700 via-teal-800 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <CalendarCheck className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
              Closed-Loop Enforcement
            </span>
            <Badge variant="success" size="sm" className="bg-white/20 text-white border-white/30">
              Mandatory Follow-Up
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Follow-Up Assignments Desk
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100 max-w-xl leading-relaxed">
            &ldquo;An alert is not care.&rdquo; Referrals cannot be marked completed until a named community health worker (ASHA / PHC MO) and target due date are assigned.
          </p>
        </div>

        {/* Facility Selector */}
        <div className="p-3 bg-white/15 backdrop-blur-xs rounded-2xl border border-white/20 shrink-0 space-y-1">
          <span className="text-[10px] text-emerald-200 uppercase font-bold block">Facility</span>
          <select
            value={selectedFacilityId}
            onChange={(e) => setSelectedFacilityId(e.target.value)}
            className="bg-white text-slate-800 text-xs font-bold rounded-xl px-3 py-2 border-none shadow-xs"
          >
            {facilities.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs sm:text-sm flex items-center gap-2.5 font-medium border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Ready for Assignment Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-brand-text flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-emerald-600" />
              <span>Pending Follow-up Assignment ({readyForAssignment.length})</span>
            </h2>
            <p className="text-xs text-brand-muted">
              Stage 5 patients stabilized or treated, awaiting community handoff to close the referral loop
            </p>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner size="lg" />
        ) : readyForAssignment.length === 0 ? (
          <div className="p-10 text-center bg-white rounded-3xl border border-dashed border-slate-200 space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h4 className="text-sm font-bold text-brand-text">All Post-Care Follow-Ups Assigned</h4>
            <p className="text-xs text-brand-muted max-w-sm mx-auto">
              Zero stabilized patients awaiting community follow-up assignments.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {readyForAssignment.map((ref) => (
              <Card
                key={ref.id}
                className="bg-white border-2 border-emerald-200 p-6 rounded-3xl shadow-xs space-y-4 hover:border-emerald-400 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-emerald-800">
                      #{ref.id.slice(0, 10)}
                    </span>
                    <Badge variant="success" size="sm">
                      READY TO CLOSE
                    </Badge>
                  </div>
                  <h3 className="text-base font-bold text-brand-text">{ref.urgency_reason}</h3>
                  <p className="text-xs text-brand-muted">Patient ID: {ref.patient_id}</p>
                </div>

                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<CalendarCheck className="w-4 h-4" />}
                    onClick={() => setSelectedReferral(ref)}
                    className="w-full font-bold bg-emerald-700 hover:bg-emerald-800"
                  >
                    Assign Follow-up & Close Referral
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Completed Closed-Loop Referrals */}
      {closedReferrals.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-slate-200">
          <h2 className="text-base font-bold text-brand-text">
            Closed Referrals with Accountable Ownership ({closedReferrals.length})
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {closedReferrals.map((ref) => (
              <Card
                key={ref.id}
                className="bg-slate-50 border-slate-200 p-5 rounded-2xl text-xs space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-slate-700">#{ref.id.slice(0, 10)}</span>
                  <Badge variant="success" size="sm">
                    STAGE 6 CLOSED
                  </Badge>
                </div>
                <p className="font-medium text-slate-800">{ref.urgency_reason}</p>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-0.5">
                  <div>Follow-up Assigned: <strong className="text-emerald-800">{ref.assigned_follow_up_name || 'Assigned ASHA Worker'}</strong></div>
                  <div>Accountability: <span className="text-emerald-700 font-semibold">Closed-loop follow-up verified</span></div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Assignment Modal */}
      {selectedReferral && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-emerald-200 space-y-5 relative">
            <button
              onClick={() => setSelectedReferral(null)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-text">
                  Assign Follow-Up & Close Loop
                </h3>
                <p className="text-xs text-brand-muted">
                  Referral #{selectedReferral.id.slice(0, 8)} &bull; Stage 6 Completion
                </p>
              </div>
            </div>

            <form onSubmit={handleAssignSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Designated Follow-Up Owner (Name & Role)
                </label>
                <input
                  type="text"
                  value={followUpOwner}
                  onChange={(e) => setFollowUpOwner(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-semibold"
                  placeholder="e.g. Sunita Devi (ASHA #104)"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Required Clinical Action & Frequency
                </label>
                <textarea
                  value={requiredAction}
                  onChange={(e) => setRequiredAction(e.target.value)}
                  rows={2}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Target Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-mono"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedReferral(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={modalLoading}
                  className="font-bold bg-emerald-700 hover:bg-emerald-800"
                >
                  {modalLoading ? 'Assigning...' : 'Lock Follow-Up & Complete Referral'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
