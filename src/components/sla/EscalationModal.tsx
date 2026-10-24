import { useState } from 'react';
import { Card, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Alert } from '../ui/Alert';
import { ReferralRecord, SlaCalculationResult } from '../../types';
import { triggerEscalation } from '../../services/slaEscalationService';
import {
  AlertTriangle,
  X,
  Send,
  UserCheck,
  Clock,
  Info,
} from 'lucide-react';

interface EscalationModalProps {
  referral: ReferralRecord;
  sla: SlaCalculationResult;
  isOpen: boolean;
  actorId: string;
  actorName: string;
  actorRole: string;
  onClose: () => void;
  onEscalated: () => void;
}

export function EscalationModal({
  referral,
  sla,
  isOpen,
  actorId,
  actorName,
  actorRole,
  onClose,
  onEscalated,
}: EscalationModalProps) {
  const [reason, setReason] = useState<string>(
    `Referral stage '${referral.current_stage.replace('_', ' ')}' has exceeded the ${sla.targetSlaMinutes}m target SLA. Current elapsed duration is ${sla.elapsedMinutes}m with no clinical update recorded.`
  );
  const [supervisorRole, setSupervisorRole] = useState<string>('District Maternal Health Supervisor');
  const [supervisorName, setSupervisorName] = useState<string>('Dr. Sunita Rao (District CMO)');
  const [supervisorPhone, setSupervisorPhone] = useState<string>('+91 22 2600 0199');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Please provide a reason for this clinical escalation.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await triggerEscalation({
        referralId: referral.id,
        facilityId: referral.facility_id,
        stage: referral.current_stage,
        triagePriority: referral.triage_priority,
        elapsedMinutes: sla.elapsedMinutes,
        breachedSlaMinutes: sla.targetSlaMinutes,
        reason: reason.trim(),
        actorId,
        actorName,
        actorRole,
        escalatedToRole: supervisorRole,
        escalatedToName: supervisorName,
        escalatedToPhone: supervisorPhone,
      });

      if (res.success) {
        onEscalated();
        onClose();
      } else {
        setError(res.error || 'Failed to trigger escalation.');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-lg my-8">
        <Card className="border-brand-lavender-light shadow-2xl bg-white overflow-hidden">
          {/* Header */}
          <div className="p-6 bg-gradient-to-r from-red-600 to-red-800 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white">
                <AlertTriangle className="w-5 h-5 text-amber-300" />
              </span>
              <div>
                <CardTitle className="text-lg font-bold text-white">
                  Escalate Stalled Referral
                </CardTitle>
                <p className="text-xs text-red-100">
                  Referral #{referral.id.slice(0, 10)} &bull; SLA Breached by +{(sla.elapsedMinutes - sla.targetSlaMinutes).toFixed(1)}m
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {error && (
              <Alert variant="emergency" title="Escalation Error">
                {error}
              </Alert>
            )}

            {/* SLA Context Banner */}
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-2 text-xs">
              <div className="flex items-center justify-between text-red-950 font-bold">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-red-600" />
                  Stage: {referral.current_stage.replace('_', ' ').toUpperCase()}
                </span>
                <Badge variant="emergency" size="sm">
                  {sla.elapsedMinutes}m / {sla.targetSlaMinutes}m SLA
                </Badge>
              </div>
              <p className="text-red-900 leading-relaxed">
                <strong>Responsible Clinical Role:</strong> {sla.responsibleRole}
              </p>
            </div>

            {/* Target Supervisor */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-deep flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-brand-primary" />
                Escalate To Authorized Supervisor:
              </label>
              <div className="grid grid-cols-1 gap-2">
                <input
                  type="text"
                  value={supervisorName}
                  onChange={(e) => setSupervisorName(e.target.value)}
                  className="w-full text-xs rounded-xl border border-brand-lavender-light p-2.5 text-brand-text focus:outline-hidden"
                  placeholder="Supervisor Name"
                  required
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={supervisorRole}
                    onChange={(e) => setSupervisorRole(e.target.value)}
                    className="w-full text-xs rounded-xl border border-brand-lavender-light p-2 text-brand-text focus:outline-hidden"
                    placeholder="Role"
                    required
                  />
                  <input
                    type="text"
                    value={supervisorPhone}
                    onChange={(e) => setSupervisorPhone(e.target.value)}
                    className="w-full text-xs rounded-xl border border-brand-lavender-light p-2 text-brand-text focus:outline-hidden"
                    placeholder="Contact Number"
                  />
                </div>
              </div>
            </div>

            {/* Clinical Escalation Reason */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-deep">
                Documented Clinical Reason for Escalation:
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                required
                className="w-full text-xs rounded-xl border border-brand-lavender-light p-3 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 text-brand-text"
                placeholder="Explain clinical symptoms, elapsed wait, and operational bottleneck..."
              />
            </div>

            {/* Honest Delivery Disclaimer */}
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-950">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong>Honest Delivery Policy:</strong> Escalation will be persisted to database audit logs and surfaced on the supervisor live console. Since no external telecom/SMS gateway is configured, status is recorded as <code>logged_without_external_gateway</code>.
              </span>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-brand-lavender/60">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="emergency"
                size="sm"
                isLoading={loading}
                leftIcon={<Send className="w-3.5 h-3.5" />}
                className="font-bold shadow-md shadow-red-950/20"
              >
                Confirm Escalation
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
