import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  ReferralRecord,
  AuthorizedFacility,
  ReferralEscalationRecord
} from '../../types';
import {
  getAuthorizedFacilities,
  getFacilityReferrals
} from '../../services/referralService';
import {
  getFacilityEscalations
} from '../../services/slaEscalationService';
import {
  Building2,
  AlertOctagon,
  Layers,
  UserCheck,
  ClipboardList,
  AlertTriangle,
  Clock,
  ArrowRight,
} from 'lucide-react';

export function HospitalDashboard() {
  const { profile } = useAuth();

  const [facilities, setFacilities] = useState<AuthorizedFacility[]>([]);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>('fac-dist-hosp-01');
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [escalations, setEscalations] = useState<ReferralEscalationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [facs, refs, escs] = await Promise.all([
        getAuthorizedFacilities(),
        getFacilityReferrals(selectedFacilityId),
        getFacilityEscalations(selectedFacilityId),
      ]);
      setFacilities(facs);
      setReferrals(refs);
      setEscalations(escs);
    } catch (err) {
      console.error('Error loading hospital dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedFacilityId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <LoadingSpinner size="lg" />
        <p className="text-xs text-brand-muted">Loading hospital coordination desk...</p>
      </div>
    );
  }

  const selectedFacility = facilities.find((f) => f.id === selectedFacilityId) || facilities[0];

  const pendingAck = referrals.filter((r) => r.current_stage === 'help_requested');
  const inTransit = referrals.filter((r) => r.current_stage === 'hospital_acknowledged' || r.current_stage === 'patient_contacted');
  const admitted = referrals.filter((r) => r.current_stage === 'arrival_recorded' || r.current_stage === 'care_status_updated');
  const pendingFollowUp = referrals.filter((r) => r.current_stage === 'care_status_updated');
  const activeBreaches = escalations.filter((e) => !e.resolved_at);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-800 via-indigo-900 to-brand-deep text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Building2 className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-200">
              Tertiary Care Triage Hub
            </span>
            <Badge variant="success" size="sm" className="bg-white/20 text-white border-white/30">
              FRU / Tertiary Desk
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {profile?.full_name || 'Hospital Coordinator Desk'}
          </h1>
          <p className="text-xs sm:text-sm text-purple-100 max-w-xl leading-relaxed">
            Coordinating {selectedFacility?.name || 'District Hospital'}. Manage incoming triage requests, bed allocations, gate reception, and accountable post-discharge follow-ups.
          </p>
        </div>

        {/* Facility Picker */}
        <div className="p-3 bg-white/15 backdrop-blur-xs rounded-2xl border border-white/20 shrink-0 space-y-1">
          <span className="text-[10px] text-purple-200 uppercase font-bold block">Active Facility</span>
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

      {/* Triage KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white border-brand-lavender-light p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-brand-muted">
            <span className="text-xs font-bold uppercase">Pending Ack</span>
            <AlertOctagon className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-black text-rose-600">{pendingAck.length}</p>
          <span className="text-[11px] text-rose-700 font-medium">Stage 1 requests</span>
        </Card>

        <Card className="bg-white border-brand-lavender-light p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-brand-muted">
            <span className="text-xs font-bold uppercase">In Transit</span>
            <Clock className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-purple-700">{inTransit.length}</p>
          <span className="text-[11px] text-brand-muted">ETA tracking active</span>
        </Card>

        <Card className="bg-white border-brand-lavender-light p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-brand-muted">
            <span className="text-xs font-bold uppercase">Admitted / Care</span>
            <UserCheck className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-blue-700">{admitted.length}</p>
          <span className="text-[11px] text-brand-muted">Stage 4 & 5 in-hospital</span>
        </Card>

        <Card className="bg-white border-brand-lavender-light p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-brand-muted">
            <span className="text-xs font-bold uppercase">SLA Breaches</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-amber-600">{activeBreaches.length}</p>
          <span className="text-[11px] text-amber-700 font-medium">Supervisor escalation</span>
        </Card>
      </div>

      {/* Urgent Action Stream: Pending Acknowledgment */}
      {pendingAck.length > 0 && (
        <div className="p-6 rounded-3xl bg-red-50 border-2 border-red-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-red-900 font-bold text-sm">
              <AlertOctagon className="w-5 h-5 text-red-600" />
              <span>Immediate Attention: {pendingAck.length} Incoming Referral(s) Awaiting Bay Allocation</span>
            </div>
            <Link
              to="/hospital/incoming"
              className="text-xs font-bold text-red-700 hover:text-red-900 inline-flex items-center gap-1"
            >
              <span>View Incoming Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {pendingAck.slice(0, 2).map((r) => (
              <div
                key={r.id}
                className="p-3.5 rounded-2xl bg-white border border-red-200 shadow-2xs flex items-center justify-between"
              >
                <div>
                  <h4 className="font-bold text-xs text-red-950">#{r.id.slice(0, 10)}</h4>
                  <p className="text-[11px] text-red-800">{r.urgency_reason}</p>
                </div>
                <Link to="/hospital/incoming">
                  <Button variant="emergency" size="sm" className="font-bold text-xs py-1 px-3">
                    Acknowledge
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Five Dedicated Work Desks */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base sm:text-lg font-bold text-brand-text">
            Hospital Coordination Work Desks
          </h2>
          <span className="text-xs text-brand-muted">
            Dedicated workflows for tertiary referral management
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Desk 1: Incoming Referrals */}
          <Link
            to="/hospital/incoming"
            className="group p-6 bg-white rounded-3xl border border-brand-lavender-light hover:border-red-400 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <AlertOctagon className="w-6 h-6" />
              </div>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-brand-text group-hover:text-red-700 transition-colors">
                  Incoming Referrals
                </h3>
                {pendingAck.length > 0 && (
                  <span className="text-xs font-bold text-white bg-red-600 px-2 py-0.5 rounded-full animate-pulse">
                    {pendingAck.length} New
                  </span>
                )}
              </div>
              <p className="text-xs text-brand-muted leading-relaxed">
                Emergency requests awaiting hospital confirmation. Acknowledge and allocate HDU beds or labor bays.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-red-700">
              <span>Open Incoming Queue</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Desk 2: Referral Tracking */}
          <Link
            to="/hospital/tracking"
            className="group p-6 bg-white rounded-3xl border border-brand-lavender-light hover:border-purple-400 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-brand-text group-hover:text-purple-700 transition-colors">
                Referral Tracking
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed">
                Monitor patients across transit, record communication with escort teams, and view timestamped event logs.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-purple-700">
              <span>Track Active Transfers</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Desk 3: Arrival & Care Status */}
          <Link
            to="/hospital/arrival-care"
            className="group p-6 bg-white rounded-3xl border border-brand-lavender-light hover:border-blue-400 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <UserCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-brand-text group-hover:text-blue-700 transition-colors">
                Arrival & Care Status
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed">
                Verify gate entry with triage nurse credentials and document clinical conditions and ICU/ward admission.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-700">
              <span>Open Reception Desk</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Desk 4: Follow-up Assignments */}
          <Link
            to="/hospital/follow-ups"
            className="group p-6 bg-white rounded-3xl border border-brand-lavender-light hover:border-emerald-400 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <ClipboardList className="w-6 h-6" />
              </div>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-brand-text group-hover:text-emerald-700 transition-colors">
                  Follow-Up Assignments
                </h3>
                {pendingFollowUp.length > 0 && (
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                    {pendingFollowUp.length} Ready
                  </span>
                )}
              </div>
              <p className="text-xs text-brand-muted leading-relaxed">
                Assign named community health worker (ASHA / PHC MO) and post-discharge tasks to complete the referral loop.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-700">
              <span>Manage Follow-Ups</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Desk 5: Escalations & SLAs */}
          <Link
            to="/hospital/escalations"
            className="group p-6 bg-white rounded-3xl border border-brand-lavender-light hover:border-amber-400 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-brand-text group-hover:text-amber-800 transition-colors">
                Escalations & SLAs
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed">
                Configure timing thresholds, trigger automated stalled sweeps, and resolve supervisor incident escalations.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-amber-800">
              <span>Inspect SLA Clocks</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
