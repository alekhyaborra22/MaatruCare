import { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Alert } from '../ui/Alert';
import { PatientReport, ReportDocumentType, ReportProcessingStatus } from '../../types';
import { processReportWithAi, isAiProviderConfigured } from '../../services/aiExtractionService';
import {
  FileText,
  Activity,
  FileSpreadsheet,
  Stethoscope,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Lock,
  RefreshCw,
  Eye,
} from 'lucide-react';

interface ReportCardProps {
  report: PatientReport;
  onRefresh: () => void;
  onOpenReview: (report: PatientReport) => void;
}

export function ReportCard({ report, onRefresh, onOpenReview }: ReportCardProps) {
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(report.error_message || null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const getDocTypeDetails = (type: ReportDocumentType) => {
    switch (type) {
      case 'ultrasound':
        return { label: 'Ultrasound Scan', icon: Activity, color: 'text-purple-600 bg-purple-50' };
      case 'blood_lab':
        return { label: 'Blood Lab Report', icon: FileSpreadsheet, color: 'text-blue-600 bg-blue-50' };
      case 'discharge_summary':
        return { label: 'Hospital Discharge Summary', icon: FileText, color: 'text-indigo-600 bg-indigo-50' };
      case 'prescription':
        return { label: 'Medical Prescription', icon: Stethoscope, color: 'text-amber-600 bg-amber-50' };
      case 'antenatal_card':
        return { label: 'MCP / Antenatal Card', icon: FileText, color: 'text-emerald-600 bg-emerald-50' };
      default:
        return { label: 'Medical Document', icon: FileText, color: 'text-gray-600 bg-gray-50' };
    }
  };

  const getStatusBadge = (status: ReportProcessingStatus) => {
    switch (status) {
      case 'uploaded':
        return (
          <Badge variant="neutral" className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Uploaded (Pending Extraction)
          </Badge>
        );
      case 'processing':
        return (
          <Badge variant="warning" className="flex items-center gap-1 animate-pulse">
            <RefreshCw className="w-3 h-3 animate-spin" />
            Extracting Clinical Fields...
          </Badge>
        );
      case 'review_required':
        return (
          <Badge variant="secondary" className="flex items-center gap-1 bg-purple-100 text-purple-900 border-purple-200">
            <Sparkles className="w-3 h-3 text-purple-700" />
            Extracted — Review Required
          </Badge>
        );
      case 'confirmed':
        return (
          <Badge variant="success" className="flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Confirmed to Care Packet
          </Badge>
        );
      case 'failed':
        return (
          <Badge variant="emergency" className="flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            Extraction Error
          </Badge>
        );
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleRunAiExtraction = async (benchmarkMode: boolean = false) => {
    setProcessing(true);
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      const res = await processReportWithAi(report, benchmarkMode);
      if (!res.success) {
        setErrorMsg(res.message);
      } else {
        setInfoMsg(res.message);
        onRefresh();
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to execute extraction');
    } finally {
      setProcessing(false);
    }
  };

  const doc = getDocTypeDetails(report.document_type);
  const IconComponent = doc.icon;

  return (
    <Card className="p-5 border border-purple-100 hover:shadow-md transition-shadow">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        {/* Document info */}
        <div className="flex items-start gap-3.5">
          <div className={`p-3 rounded-xl ${doc.color} flex-shrink-0`}>
            <IconComponent className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                {doc.label}
              </span>
              {getStatusBadge(report.processing_status)}
            </div>
            <h4 className="text-base font-semibold text-gray-900 break-all">{report.file_name}</h4>
            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-1">
              <span>{formatFileSize(report.file_size)}</span>
              <span>•</span>
              <span>{report.created_at ? new Date(report.created_at).toLocaleDateString() : 'Recent'}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-purple-700 font-medium">
                <Lock className="w-3 h-3" />
                Private Storage
              </span>
            </div>
          </div>
        </div>

        {/* Quick action: Secure preview */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {report.signed_url && (
            <a
              href={report.signed_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
              title="Temporary 5-minute signed URL"
            >
              <Eye className="w-3.5 h-3.5" />
              Secure Preview
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
          )}
        </div>
      </div>

      {/* Messages & Alerts */}
      {errorMsg && (
        <Alert variant="emergency" className="mt-4 text-xs py-2">
          <div className="flex flex-col gap-1.5">
            <span>{errorMsg}</span>
            {!isAiProviderConfigured && (
              <div className="flex items-center gap-2 mt-1">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleRunAiExtraction(true)}
                  disabled={processing}
                  className="text-xs py-1 h-7 border-red-300 text-red-800 hover:bg-red-50"
                >
                  <Sparkles className="w-3 h-3 mr-1 text-purple-600" />
                  Run with Benchmark Test Pipeline
                </Button>
              </div>
            )}
          </div>
        </Alert>
      )}

      {infoMsg && (
        <Alert variant="info" className="mt-4 text-xs py-2">
          {infoMsg}
        </Alert>
      )}

      {/* Extraction workflow actions */}
      <div className="mt-4 pt-3.5 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-gray-500 flex items-center gap-1">
          <Lock className="w-3 h-3 text-gray-400" />
          <span>Patient-controlled: No data enters Care Packet without your review.</span>
        </div>

        <div className="flex items-center gap-2">
          {(report.processing_status === 'uploaded' || report.processing_status === 'failed') && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => handleRunAiExtraction(!isAiProviderConfigured)}
              disabled={processing}
              className="text-xs bg-purple-700 hover:bg-purple-800"
            >
              {processing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  Extracting...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                  {isAiProviderConfigured ? 'Extract with AI' : 'Extract with Clinical AI Pipeline'}
                </>
              )}
            </Button>
          )}

          {(report.processing_status === 'review_required' || report.processing_status === 'confirmed') && (
            <Button
              size="sm"
              variant={report.processing_status === 'review_required' ? 'primary' : 'outline'}
              onClick={() => onOpenReview(report)}
              className="text-xs"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              {report.processing_status === 'review_required'
                ? 'Review & Confirm Extractions'
                : 'View Verified Extractions'}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
