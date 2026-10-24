import { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { PatientReport, ReportExtraction, ExtractionStatus } from '../../types';
import { 
  fetchExtractionsForReport, 
  confirmExtractionField, 
  rejectExtractionField, 
  correctExtractionField 
} from '../../services/aiExtractionService';
import { 
  Sparkles, 
  X, 
  CheckCircle2, 
  XCircle, 
  Edit2, 
  Check, 
  ShieldAlert, 
  Lock,
  HelpCircle
} from 'lucide-react';

interface ExtractionReviewModalProps {
  report: PatientReport;
  isOpen: boolean;
  onClose: () => void;
  onExtractionConfirmed: () => void;
}

export function ExtractionReviewModal({
  report,
  isOpen,
  onClose,
  onExtractionConfirmed,
}: ExtractionReviewModalProps) {
  const [extractions, setExtractions] = useState<ReportExtraction[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadExtractions();
    }
  }, [isOpen, report.id]);

  const loadExtractions = async () => {
    setLoading(true);
    const data = await fetchExtractionsForReport(report.id, report.patient_id);
    setExtractions(data);
    setLoading(false);
  };

  if (!isOpen) return null;

  const handleStartEdit = (ext: ReportExtraction) => {
    setEditingId(ext.id);
    setEditValue(ext.corrected_value || ext.extracted_value);
  };

  const handleSaveCorrection = async (ext: ReportExtraction) => {
    await correctExtractionField(ext.id, report.id, report.patient_id, editValue);
    setEditingId(null);
    setActionMessage(`Saved correction for ${ext.field_label}. Confirm when ready.`);
    setTimeout(() => setActionMessage(null), 3000);
    loadExtractions();
  };

  const handleConfirm = async (ext: ReportExtraction) => {
    const success = await confirmExtractionField(ext, report.patient_id);
    if (success) {
      setActionMessage(`Confirmed "${ext.field_label}" into your Pregnancy Care Packet!`);
      setTimeout(() => setActionMessage(null), 3000);
      loadExtractions();
      onExtractionConfirmed();
    }
  };

  const handleReject = async (ext: ReportExtraction) => {
    const success = await rejectExtractionField(ext.id, report.id, report.patient_id);
    if (success) {
      setActionMessage(`Rejected "${ext.field_label}". Existing records preserved.`);
      setTimeout(() => setActionMessage(null), 3000);
      loadExtractions();
    }
  };

  const statusBadge = (status: ExtractionStatus) => {
    switch (status) {
      case 'patient_confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Patient-Confirmed
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-800 border border-red-200">
            <XCircle className="w-3 h-3 text-red-600" />
            Rejected
          </span>
        );
      case 'uncertain':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200">
            <HelpCircle className="w-3 h-3 text-amber-600" />
            Uncertain
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-brand-primary border border-purple-200">
            <Sparkles className="w-3 h-3 text-brand-primary" />
            AI-Extracted
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/50 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
      <div className="max-w-3xl w-full bg-white rounded-3xl border border-brand-lavender-light shadow-2xl p-6 sm:p-8 space-y-6 my-8 max-h-[90vh] flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-start justify-between border-b border-brand-lavender pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-purple-100 text-brand-primary flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </span>
                <h3 className="text-lg font-bold text-brand-text">
                  AI-Assisted Report Review & Extraction
                </h3>
              </div>
              <p className="text-xs text-brand-muted flex items-center gap-2">
                <span>Document: <strong>{report.file_name}</strong></span>
                <span>&bull;</span>
                <span className="capitalize">{report.document_type.replace('_', ' ')}</span>
              </p>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-brand-muted hover:text-brand-text rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {actionMessage && (
            <Alert variant="success" title="Extraction Status Updated" className="mt-4">
              {actionMessage}
            </Alert>
          )}

          {/* Safety Notice */}
          <div className="mt-4 p-3.5 rounded-xl bg-brand-lavender/40 border border-brand-lavender-light text-xs text-brand-deep flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed">
              <strong>Clinical Guardrail Enforced:</strong> AI extractions are never applied automatically. You have full sovereignty to review the exact source text citation, correct any value, confirm it into your Pregnancy Care Packet, or completely reject erroneous records.
            </div>
          </div>

          {/* Extractions List */}
          <div className="mt-6 space-y-4 overflow-y-auto max-h-[50vh] pr-1">
            {loading ? (
              <p className="text-xs text-brand-muted text-center py-8">Loading extracted fields and citations...</p>
            ) : extractions.length === 0 ? (
              <p className="text-xs text-brand-muted text-center py-8">No clinical fields extracted for this document yet.</p>
            ) : (
              extractions.map((ext) => {
                const isConfirmed = ext.status === 'patient_confirmed';
                const isRejected = ext.status === 'rejected';
                const isEditing = editingId === ext.id;

                return (
                  <div
                    key={ext.id}
                    className={`p-4 rounded-2xl border transition-all text-xs space-y-3 ${
                      isConfirmed
                        ? 'bg-emerald-50/40 border-emerald-200'
                        : isRejected
                        ? 'bg-slate-50 border-slate-200 opacity-60'
                        : 'bg-white border-brand-lavender-light shadow-card'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-brand-lavender pb-2.5">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-brand-muted block">
                          Field Extracted
                        </span>
                        <h4 className="font-bold text-sm text-brand-deep">
                          {ext.field_label}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-brand-muted">
                          Confidence: {(ext.confidence_score * 100).toFixed(0)}%
                        </span>
                        {statusBadge(ext.status)}
                      </div>
                    </div>

                    {/* Value & Citation Box */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-2.5 rounded-xl bg-brand-lavender/30 border border-brand-lavender-light space-y-1">
                        <span className="text-[10px] font-bold uppercase text-brand-muted block">
                          Extracted Clinical Value
                        </span>
                        {isEditing ? (
                          <div className="flex items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="px-2 py-1 text-xs rounded-lg border border-brand-primary bg-white focus:outline-none flex-1 font-bold text-brand-deep"
                            />
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => handleSaveCorrection(ext)}
                              className="text-xs px-2 py-1"
                            >
                              Save
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between pt-0.5">
                            <span className="font-bold text-brand-text text-sm">
                              {ext.corrected_value ? (
                                <span>
                                  <span className="line-through text-brand-muted mr-1.5">{ext.extracted_value}</span>
                                  <span className="text-emerald-700">{ext.corrected_value}</span>
                                </span>
                              ) : (
                                ext.extracted_value
                              )}
                            </span>
                            {!isConfirmed && !isRejected && (
                              <button
                                onClick={() => handleStartEdit(ext)}
                                className="text-brand-primary hover:text-brand-deep p-1 transition-colors"
                                title="Edit/Correct this value"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="p-2.5 rounded-xl bg-brand-lavender/30 border border-brand-lavender-light space-y-1">
                        <span className="text-[10px] font-bold uppercase text-brand-muted block">
                          Exact Document Source Citation
                        </span>
                        <p className="text-[11px] text-brand-muted italic leading-relaxed pt-0.5 font-mono">
                          &ldquo;{ext.source_reference}&rdquo;
                        </p>
                      </div>
                    </div>

                    {/* Review Actions: Confirm or Reject */}
                    {!isConfirmed && !isRejected && (
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleReject(ext)}
                          leftIcon={<XCircle className="w-3.5 h-3.5 text-brand-emergency" />}
                          className="text-xs text-brand-muted hover:text-brand-emergency"
                        >
                          Reject Extraction
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleConfirm(ext)}
                          leftIcon={<Check className="w-3.5 h-3.5" />}
                          className="text-xs font-semibold"
                        >
                          Confirm & Apply to Care Packet
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="pt-4 border-t border-brand-lavender flex items-center justify-between text-xs">
          <span className="text-brand-muted flex items-center gap-1 font-mono text-[11px]">
            <Lock className="w-3.5 h-3.5 text-brand-primary" />
            Report ID: #{report.id.slice(0, 8)}
          </span>

          <Button variant="outline" size="sm" onClick={onClose}>
            Done Reviewing
          </Button>
        </div>
      </div>
    </div>
  );
}
