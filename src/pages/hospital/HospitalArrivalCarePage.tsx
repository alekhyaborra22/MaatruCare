import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  ReferralRecord,
  AuthorizedFacility
} from '../../types';
import {
  getAuthorizedFacilities,
  getFacilityReferrals,
  recordArrival,
  updateCareStatus
} from '../../services/referralService';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  UserCheck,
  Stethoscope,
  CheckCircle2,
  X,
  AlertTriangle
} from 'lucide-react';

export function HospitalArrivalCarePage() {
  const { profile } = useAuth();

  const [facilities, setFacilities] = useState<AuthorizedFacility[]>([]);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>('fac-dist-hosp-01');
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Arrival Modal
  const [arrivalReferral, setArrivalReferral] = useState<ReferralRecord | null>(null);
  const [verifierRole, setVerifierRole] = useState<'triage_nurse' | 'asha_escort' | 'ambulance_paramedic' | 'security_gate'>('triage_nurse');
  const [verifierName, setVerifierName] = useState('Sister Geeta (Triage Desk)');
  const [arrivalNotes, setArrivalNotes] = useState('Wheelchair admission directly to Labor Room HDU.');

  // Care Status Modal
  const [careReferral, setCareReferral] = useState<ReferralRecord | null>(null);
  const [clinicalCondition, setClinicalCondition] = useState<'admitted_to_labor_ward' | 'under_observation' | 'emergency_c_section' | 'stabilized' | 'transferred_to_icu'>('under_observation');
  const [clinicalSummary, setClinicalSummary] = useState('Vitals: BP 142/88. IV Labetalol 20mg administered. FHR 138 bpm regular.');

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

  const handleArrivalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!arrivalReferral) return;
    setModalLoading(true);
    try {
      await recordArrival({
        referralId: arrivalReferral.id,
        actorId: profile?.id || 'coord-dr-priya',
        actorName: profile?.full_name || 'Dr. Priya Nair (Coordinator)',
        actorRole: 'hospital_coordinator',
        verifierRole,
        verifierName,
        notes: arrivalNotes,
      });
      setFeedback({
        type: 'success',
        message: `Arrival verified for Referral #${arrivalReferral.id.slice(0, 8)}. Patient received at triage gate.`,
      });
      setArrivalReferral(null);
      await loadData();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to record arrival.',
      });
    } finally {
      setModalLoading(false);
    }
  };

  const handleCareStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!careReferral) return;
    setModalLoading(true);
    try {
      await updateCareStatus({
        referralId: careReferral.id,
        actorId: profile?.id || 'coord-dr-priya',
        actorName: profile?.full_name || 'Dr. Priya Nair (Coordinator)',
        actorRole: 'hospital_coordinator',
        currentCondition: clinicalCondition,
        clinicalSummary,
      });
      setFeedback({
        type: 'success',
        message: `Care status updated for Referral #${careReferral.id.slice(0, 8)}. Stage 5 documented.`,
      });
      setCareReferral(null);
      await loadData();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update care status.',
      });
    } finally {
      setModalLoading(false);
    }
  };

  const pendingArrival = referrals.filter((r) => r.current_stage === 'patient_contacted');
  const pendingCare = referrals.filter((r) => r.current_stage === 'arrival_recorded');

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-800 to-brand-deep text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <UserCheck className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
              Reception & Clinical Triage
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Patient Arrival & Care Status
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 max-w-xl leading-relaxed">
            Verify in-person arrival through the hospital gate (Stage 4) and document clinical admission and treatment condition updates (Stage 5).
          </p>
        </div>

        {/* Facility Selector */}
        <div className="p-3 bg-white/15 backdrop-blur-xs rounded-2xl border border-white/20 shrink-0 space-y-1">
          <span className="text-[10px] text-blue-200 uppercase font-bold block">Facility</span>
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

      {/* Two Dedicated Sub-Desks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Sub-Desk A: Ready for Gate Arrival Verification */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-brand-text flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-blue-600" />
              <span>Pending Arrival Verification ({pendingArrival.length})</span>
            </h2>
            <span className="text-[11px] text-brand-muted">Stage 3 &rarr; 4</span>
          </div>

          {loading ? (
            <LoadingSpinner size="md" />
          ) : pendingArrival.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-dashed border-slate-200 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <p className="text-xs text-brand-muted">No patients currently awaiting gate arrival verification.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingArrival.map((ref) => (
                <Card
                  key={ref.id}
                  className="bg-white border-blue-200 p-5 rounded-2xl shadow-xs space-y-3 hover:border-blue-400 transition-all"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-xs font-bold text-blue-700">
                        #{ref.id.slice(0, 10)}
                      </span>
                      <h4 className="font-bold text-sm text-brand-text mt-0.5">{ref.urgency_reason}</h4>
                      <p className="text-xs text-brand-muted">
                        Patient ID: {ref.patient_id}
                        {(ref.metadata as any)?.patient_name && <span> &bull; <strong>{(ref.metadata as any).patient_name}</strong></span>}
                      </p>
                      {((ref.metadata as any)?.care_packet_summary) && (
                        <div className="flex flex-wrap gap-1.5 text-[11px] pt-1.5">
                          <span className="bg-red-50 text-rose-700 font-bold px-2 py-0.5 rounded-md border border-red-200">
                            Blood: {(ref.metadata as any).care_packet_summary.blood_group || 'O+'}
                          </span>
                          {(ref.metadata as any).care_packet_summary.pregnancy_week && (
                            <span className="bg-purple-50 text-purple-700 font-medium px-2 py-0.5 rounded-md border border-purple-200">
                              Wk {(ref.metadata as any).care_packet_summary.pregnancy_week}
                            </span>
                          )}
                          {(ref.metadata as any).care_packet_summary.allergies?.length > 0 && (
                            <span className="bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded-md">
                              Allergies: {(ref.metadata as any).care_packet_summary.allergies.join(', ')}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <Badge variant="primary" size="sm">
                      IN TRANSIT
                    </Badge>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<UserCheck className="w-3.5 h-3.5" />}
                    onClick={() => {
                      setArrivalReferral(ref);
                      setVerifierName('Sister Geeta (Triage Desk)');
                    }}
                    className="w-full text-xs font-bold"
                  >
                    Verify Gate Arrival (Stage 4)
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Sub-Desk B: Ready for Care Status Update */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-brand-text flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-indigo-600" />
              <span>Pending Care Status Update ({pendingCare.length})</span>
            </h2>
            <span className="text-[11px] text-brand-muted">Stage 4 &rarr; 5</span>
          </div>

          {loading ? (
            <LoadingSpinner size="md" />
          ) : pendingCare.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-dashed border-slate-200 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <p className="text-xs text-brand-muted">No arrived patients currently awaiting care status updates.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingCare.map((ref) => (
                <Card
                  key={ref.id}
                  className="bg-white border-indigo-200 p-5 rounded-2xl shadow-xs space-y-3 hover:border-indigo-400 transition-all"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-xs font-bold text-indigo-700">
                        #{ref.id.slice(0, 10)}
                      </span>
                      <h4 className="font-bold text-sm text-brand-text mt-0.5">{ref.urgency_reason}</h4>
                      <p className="text-xs text-brand-muted">
                        Patient ID: {ref.patient_id}
                        {(ref.metadata as any)?.patient_name && <span> &bull; <strong>{(ref.metadata as any).patient_name}</strong></span>}
                      </p>
                      {((ref.metadata as any)?.care_packet_summary) && (
                        <div className="flex flex-wrap gap-1.5 text-[11px] pt-1.5">
                          <span className="bg-red-50 text-rose-700 font-bold px-2 py-0.5 rounded-md border border-red-200">
                            Blood: {(ref.metadata as any).care_packet_summary.blood_group || 'O+'}
                          </span>
                          {(ref.metadata as any).care_packet_summary.pregnancy_week && (
                            <span className="bg-purple-50 text-purple-700 font-medium px-2 py-0.5 rounded-md border border-purple-200">
                              Wk {(ref.metadata as any).care_packet_summary.pregnancy_week}
                            </span>
                          )}
                          {(ref.metadata as any).care_packet_summary.allergies?.length > 0 && (
                            <span className="bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded-md">
                              Allergies: {(ref.metadata as any).care_packet_summary.allergies.join(', ')}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <Badge variant="success" size="sm">
                      ARRIVAL VERIFIED
                    </Badge>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<Stethoscope className="w-3.5 h-3.5" />}
                    onClick={() => setCareReferral(ref)}
                    className="w-full text-xs font-bold bg-indigo-700 hover:bg-indigo-800"
                  >
                    Update Care Status (Stage 5)
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Arrival Verification Modal */}
      {arrivalReferral && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-blue-200 space-y-5 relative">
            <button
              onClick={() => setArrivalReferral(null)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-text">
                  Record In-Person Arrival
                </h3>
                <p className="text-xs text-brand-muted">
                  Referral #{arrivalReferral.id.slice(0, 8)} &bull; Stage 4
                </p>
              </div>
            </div>

            <form onSubmit={handleArrivalSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Verifier Role</label>
                <select
                  value={verifierRole}
                  onChange={(e) => setVerifierRole(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  <option value="triage_nurse">Triage Nurse</option>
                  <option value="asha_escort">Escort ASHA Health Worker</option>
                  <option value="ambulance_paramedic">Ambulance Paramedic</option>
                  <option value="security_gate">Hospital Gate Security Officer</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Verifier Name & Title</label>
                <input
                  type="text"
                  value={verifierName}
                  onChange={(e) => setVerifierName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Gate Reception Notes</label>
                <textarea
                  value={arrivalNotes}
                  onChange={(e) => setArrivalNotes(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setArrivalReferral(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={modalLoading}
                  className="font-bold"
                >
                  {modalLoading ? 'Verifying...' : 'Verify Gate Arrival'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Care Status Update Modal */}
      {careReferral && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-indigo-200 space-y-5 relative">
            <button
              onClick={() => setCareReferral(null)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-text">
                  Update Care Status
                </h3>
                <p className="text-xs text-brand-muted">
                  Referral #{careReferral.id.slice(0, 8)} &bull; Stage 5
                </p>
              </div>
            </div>

            <form onSubmit={handleCareStatusSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Clinical Condition & Admission</label>
                <select
                  value={clinicalCondition}
                  onChange={(e) => setClinicalCondition(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  <option value="under_observation">Under Observation (Triage HDU)</option>
                  <option value="admitted_to_labor_ward">Admitted to Active Labor Ward</option>
                  <option value="emergency_c_section">Prepared for Emergency C-Section</option>
                  <option value="transferred_to_icu">Transferred to Maternal ICU</option>
                  <option value="stabilized">Stabilized & Prepared for Discharge</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Clinical Treatment Summary</label>
                <textarea
                  value={clinicalSummary}
                  onChange={(e) => setClinicalSummary(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setCareReferral(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={modalLoading}
                  className="font-bold bg-indigo-700 hover:bg-indigo-800"
                >
                  {modalLoading ? 'Updating...' : 'Publish Care Update'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
