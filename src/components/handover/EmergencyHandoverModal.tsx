import { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Alert } from '../ui/Alert';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { DataProvenanceBadge } from '../care-packet/DataProvenanceBadge';
import {
  EmergencyHandoverPacket,
  HandoverSnapshotData,
  HandoverConsentMetadata,
  SharingChannel,
} from '../../types';
import {
  prepareHandoverDraft,
  createHandoverPacket,
  shareHandoverPacket,
} from '../../services/handoverService';
import {
  PhoneCall,
  X,
  ShieldCheck,
  Share2,
  QrCode,
  Printer,
  CheckCircle2,
  Lock,
  Heart,
  Send,
} from 'lucide-react';

interface EmergencyHandoverModalProps {
  patientId: string;
  patientName?: string;
  isOpen: boolean;
  onClose: () => void;
  onPacketCreated?: (packet: EmergencyHandoverPacket) => void;
}

export function EmergencyHandoverModal({
  patientId,
  patientName = 'Expectant Mother',
  isOpen,
  onClose,
  onPacketCreated,
}: EmergencyHandoverModalProps) {
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<HandoverSnapshotData | null>(null);
  const [activePacket, setActivePacket] = useState<EmergencyHandoverPacket | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'info' | 'emergency'; message: string } | null>(null);

  // Field-level consent toggles
  const [consent, setConsent] = useState<HandoverConsentMetadata>({
    share_allergies: true,
    share_conditions: true,
    share_medications: true,
    share_contacts: true,
    share_reports: true,
    consent_timestamp: new Date().toISOString(),
  });

  // Sharing display state
  const [showQr, setShowQr] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadDraft();
    } else {
      setActivePacket(null);
      setFeedback(null);
      setShowQr(false);
    }
  }, [isOpen, patientId]);

  const loadDraft = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const data = await prepareHandoverDraft(patientId, patientName);
      setDraft(data);
    } catch {
      setFeedback({ type: 'emergency', message: 'Failed to synthesize patient records for emergency handover.' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const handleCreatePacket = async () => {
    if (!draft) return;
    setActionLoading(true);
    setFeedback(null);

    try {
      const res = await createHandoverPacket(patientId, patientId, draft, consent);
      if (res.packet) {
        setActivePacket(res.packet);
        if (onPacketCreated) {
          onPacketCreated(res.packet);
        }
        if (res.error) {
          setFeedback({ type: 'info', message: res.error });
        } else {
          setFeedback({
            type: 'success',
            message: `Emergency Handover Packet ${res.packet.id} successfully generated and sealed with your consent.`,
          });
        }
      }
    } catch (err: unknown) {
      setFeedback({
        type: 'emergency',
        message: err instanceof Error ? err.message : 'Failed to seal emergency packet',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleShare = async (channel: SharingChannel) => {
    if (!activePacket) return;
    setActionLoading(true);

    try {
      const res = await shareHandoverPacket(activePacket.id, patientId, patientId, channel);
      setActivePacket({
        ...activePacket,
        status: res.status,
        sharing_channel: channel,
        shared_at: new Date().toISOString(),
      });
      setFeedback({
        type: res.status === 'shared' ? 'success' : 'info',
        message: res.message,
      });
    } catch (err: unknown) {
      setFeedback({
        type: 'emergency',
        message: err instanceof Error ? err.message : 'Sharing dispatch failed',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status: EmergencyHandoverPacket['status']) => {
    switch (status) {
      case 'created':
        return (
          <Badge variant="warning" className="flex items-center gap-1">
            <Lock className="w-3 h-3" />
            Created & Sealed (Awaiting Transmission)
          </Badge>
        );
      case 'shared':
        return (
          <Badge variant="success" className="flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Delivered to Admitting Hospital
          </Badge>
        );
      case 'delivery_unconfirmed':
        return (
          <Badge variant="warning" className="flex items-center gap-1 bg-amber-100 text-amber-900 border-amber-300">
            <Share2 className="w-3 h-3" />
            Simulated Dispatch (Delivery Unconfirmed)
          </Badge>
        );
      default:
        return (
          <Badge variant="neutral" className="flex items-center gap-1">
            Ready for Review
          </Badge>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-red-200 overflow-hidden my-auto">
        {/* EMERGENCY TOP BAR */}
        <div className="bg-gradient-to-r from-red-600 via-brand-emergency to-red-800 text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-white shrink-0">
              <PhoneCall className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-widest text-red-100">
                  CRITICAL CARE TRIAGE
                </span>
                <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              </div>
              <h2 className="text-xl font-extrabold tracking-tight">Emergency Handover Packet</h2>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {/* DIRECT EMERGENCY DIALER ACTION */}
            <a
              href="tel:108"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-white text-red-700 hover:bg-red-50 shadow-md transition-all active:scale-95"
            >
              <PhoneCall className="w-3.5 h-3.5 fill-red-700" />
              Call 108 Ambulance
            </a>
            <button
              onClick={onClose}
              className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* HONEST DISCLAIMER NOTICE */}
        <div className="px-5 py-2.5 bg-red-50 border-b border-red-100 text-xs text-red-900 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-red-700 shrink-0" />
            <span>
              <strong>Emergency Calling Protocol:</strong> The button opens your device&apos;s phone dialler (108 / 102). Hospital ambulance dispatch requires direct verbal telephone coordination.
            </span>
          </div>
        </div>

        {/* MODAL BODY */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {loading ? (
            <div className="py-16">
              <LoadingSpinner size="lg" label="Synthesizing consent-approved Care Packet data..." />
            </div>
          ) : draft ? (
            <>
              {feedback && (
                <Alert variant={feedback.type} className="text-xs">
                  {feedback.message}
                </Alert>
              )}

              {/* STAGE HEADER & TRIAGE STATUS */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-brand-lavender/30 border border-brand-lavender-light">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-100 text-brand-primary flex items-center justify-center font-bold text-xs">
                    {activePacket ? 'STEP 2' : 'STEP 1'}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-brand-text">
                      {activePacket
                        ? 'Immutable Packet Created & Sealed'
                        : 'Review Emergency Snapshot & Confirm Consent'}
                    </h3>
                    <p className="text-xs text-brand-muted">
                      {activePacket
                        ? `Packet ID: #${activePacket.id} • Created ${new Date(activePacket.created_at).toLocaleTimeString()}`
                        : 'Verify the exact clinical fields to be included before generation.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      draft.triage_urgency === 'critical'
                        ? 'emergency'
                        : draft.triage_urgency === 'urgent'
                        ? 'warning'
                        : 'neutral'
                    }
                    size="md"
                    className="font-bold uppercase tracking-wider"
                  >
                    {draft.triage_urgency} Triage
                  </Badge>
                  {activePacket && getStatusBadge(activePacket.status)}
                </div>
              </div>

              {/* CORE CLINICAL METRICS GRID */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-purple-50/60 border border-purple-100 space-y-1">
                  <span className="text-[11px] font-semibold text-brand-muted block">Patient Name</span>
                  <span className="text-sm font-bold text-brand-text block">{draft.patient_name}</span>
                  <span className="text-[10px] text-gray-500 font-mono">#{patientId.slice(0, 8)}</span>
                </div>

                <div className="p-3 rounded-xl bg-purple-50/60 border border-purple-100 space-y-1">
                  <span className="text-[11px] font-semibold text-brand-muted block">Blood Group & Rh</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-red-700">{draft.blood_group}</span>
                    <DataProvenanceBadge provenance={draft.provenance_map.blood_group} />
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-purple-50/60 border border-purple-100 space-y-1">
                  <span className="text-[11px] font-semibold text-brand-muted block">Gestational Age</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-brand-primary">Week {draft.pregnancy_week}</span>
                    <DataProvenanceBadge provenance={draft.provenance_map.pregnancy_week} />
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-purple-50/60 border border-purple-100 space-y-1">
                  <span className="text-[11px] font-semibold text-brand-muted block">Due Date (EDD)</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-brand-text">
                      {draft.estimated_due_date ? new Date(draft.estimated_due_date).toLocaleDateString() : 'Unrecorded'}
                    </span>
                    <DataProvenanceBadge provenance={draft.provenance_map.estimated_due_date} />
                  </div>
                </div>
              </div>

              {/* REPORTED ACUTE SYMPTOMS */}
              <div className="p-4 rounded-2xl bg-red-50/40 border border-red-100 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-red-900 block flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-red-600" />
                  Reported Acute Symptoms & Danger Signs
                </span>
                {draft.symptoms.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {draft.symptoms.map((s, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-100 text-red-900 border border-red-200"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-gray-500 italic">No acute danger signs reported in last check-in.</span>
                )}
              </div>

              {/* FIELD-LEVEL CONSENT & INCLUSION TOGGLES */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-brand-lavender pb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-deep">
                    Field-Level Patient Consent & Inclusions
                  </span>
                  <span className="text-[11px] text-brand-muted">
                    {activePacket ? 'Locked into immutable snapshot' : 'Uncheck to exclude specific sections'}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  {/* Allergies */}
                  <label className="flex items-start gap-3 p-3 rounded-xl bg-brand-lavender/20 border border-brand-lavender-light hover:bg-brand-lavender/30 transition-colors cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent.share_allergies}
                      disabled={Boolean(activePacket)}
                      onChange={(e) => setConsent({ ...consent, share_allergies: e.target.checked })}
                      className="mt-0.5 rounded text-brand-primary focus:ring-brand-primary"
                    />
                    <div className="space-y-0.5">
                      <span className="font-bold text-brand-text">Known Allergies</span>
                      <p className="text-brand-muted text-[11px]">
                        {draft.allergies.length > 0 ? draft.allergies.join(', ') : 'No known drug allergies recorded.'}
                      </p>
                    </div>
                  </label>

                  {/* Medical Conditions */}
                  <label className="flex items-start gap-3 p-3 rounded-xl bg-brand-lavender/20 border border-brand-lavender-light hover:bg-brand-lavender/30 transition-colors cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent.share_conditions}
                      disabled={Boolean(activePacket)}
                      onChange={(e) => setConsent({ ...consent, share_conditions: e.target.checked })}
                      className="mt-0.5 rounded text-brand-primary focus:ring-brand-primary"
                    />
                    <div className="space-y-0.5">
                      <span className="font-bold text-brand-text">Pre-Existing Conditions</span>
                      <p className="text-brand-muted text-[11px]">
                        {draft.conditions.length > 0 ? draft.conditions.join(', ') : 'None recorded.'}
                      </p>
                    </div>
                  </label>

                  {/* Current Medications */}
                  <label className="flex items-start gap-3 p-3 rounded-xl bg-brand-lavender/20 border border-brand-lavender-light hover:bg-brand-lavender/30 transition-colors cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent.share_medications}
                      disabled={Boolean(activePacket)}
                      onChange={(e) => setConsent({ ...consent, share_medications: e.target.checked })}
                      className="mt-0.5 rounded text-brand-primary focus:ring-brand-primary"
                    />
                    <div className="space-y-0.5">
                      <span className="font-bold text-brand-text">Active Medications</span>
                      <p className="text-brand-muted text-[11px]">
                        {draft.medications.length > 0 ? draft.medications.join(', ') : 'None currently prescribed.'}
                      </p>
                    </div>
                  </label>

                  {/* Authorized Escorts / Emergency Contacts */}
                  <label className="flex items-start gap-3 p-3 rounded-xl bg-brand-lavender/20 border border-brand-lavender-light hover:bg-brand-lavender/30 transition-colors cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent.share_contacts}
                      disabled={Boolean(activePacket)}
                      onChange={(e) => setConsent({ ...consent, share_contacts: e.target.checked })}
                      className="mt-0.5 rounded text-brand-primary focus:ring-brand-primary"
                    />
                    <div className="space-y-0.5">
                      <span className="font-bold text-brand-text">
                        Authorized Emergency Contacts ({draft.emergency_contacts.length} Approved)
                      </span>
                      <p className="text-brand-muted text-[11px]">
                        {draft.emergency_contacts.length > 0
                          ? draft.emergency_contacts.map((c) => `${c.name} (${c.relationship}: ${c.phone_number})`).join('; ')
                          : 'No contacts currently authorized for sharing.'}
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* QR CODE MODAL OVERLAY */}
              {showQr && activePacket && (
                <div className="p-5 rounded-2xl bg-purple-50 border-2 border-brand-primary/40 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mx-auto">
                    <QrCode className="w-7 h-7" />
                  </div>
                  <h4 className="text-sm font-bold text-brand-text">Admitting Hospital Triage Pass</h4>
                  <div className="bg-white p-4 rounded-xl border border-purple-200 inline-block font-mono text-xs text-brand-deep tracking-wider font-bold">
                    TOKEN: MAATRU-EMERG-{activePacket.id.slice(-6).toUpperCase()}
                  </div>
                  <p className="text-[11px] text-brand-muted max-w-sm mx-auto">
                    Present this secure token to the triage nurse upon hospital arrival for instantaneous packet retrieval without identity ambiguity.
                  </p>
                </div>
              )}
            </>
          ) : null}
        </div>

        {/* FOOTER ACTIONS */}
        <div className="p-5 border-t border-gray-100 bg-gray-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-gray-500 flex items-center gap-1.5 self-start sm:self-auto">
            <Lock className="w-3.5 h-3.5 text-gray-400" />
            <span>Immutable snapshot with audit log persistence.</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
            {!activePacket ? (
              <>
                <Button variant="ghost" size="sm" onClick={onClose}>
                  Cancel
                </Button>
                <Button
                  variant="emergency"
                  size="md"
                  disabled={!draft}
                  isLoading={actionLoading}
                  onClick={handleCreatePacket}
                  leftIcon={<Lock className="w-4 h-4" />}
                  className="font-bold shadow-lg shadow-red-950/20"
                >
                  Create Immutable Handover Packet
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.print()}
                  leftIcon={<Printer className="w-3.5 h-3.5" />}
                  className="text-xs"
                >
                  Print Handover Slip
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowQr(!showQr)}
                  leftIcon={<QrCode className="w-3.5 h-3.5" />}
                  className="text-xs border-purple-300 text-brand-primary hover:bg-purple-50"
                >
                  {showQr ? 'Hide Triage QR' : 'Hospital Triage QR'}
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  isLoading={actionLoading}
                  onClick={() => handleShare('simulated_test_handover')}
                  leftIcon={<Send className="w-3.5 h-3.5" />}
                  className="text-xs bg-purple-700 hover:bg-purple-800"
                >
                  Simulate Triage Dispatch
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
