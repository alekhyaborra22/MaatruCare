import { useState, useEffect } from 'react';
import { Card, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Alert } from '../ui/Alert';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import {
  AuthorizedFacility,
  TriagePriority,
  ReferralRecord,
} from '../../types';
import {
  getAuthorizedFacilities,
  requestReferral,
} from '../../services/referralService';
import {
  AlertOctagon,
  Building2,
  X,
  Send,
  Info,
} from 'lucide-react';

interface RequestReferralModalProps {
  patientId: string;
  patientName: string;
  isOpen: boolean;
  onClose: () => void;
  onReferralCreated: (referral: ReferralRecord) => void;
}

export function RequestReferralModal({
  patientId,
  patientName,
  isOpen,
  onClose,
  onReferralCreated,
}: RequestReferralModalProps) {
  const [facilities, setFacilities] = useState<AuthorizedFacility[]>([]);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>('');
  const [triagePriority, setTriagePriority] = useState<TriagePriority>('urgent');
  const [urgencyReason, setUrgencyReason] = useState<string>(
    'Severe headache, persistent elevated BP (150/95), and blurred vision'
  );
  const [initiatorName, setInitiatorName] = useState<string>(patientName);
  const [initiatorRole, setInitiatorRole] = useState<string>('expectant_mother');
  const [notes, setNotes] = useState<string>('Transport arranged via Janani Express 102. Heading towards emergency entrance.');
  const [loading, setLoading] = useState(false);
  const [fetchingFacilities, setFetchingFacilities] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadFacilities();
    }
  }, [isOpen]);

  const loadFacilities = async () => {
    setFetchingFacilities(true);
    try {
      const list = await getAuthorizedFacilities();
      setFacilities(list);
      if (list.length > 0) {
        setSelectedFacilityId(list[0].id);
      }
    } finally {
      setFetchingFacilities(false);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFacilityId) {
      setError('Please select an authorized receiving facility.');
      return;
    }
    if (!urgencyReason.trim()) {
      setError('Please provide the clinical reason for this urgent referral.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await requestReferral({
        patientId,
        patientName,
        facilityId: selectedFacilityId,
        triagePriority,
        urgencyReason: urgencyReason.trim(),
        actorId: patientId,
        actorName: initiatorName.trim() || patientName,
        actorRole: initiatorRole,
        notes: notes.trim(),
      });

      if (res.referral) {
        onReferralCreated(res.referral);
        onClose();
      } else {
        setError(res.error || 'Failed to create referral.');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-xl my-8">
        <Card className="border-brand-lavender-light shadow-2xl bg-white overflow-hidden">
          {/* Header */}
          <div className="p-6 bg-gradient-to-r from-brand-primary to-brand-deep text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white">
                <AlertOctagon className="w-5 h-5 text-red-300" />
              </span>
              <div>
                <CardTitle className="text-lg font-bold text-white">
                  Initiate Closed-Loop Emergency Referral
                </CardTitle>
                <p className="text-xs text-brand-lavender-light">
                  Stage 1: Help Requested &bull; Instant Hospital Triage Notification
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
              <Alert variant="emergency" title="Referral Request Error">
                {error}
              </Alert>
            )}

            {/* Receiving Facility Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-deep flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-brand-primary" />
                Select Receiving Authorized Facility:
              </label>

              {fetchingFacilities ? (
                <div className="py-2">
                  <LoadingSpinner size="sm" label="Loading facilities..." />
                </div>
              ) : (
                <div className="space-y-2">
                  {facilities.map((fac) => (
                    <label
                      key={fac.id}
                      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        selectedFacilityId === fac.id
                          ? 'border-brand-primary bg-brand-lavender/50 ring-1 ring-brand-primary/30'
                          : 'border-brand-lavender-light hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="facility"
                        value={fac.id}
                        checked={selectedFacilityId === fac.id}
                        onChange={() => setSelectedFacilityId(fac.id)}
                        className="mt-1 text-brand-primary focus:ring-brand-primary"
                      />
                      <div className="flex-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-brand-text">{fac.name}</span>
                          {fac.is_simulated && (
                            <Badge variant="demo" size="sm">
                              SIMULATED
                            </Badge>
                          )}
                        </div>
                        <p className="text-brand-muted mt-0.5">
                          {fac.district}, {fac.state} &bull; Emergency Desk: {fac.emergency_phone}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Triage Priority */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-deep">
                Triage Priority:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['critical', 'urgent', 'routine'] as TriagePriority[]).map((pri) => (
                  <button
                    key={pri}
                    type="button"
                    onClick={() => setTriagePriority(pri)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold uppercase transition-all border ${
                      triagePriority === pri
                        ? pri === 'critical'
                          ? 'bg-red-600 text-white border-red-700 shadow-xs'
                          : pri === 'urgent'
                          ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                          : 'bg-brand-primary text-white border-brand-deep shadow-xs'
                        : 'bg-white text-brand-muted border-brand-lavender-light hover:bg-slate-50'
                    }`}
                  >
                    {pri}
                  </button>
                ))}
              </div>
            </div>

            {/* Urgency Reason */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-deep">
                Clinical Urgency Reason:
              </label>
              <textarea
                value={urgencyReason}
                onChange={(e) => setUrgencyReason(e.target.value)}
                rows={2}
                required
                className="w-full text-xs rounded-xl border border-brand-lavender-light p-3 focus:outline-hidden focus:ring-2 focus:ring-brand-primary/20 text-brand-text"
                placeholder="Describe current symptoms, vitals or reason for urgent transfer..."
              />
            </div>

            {/* Initiator details */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-brand-muted">
                  Initiated By (Name):
                </label>
                <input
                  type="text"
                  value={initiatorName}
                  onChange={(e) => setInitiatorName(e.target.value)}
                  className="w-full text-xs rounded-lg border border-brand-lavender-light p-2 focus:outline-hidden text-brand-text"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-brand-muted">
                  Role:
                </label>
                <select
                  value={initiatorRole}
                  onChange={(e) => setInitiatorRole(e.target.value)}
                  className="w-full text-xs rounded-lg border border-brand-lavender-light p-2 focus:outline-hidden text-brand-text"
                >
                  <option value="expectant_mother">Expectant Mother</option>
                  <option value="asha_worker">ASHA / ANM Worker</option>
                  <option value="family_member">Family Member</option>
                  <option value="ambulance_staff">Ambulance Staff</option>
                </select>
              </div>
            </div>

            {/* Transit / Handover Notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-brand-deep">
                Transit & Coordination Notes:
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full text-xs rounded-xl border border-brand-lavender-light p-2.5 focus:outline-hidden text-brand-text"
                placeholder="e.g. ETA, transport type, accompanying relative..."
              />
            </div>

            {/* Transparent Protocol Notice */}
            <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-100 flex items-start gap-2.5 text-xs text-purple-950">
              <Info className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
              <span>
                <strong>Closed-Loop Guarantee:</strong> Initiating this referral registers Stage 1 in the hospital queue. The receiving facility must acknowledge receipt, log arrival, and assign follow-up ownership before completion.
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
                Trigger Emergency Referral
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
