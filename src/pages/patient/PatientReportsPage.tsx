import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { PatientReport } from '../../types';
import { fetchPatientReports } from '../../services/reportStorageService';
import { ReportCard } from '../../components/reports/ReportCard';
import { ReportUploadModal } from '../../components/reports/ReportUploadModal';
import { ExtractionReviewModal } from '../../components/reports/ExtractionReviewModal';
import { Button } from '../../components/ui/Button';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  FileText,
  UploadCloud,
  Sparkles,
  FolderOpen
} from 'lucide-react';

export function PatientReportsPage() {
  const { user, profile } = useAuth();
  const patientId = user?.id || profile?.id || 'synthetic-patient-001';

  const [reports, setReports] = useState<PatientReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [reviewingReport, setReviewingReport] = useState<PatientReport | null>(null);

  const loadReports = async () => {
    setLoading(true);
    try {
      const data = await fetchPatientReports(patientId);
      setReports(data);
    } catch (err) {
      console.error('Error loading reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [patientId]);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <FileText className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-100">
              Diagnostic & Imaging Vault
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Medical Reports & Lab Scans
          </h1>
          <p className="text-xs sm:text-sm text-indigo-100 max-w-xl leading-relaxed">
            Upload ultrasound scans, blood work, and antenatal cards. Our clinical assistant extracts key parameters with page citations for your explicit confirmation.
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          leftIcon={<UploadCloud className="w-4 h-4" />}
          onClick={() => setIsUploadModalOpen(true)}
          className="font-bold shadow-md text-indigo-900 bg-white hover:bg-slate-100 shrink-0"
        >
          Upload Lab Report
        </Button>
      </div>

      {/* Provenance & Sovereignty Notice */}
      <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-2xl flex items-start gap-3 text-xs text-indigo-950">
        <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Patient Confirmation Sovereignty:</strong> Extracted fields (blood group, gestational week, placental location, allergies) are <em>never</em> automatically merged into your active Care Packet without your explicit review and confirmation.
        </p>
      </div>

      {/* Reports List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] space-y-3">
          <LoadingSpinner size="lg" />
          <p className="text-xs text-brand-muted">Loading medical documents...</p>
        </div>
      ) : reports.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-brand-lavender-light space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <FolderOpen className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-brand-text">No Medical Reports Uploaded Yet</h3>
          <p className="text-xs text-brand-muted max-w-sm mx-auto">
            Upload your latest obstetric ultrasound, CBC report, or prenatal screening results to keep your triage records complete.
          </p>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<UploadCloud className="w-4 h-4" />}
            onClick={() => setIsUploadModalOpen(true)}
          >
            Upload First Report
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              onRefresh={loadReports}
              onOpenReview={(r) => setReviewingReport(r)}
            />
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <ReportUploadModal
        patientId={patientId}
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onReportUploaded={() => {
          setIsUploadModalOpen(false);
          loadReports();
        }}
      />

      {/* Extraction Review Modal */}
      {reviewingReport && (
        <ExtractionReviewModal
          report={reviewingReport}
          isOpen={Boolean(reviewingReport)}
          onClose={() => setReviewingReport(null)}
          onExtractionConfirmed={async () => {
            await loadReports();
            setReviewingReport(null);
          }}
        />
      )}
    </div>
  );
}
