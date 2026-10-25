import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  ReferralRecord,
  AuthorizedFacility
} from '../../types';
import {
  getAuthorizedFacilities,
  getFacilityReferrals,
  acknowledgeReferral
} from '../../services/referralService';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  AlertOctagon,
  Clock,
  CheckCircle2,
  RefreshCw,
  X,
  AlertTriangle,
  MapPin,
  ExternalLink,
  FileText,
  Radio,
} from 'lucide-react';

export function HospitalIncomingPage() {
  const { profile } = useAuth();

  const [facilities, setFacilities] = useState<AuthorizedFacility[]>([]);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>('fac-dist-hosp-01');
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Acknowledgment Modal
  const [activeReferral, setActiveReferral] = useState<ReferralRecord | null>(null);
  const [bayAssignment, setBayAssignment] = useState('Maternity HDU Bay 2');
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
      console.error('Error loading incoming referrals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedFacilityId]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const refs = await getFacilityReferrals(selectedFacilityId);
      setReferrals(refs);
    } finally {
      setRefreshing(false);
    }
  };

  const handleAcknowledgeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReferral) return;
    setModalLoading(true);
    try {
      const res = await acknowledgeReferral({
        referralId: activeReferral.id,
        coordinatorId: profile?.id || 'coord-dr-priya',
        coordinatorName: profile?.full_name || 'Dr. Priya Nair (Coordinator)',
        facilityId: selectedFacilityId,
        bayAssignment,
        notes: `Bay allocated: ${bayAssignment}`,
      });

      if (res.success) {
        setFeedback({
          type: 'success',
          message: `Referral #${activeReferral.id.slice(0, 8)} acknowledged. Triage bay allocated: ${bayAssignment}.`,
        });
        setActiveReferral(null);
        await handleRefresh();
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to acknowledge referral.',
      });
    } finally {
      setModalLoading(false);
    }
  };

  const incomingReferrals = referrals.filter((r) => r.current_stage === 'help_requested');

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-600 via-rose-700 to-purple-800 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <AlertOctagon className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-rose-200">
              Emergency Triage Desk
            </span>
            <Badge variant="emergency" size="sm" className="bg-white/20 text-white border-white/30">
              Immediate Response SLA
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Incoming Referral Queue
          </h1>
          <p className="text-xs sm:text-sm text-rose-100 max-w-xl leading-relaxed">
            Mothers requiring urgent tertiary transfer. Acknowledge immediately to confirm triage readiness and reserve labor HDU bays before arrival.
          </p>
        </div>

        {/* Facility Selector */}
        <div className="p-3 bg-white/15 backdrop-blur-xs rounded-2xl border border-white/20 shrink-0 space-y-1">
          <span className="text-[10px] text-rose-100 uppercase font-bold block">Authorized Facility</span>
          <select
            value={selectedFacilityId}
            onChange={(e) => setSelectedFacilityId(e.target.value)}
            className="bg-white text-slate-800 text-xs font-bold rounded-xl px-3 py-2 border-none shadow-xs focus:ring-2 focus:ring-white"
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

      {/* Queue Header & Refresh */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-brand-text">
            Pending Acknowledgment ({incomingReferrals.length})
          </h2>
          <p className="text-xs text-brand-muted">
            Stage 1 requests awaiting hospital confirmation and triage bay allocation
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />}
        >
          Refresh Queue
        </Button>
      </div>

      {/* Incoming Referrals List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] space-y-3">
          <LoadingSpinner size="lg" />
          <p className="text-xs text-brand-muted">Checking incoming requests...</p>
        </div>
      ) : incomingReferrals.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-brand-lavender-light space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
          <h3 className="text-base font-bold text-brand-text">All Incoming Requests Acknowledged</h3>
          <p className="text-xs text-brand-muted max-w-sm mx-auto">
            Zero pending referrals in the entry queue. Check Referral Tracking to monitor patients in transit.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {incomingReferrals.map((ref) => {
            const meta = (ref.metadata || {}) as any;
            const isOneTap = meta.source === 'one_tap_sos';
            const patientName = meta.patient_name || null;
            const loc = meta.patient_location;
            const mapLink = meta.map_link || loc?.mapLink;
            const care = meta.care_packet_summary;
            const packetId = meta.handover_packet_id;

            return (
              <Card
                key={ref.id}
                className={`bg-white border-2 p-6 rounded-3xl shadow-md space-y-4 transition-all ${
                  isOneTap ? 'border-red-400 ring-2 ring-red-200/50 hover:border-red-500' : 'border-red-200 hover:border-red-400'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                  <div className="space-y-3 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-black text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                        #{ref.id.slice(0, 10)}
                      </span>
                      {isOneTap ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-600 text-white shadow-xs">
                          <Radio className="w-3 h-3 animate-ping" />
                          One-Tap SOS
                        </span>
                      ) : (
                        <Badge variant="emergency" size="sm">
                          HELP REQUESTED
                        </Badge>
                      )}
                      <span className="text-xs text-brand-muted flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5 text-rose-600" />
                        {new Date(ref.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-black text-brand-text">
                        {patientName ? `${patientName} (${ref.urgency_reason})` : `Urgency: ${ref.urgency_reason}`}
                      </h3>
                      <p className="text-xs text-brand-muted mt-0.5">
                        Patient ID: <span className="font-mono">{ref.patient_id}</span> &bull; Referring Actor: <strong>{ref.created_by}</strong>
                      </p>
                    </div>

                    {/* Live Location / GPS Banner */}
                    {loc && (
                      <div className="p-3 bg-red-50/70 rounded-2xl border border-red-200 text-xs space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-red-950 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-red-600 shrink-0" />
                            <span>Patient Location ({loc.status === 'captured' ? 'Live GPS Lock' : 'Sector Fallback'})</span>
                          </span>
                          {mapLink && (
                            <a
                              href={mapLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-extrabold text-red-700 hover:text-red-900 bg-white px-2.5 py-1 rounded-xl border border-red-200 shadow-2xs hover:shadow-xs transition-all"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Open in Google Maps</span>
                            </a>
                          )}
                        </div>
                        <p className="text-slate-800 font-medium">{loc.fallbackText}</p>
                        {loc.latitude && loc.longitude && (
                          <span className="font-mono text-[10px] text-slate-500 block">
                            Coordinates: {loc.latitude.toFixed(5)}, {loc.longitude.toFixed(5)} &bull; Accuracy: &plusmn;{Math.round(loc.accuracyMeters || 10)}m
                          </span>
                        )}
                      </div>
                    )}

                    {/* Medical Care Packet Handover Summary */}
                    {care && (
                      <div className="p-3.5 bg-purple-50/70 rounded-2xl border border-purple-200 text-xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-purple-950 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                            <span>Transmitted Care Packet</span>
                          </span>
                          {packetId && (
                            <span className="font-mono text-[10px] text-purple-700 bg-purple-100/60 px-2 py-0.5 rounded-md">
                              #{packetId.slice(0, 10)}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <span className="bg-white px-2.5 py-1 rounded-xl border border-purple-200 font-black text-rose-700">
                            Blood: {care.blood_group || 'O+'}
                          </span>
                          {care.pregnancy_week && (
                            <span className="bg-white px-2.5 py-1 rounded-xl border border-purple-200 font-semibold text-slate-800">
                              Gestational: Wk {care.pregnancy_week}
                            </span>
                          )}
                          <span className="bg-white px-2.5 py-1 rounded-xl border border-purple-200 font-semibold text-slate-800">
                            Allergies: {Array.isArray(care.allergies) && care.allergies.length > 0 ? care.allergies.join(', ') : 'None'}
                          </span>
                          {Array.isArray(care.conditions) && care.conditions.length > 0 && (
                            <span className="bg-white px-2.5 py-1 rounded-xl border border-purple-200 font-semibold text-amber-800">
                              Conditions: {care.conditions.join(', ')}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="shrink-0 flex items-center lg:self-center">
                    <Button
                      variant="emergency"
                      size="md"
                      leftIcon={<CheckCircle2 className="w-4 h-4" />}
                      onClick={() => {
                        setActiveReferral(ref);
                        setBayAssignment('Maternity HDU Bay 2');
                      }}
                      className="font-bold shadow-md shadow-red-950/20 whitespace-nowrap"
                    >
                      Acknowledge & Assign Bay
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Acknowledge Modal */}
      {activeReferral && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-brand-lavender-light space-y-5 relative">
            <button
              onClick={() => setActiveReferral(null)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center">
                <AlertOctagon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-text">
                  Acknowledge Referral #{activeReferral.id.slice(0, 8)}
                </h3>
                <p className="text-xs text-brand-muted">
                  Advance to Stage 2: Hospital Acknowledged
                </p>
              </div>
            </div>

            <form onSubmit={handleAcknowledgeSubmit} className="space-y-4 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                <span className="text-brand-muted block font-semibold">Emergency Reason:</span>
                <strong className="text-brand-text text-sm block">{activeReferral.urgency_reason}</strong>
                {((activeReferral.metadata as any)?.care_packet_summary) && (
                  <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-200">
                    <span className="font-bold text-rose-700">
                      Blood: {(activeReferral.metadata as any).care_packet_summary.blood_group || 'O+'}
                    </span>
                    {(activeReferral.metadata as any).care_packet_summary.pregnancy_week && (
                      <span className="font-semibold text-slate-700">
                        &bull; Wk {(activeReferral.metadata as any).care_packet_summary.pregnancy_week}
                      </span>
                    )}
                    {(activeReferral.metadata as any).care_packet_summary.allergies?.length > 0 && (
                      <span className="text-slate-600">
                        &bull; Allergies: {(activeReferral.metadata as any).care_packet_summary.allergies.join(', ')}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Assign Triage Reception Bay / HDU Bed
                </label>
                <input
                  type="text"
                  value={bayAssignment}
                  onChange={(e) => setBayAssignment(e.target.value)}
                  placeholder="e.g. Maternity HDU Bay 2, LR Bed 4"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-semibold focus:ring-2 focus:ring-brand-primary"
                  required
                />
                <span className="text-[11px] text-brand-muted mt-1 block">
                  Staff will be alerted to prepare reception at this location.
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveReferral(null)}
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
                  {modalLoading ? 'Confirming...' : 'Confirm Acknowledgment'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
