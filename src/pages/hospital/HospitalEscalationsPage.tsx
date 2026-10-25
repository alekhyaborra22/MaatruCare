import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  AuthorizedFacility,
  ReferralEscalationRecord,
} from '../../types';
import {
  getAuthorizedFacilities,
  getFacilityReferrals,
} from '../../services/referralService';
import {
  getFacilityEscalations,
  runEscalationSweep,
} from '../../services/slaEscalationService';
import { ResolveEscalationModal } from '../../components/sla/ResolveEscalationModal';
import { SlaConfigModal } from '../../components/sla/SlaConfigModal';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  AlertTriangle,
  Sliders,
  RefreshCw,
  CheckCircle2,
  AlertOctagon,
} from 'lucide-react';

export function HospitalEscalationsPage() {
  const { profile } = useAuth();
  const [facilities, setFacilities] = useState<AuthorizedFacility[]>([]);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>('fac-dist-hosp-01');
  const [escalations, setEscalations] = useState<ReferralEscalationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSweeping, setIsSweeping] = useState(false);

  // Modals
  const [resolvingEscalation, setResolvingEscalation] = useState<ReferralEscalationRecord | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'info'; message: string } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [facs, escs] = await Promise.all([
        getAuthorizedFacilities(),
        getFacilityEscalations(selectedFacilityId),
      ]);
      setFacilities(facs);
      setEscalations(escs);
    } catch (err) {
      console.error('Error loading escalations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedFacilityId]);

  const handleRunSweep = async () => {
    setIsSweeping(true);
    try {
      const openRefs = await getFacilityReferrals(selectedFacilityId);
      const sweepReport = await runEscalationSweep(
        selectedFacilityId,
        openRefs,
        {},
        {
          id: profile?.id || 'coord-dr-priya',
          name: profile?.full_name || 'Dr. Priya Nair',
          role: 'hospital_coordinator',
        }
      );
      setFeedback({
        type: 'info',
        message: `SLA Sweep completed. Scanned: ${sweepReport.scannedCount}, Breached: ${sweepReport.breachedCount}, New Escalations: ${sweepReport.newlyEscalatedCount}.`,
      });
      await loadData();
    } catch (err) {
      console.error('Sweep failed:', err);
    } finally {
      setIsSweeping(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-rose-700 to-red-800 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <AlertTriangle className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
              SLA Governance & Safety Clocks
            </span>
            <Badge variant="warning" size="sm" className="bg-white/20 text-white border-white/30">
              Active Monitoring
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Escalations & SLA Clocks Desk
          </h1>
          <p className="text-xs sm:text-sm text-amber-100 max-w-xl leading-relaxed">
            Detect stalled referrals before clinical delays turn fatal. Configurable SLA durations trigger supervisor alerts for unacknowledged or delayed transfers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="p-2 bg-white/15 backdrop-blur-xs rounded-2xl border border-white/20 shrink-0 space-y-0.5">
            <span className="text-[10px] text-amber-200 uppercase font-bold block">Facility</span>
            <select
              value={selectedFacilityId}
              onChange={(e) => setSelectedFacilityId(e.target.value)}
              className="bg-white text-slate-800 text-xs font-bold rounded-xl px-2.5 py-1.5 border-none shadow-xs"
            >
              {facilities.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Sliders className="w-4 h-4" />}
            onClick={() => setIsConfigModalOpen(true)}
            className="border-white/30 text-white hover:bg-white/10"
          >
            Configure SLAs
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RefreshCw className={`w-4 h-4 ${isSweeping ? 'animate-spin' : ''}`} />}
            onClick={handleRunSweep}
            disabled={isSweeping}
            className="font-bold text-rose-950 bg-white hover:bg-slate-100 shadow-md"
          >
            {isSweeping ? 'Scanning...' : 'Run SLA Sweep'}
          </Button>
        </div>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl text-xs sm:text-sm flex items-center gap-2.5 font-medium bg-amber-50 text-amber-900 border border-amber-200">
          <CheckCircle2 className="w-5 h-5 text-amber-600 shrink-0" />
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Escalated Incidents List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-brand-text flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-rose-600" />
            <span>Facility SLA Escalation Incidents ({escalations.length})</span>
          </h2>
          <span className="text-xs text-brand-muted">Supervisor Attribution & Auditing</span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[30vh]">
            <LoadingSpinner size="lg" />
          </div>
        ) : escalations.length === 0 ? (
          <div className="p-10 text-center bg-white rounded-3xl border border-dashed border-slate-200 space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h4 className="text-sm font-bold text-brand-text">Zero Unresolved SLA Breaches</h4>
            <p className="text-xs text-brand-muted max-w-sm mx-auto">
              All active maternal transfers are currently progressing within approved timing windows.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {escalations.map((esc) => {
              const isResolved = Boolean(esc.resolved_at);
              return (
                <Card
                  key={esc.id}
                  className={`p-6 rounded-3xl border transition-all ${
                    isResolved
                      ? 'bg-slate-50 border-slate-200 opacity-80'
                      : 'bg-white border-2 border-red-200 shadow-xs'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                          #{esc.id.slice(0, 10)}
                        </span>
                        <Badge
                          variant={isResolved ? 'success' : 'emergency'}
                          size="sm"
                        >
                          {isResolved ? 'RESOLVED' : 'BREACH ESCALATED'}
                        </Badge>
                        <span className="text-xs text-brand-muted">
                          Breach Stage: <strong>{esc.stage.replace(/_/g, ' ').toUpperCase()}</strong>
                        </span>
                      </div>

                      <p className="text-sm font-bold text-brand-text">
                        Escalated to: {esc.escalated_to_role.replace(/_/g, ' ').toUpperCase()} &bull; Delay: {esc.elapsed_minutes} mins (Limit: {esc.breached_sla_minutes}m)
                      </p>
                      <p className="text-xs text-brand-muted">
                        Reason: {esc.reason}
                      </p>

                      {isResolved ? (
                        <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-xs text-emerald-800 space-y-0.5">
                          <div><strong>Resolution Notes:</strong> {esc.resolution_notes}</div>
                          <div className="text-[10px] text-emerald-600">Resolved by {esc.resolved_by_name}</div>
                        </div>
                      ) : null}
                    </div>

                    {!isResolved && (
                      <div className="shrink-0 flex items-center">
                        <Button
                          variant="emergency"
                          size="sm"
                          onClick={() => setResolvingEscalation(esc)}
                          className="font-bold text-xs"
                        >
                          Document Resolution
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Resolution Modal */}
      {resolvingEscalation && (
        <ResolveEscalationModal
          escalation={resolvingEscalation}
          isOpen={Boolean(resolvingEscalation)}
          resolverId={profile?.id || 'coord-dr-priya'}
          resolverName={profile?.full_name || 'Dr. Priya Nair'}
          resolverRole="hospital_coordinator"
          onClose={() => setResolvingEscalation(null)}
          onResolved={() => {
            setResolvingEscalation(null);
            loadData();
          }}
        />
      )}

      {/* SLA Configuration Modal */}
      <SlaConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        onConfigUpdated={loadData}
      />
    </div>
  );
}
