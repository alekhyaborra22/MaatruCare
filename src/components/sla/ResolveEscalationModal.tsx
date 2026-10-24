import { useState } from 'react';
import { Card, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Alert } from '../ui/Alert';
import { ReferralEscalationRecord } from '../../types';
import { resolveEscalation } from '../../services/slaEscalationService';
import {
  CheckCircle2,
  X,
  FileCheck2,
  Clock,
  ShieldCheck,
} from 'lucide-react';

interface ResolveEscalationModalProps {
  escalation: ReferralEscalationRecord;
  isOpen: boolean;
  resolverId: string;
  resolverName: string;
  resolverRole: string;
  onClose: () => void;
  onResolved: () => void;
}

export function ResolveEscalationModal({
  escalation,
  isOpen,
  resolverId,
  resolverName,
  resolverRole,
  onClose,
  onResolved,
}: ResolveEscalationModalProps) {
  const [resolutionNotes, setResolutionNotes] = useState<string>(
    'Patient arrived at triage gate. Admitted into High Dependency Unit Bay 2. Attending OBGYN completed initial evaluation.'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolutionNotes.trim()) {
      setError('Documented clinical resolution notes are required to resolve an escalation.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await resolveEscalation({
        escalationId: escalation.id,
        resolverId,
        resolverName,
        resolverRole,
        resolutionNotes: resolutionNotes.trim(),
      });

      if (res.success) {
        onResolved();
        onClose();
      } else {
        setError(res.error || 'Failed to resolve escalation.');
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
          <div className="p-6 bg-gradient-to-r from-emerald-600 to-emerald-800 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white">
                <CheckCircle2 className="w-5 h-5" />
              </span>
              <div>
                <CardTitle className="text-lg font-bold text-white">
                  Acknowledge & Resolve Escalation
                </CardTitle>
                <p className="text-xs text-emerald-100">
                  Escalation #{escalation.id.slice(0, 10)} &bull; Stage: {escalation.stage.replace('_', ' ').toUpperCase()}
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
              <Alert variant="emergency" title="Resolution Error">
                {error}
              </Alert>
            )}

            {/* Escalation Summary Card */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-800 font-bold">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-brand-primary" />
                  Elapsed: {escalation.elapsed_minutes}m (Target: {escalation.breached_sla_minutes}m)
                </span>
                <Badge variant="emergency" size="sm">
                  {escalation.triage_priority.toUpperCase()}
                </Badge>
              </div>
              <p className="text-slate-700">
                <strong>Reason:</strong> {escalation.reason}
              </p>
              <p className="text-slate-500 text-[11px]">
                Escalated to: {escalation.escalated_to_name} ({escalation.escalated_to_role}) &bull; {new Date(escalation.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            {/* Resolution Notes Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-deep flex items-center gap-1.5">
                <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                Documented Clinical Resolution Action:
              </label>
              <textarea
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                rows={3}
                required
                className="w-full text-xs rounded-xl border border-brand-lavender-light p-3 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 text-brand-text"
                placeholder="Explain clinical intervention, triage bay readiness, or patient arrival resolution..."
              />
            </div>

            {/* Governance Sign-Off Notice */}
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 flex items-start gap-2.5 text-xs text-purple-950">
              <ShieldCheck className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
              <span>
                <strong>Clinical Governance Audit:</strong> Resolving this escalation seals the breach record in the audit trail with your name ({resolverName}) and role ({resolverRole}).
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
                variant="primary"
                size="sm"
                isLoading={loading}
                leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                className="bg-emerald-700 hover:bg-emerald-800 font-bold shadow-md shadow-emerald-950/20"
              >
                Mark Escalation Resolved
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
