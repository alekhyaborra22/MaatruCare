import { useState } from 'react';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { ReportDocumentType, PatientReport } from '../../types';
import { uploadReport, validateReportFile } from '../../services/reportStorageService';
import { 
  UploadCloud, 
  X, 
  Lock
} from 'lucide-react';

interface ReportUploadModalProps {
  patientId: string;
  isOpen: boolean;
  onClose: () => void;
  onReportUploaded: (report: PatientReport) => void;
}

export function ReportUploadModal({
  patientId,
  isOpen,
  onClose,
  onReportUploaded,
}: ReportUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState<ReportDocumentType>('ultrasound');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  if (!isOpen) return null;

  const handleFileSelection = (selectedFile: File) => {
    setError(null);
    const validation = validateReportFile(selectedFile);
    if (!validation.valid) {
      setError(validation.error || 'Invalid file format');
      setFile(null);
      return;
    }
    setFile(selectedFile);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to upload.');
      return;
    }

    setLoading(true);
    setError(null);

    const { report, error: uploadErr } = await uploadReport(file, patientId, documentType);
    setLoading(false);

    if (uploadErr || !report) {
      setError(uploadErr || 'Upload failed. Please check network and permissions.');
      return;
    }

    onReportUploaded(report);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-deep/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-brand-lavender-light shadow-2xl p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-brand-lavender pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-brand-lavender flex items-center justify-center text-brand-primary">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-brand-text">
                Upload Medical Report
              </h3>
              <span className="text-xs text-brand-muted">
                Private, patient-partitioned cloud storage
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-brand-muted hover:text-brand-text rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleUpload} className="space-y-5">
          {error && (
            <Alert variant="emergency" title="Upload Validation Error">
              {error}
            </Alert>
          )}

          {/* Document Type Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-brand-deep block">
              Document Category
            </label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value as ReportDocumentType)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
            >
              <option value="ultrasound">Obstetric Ultrasound Scan (USG)</option>
              <option value="blood_lab">Blood Laboratory Report (CBC / Serology)</option>
              <option value="prescription">Doctor Prescription / Medications</option>
              <option value="discharge_summary">Hospital Discharge Summary</option>
              <option value="antenatal_card">MCP / Antenatal Healthcare Card</option>
              <option value="other">Other Clinical Document</option>
            </select>
          </div>

          {/* Drag & Drop Upload Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`p-6 border-2 border-dashed rounded-2xl text-center transition-all cursor-pointer ${
              dragOver
                ? 'border-brand-primary bg-brand-lavender/60'
                : 'border-brand-lavender-light hover:border-brand-primary/50 bg-brand-lavender/20'
            }`}
            onClick={() => document.getElementById('report-file-input')?.click()}
          >
            <input
              id="report-file-input"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileSelection(e.target.files[0]);
                }
              }}
            />

            <div className="space-y-2">
              <UploadCloud className="w-8 h-8 text-brand-primary mx-auto" />
              <p className="text-xs font-semibold text-brand-text">
                {file ? file.name : 'Click to select or drag and drop report file here'}
              </p>
              <p className="text-[11px] text-brand-muted">
                PDF, JPG, PNG or WebP &bull; Maximum file size: 10 MB
              </p>
              {file && (
                <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Ready to upload ({(file.size / 1024).toFixed(0)} KB)
                </span>
              )}
            </div>
          </div>

          {/* Privacy Guarantee */}
          <div className="p-3 rounded-xl bg-purple-50/70 border border-brand-primary/20 text-xs text-brand-deep flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
            <div className="space-y-0.5 text-[11px] leading-relaxed">
              <strong>Private Bucket Security:</strong> Documents are never stored in public buckets. Only you and authorized healthcare providers can access reports via time-limited signed URLs.
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={!file}
              isLoading={loading}
              className="font-semibold shadow-md shadow-brand-primary/20"
            >
              Upload to Private Storage
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
