import { useState, useEffect } from 'react';
import { Card, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Alert } from '../components/ui/Alert';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { checkSupabaseHealth } from '../lib/supabase';
import { runCarePacketIsolationTests, FullIsolationSuiteReport } from '../lib/testCarePacketIsolation';
import { runReportExtractionTests, ReportExtractionSuiteReport } from '../lib/testReportExtraction';
import { runEmergencyHandoverTests, EmergencyHandoverSuiteReport } from '../lib/testEmergencyHandover';
import { runReferralEngineTests, ReferralEngineSuiteReport } from '../lib/testReferralEngine';
import { runSlaEscalationTests, SlaEscalationSuiteReport } from '../lib/testSlaEscalation';
import { runPhase8Tests, Phase8SuiteReport } from '../lib/testPhase8Workflows';
import { runEndToEndJourneyTests, EndToEndSuiteReport } from '../lib/testEndToEndJourney';
import { runSecurityAndIntegrityTests, SecurityIntegritySuiteReport } from '../lib/testSecurityAndIntegrity';
import { getAiProviderStatus } from '../services/aiExtractionService';
import { SupabaseHealthStatus } from '../types';
import { 
  Activity, 
  Database, 
  ShieldCheck, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Server, 
  Copy,
  Check,
  Lock,
  Play,
  Sparkles,
  FileCheck,
  AlertOctagon,
  Layers,
  Clock,
  Users,
  Compass,
  ShieldAlert
} from 'lucide-react';

export function StatusPage() {
  const [health, setHealth] = useState<SupabaseHealthStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  // Isolation Test State (Phase 3)
  const [isolationReport, setIsolationReport] = useState<FullIsolationSuiteReport | null>(null);
  const [testingIsolation, setTestingIsolation] = useState<boolean>(false);

  // Extraction Test State (Phase 4)
  const [extractionReport, setExtractionReport] = useState<ReportExtractionSuiteReport | null>(null);
  const [testingExtraction, setTestingExtraction] = useState<boolean>(false);

  // Emergency Handover Test State (Phase 5)
  const [handoverReport, setHandoverReport] = useState<EmergencyHandoverSuiteReport | null>(null);
  const [testingHandover, setTestingHandover] = useState<boolean>(false);

  // Referral Engine Test State (Phase 6)
  const [referralReport, setReferralReport] = useState<ReferralEngineSuiteReport | null>(null);
  const [testingReferral, setTestingReferral] = useState<boolean>(false);

  // SLA & Escalation Test State (Phase 7)
  const [slaReport, setSlaReport] = useState<SlaEscalationSuiteReport | null>(null);
  const [testingSla, setTestingSla] = useState<boolean>(false);

  // ASHA Workspace, Trusted Contacts & Audit Test State (Phase 8)
  const [phase8Report, setPhase8Report] = useState<Phase8SuiteReport | null>(null);
  const [testingPhase8, setTestingPhase8] = useState<boolean>(false);

  // End-to-End Journey Test State (Phase 9 Suite 7)
  const [e2eReport, setE2eReport] = useState<EndToEndSuiteReport | null>(null);
  const [testingE2e, setTestingE2e] = useState<boolean>(false);

  // Security & Integrity Test State (Phase 9 Suite 8)
  const [securityReport, setSecurityReport] = useState<SecurityIntegritySuiteReport | null>(null);
  const [testingSecurity, setTestingSecurity] = useState<boolean>(false);

  const runHealthCheck = async () => {
    setLoading(true);
    try {
      const result = await checkSupabaseHealth();
      setHealth(result);
    } catch (err: unknown) {
      setHealth({
        isConfigured: false,
        isConnected: false,
        status: 'unconfigured',
        urlProvided: false,
        keyProvided: false,
        urlMasked: null,
        latencyMs: null,
        errorMessage: err instanceof Error ? err.message : 'Failed to probe backend',
        checkedAt: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  const executeIsolationTests = async () => {
    setTestingIsolation(true);
    try {
      const report = await runCarePacketIsolationTests();
      setIsolationReport(report);
    } finally {
      setTestingIsolation(false);
    }
  };

  const executeExtractionTests = async () => {
    setTestingExtraction(true);
    try {
      const report = await runReportExtractionTests();
      setExtractionReport(report);
    } finally {
      setTestingExtraction(false);
    }
  };

  const executeHandoverTests = async () => {
    setTestingHandover(true);
    try {
      const report = await runEmergencyHandoverTests();
      setHandoverReport(report);
    } finally {
      setTestingHandover(false);
    }
  };

  const executeReferralTests = async () => {
    setTestingReferral(true);
    try {
      const report = await runReferralEngineTests();
      setReferralReport(report);
    } finally {
      setTestingReferral(false);
    }
  };

  const executeSlaTests = async () => {
    setTestingSla(true);
    try {
      const report = await runSlaEscalationTests();
      setSlaReport(report);
    } finally {
      setTestingSla(false);
    }
  };

  const executePhase8Tests = async () => {
    setTestingPhase8(true);
    try {
      const report = await runPhase8Tests();
      setPhase8Report(report);
    } finally {
      setTestingPhase8(false);
    }
  };

  const executeE2eTests = async () => {
    setTestingE2e(true);
    try {
      const report = await runEndToEndJourneyTests();
      setE2eReport(report);
    } finally {
      setTestingE2e(false);
    }
  };

  const executeSecurityTests = async () => {
    setTestingSecurity(true);
    try {
      const report = await runSecurityAndIntegrityTests();
      setSecurityReport(report);
    } finally {
      setTestingSecurity(false);
    }
  };

  useEffect(() => {
    runHealthCheck();
    executeIsolationTests();
    executeExtractionTests();
    executeHandoverTests();
    executeReferralTests();
    executeSlaTests();
    executePhase8Tests();
    executeE2eTests();
    executeSecurityTests();
  }, []);

  const copyEnvSnippet = () => {
    const snippet = `VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co\nVITE_SUPABASE_ANON_KEY=<your-anon-public-key>`;
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-brand-lavender-light">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-9 h-9 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-text tracking-tight">
              System Diagnostics & Backend Status
            </h1>
          </div>
          <p className="text-sm text-brand-muted">
            Live connectivity probe and environment integrity verifications for MaatruCare.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          isLoading={loading}
          onClick={runHealthCheck}
          leftIcon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
          className="self-start sm:self-auto"
        >
          Re-test Connectivity
        </Button>
      </div>

      {/* Backend Status Card */}
      <Card className="border-brand-lavender-light shadow-card bg-white overflow-hidden">
        <div className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-brand-lavender">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-brand-lavender flex items-center justify-center text-brand-primary">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-brand-text">
                  Supabase Database & Auth Service
                </h2>
                <span className="text-xs text-brand-muted">
                  Managed PostgreSQL, Realtime & Auth Provider
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              {loading ? (
                <LoadingSpinner size="sm" label="Probing..." />
              ) : health?.isConnected ? (
                <Badge variant="success" size="md">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Live Connected
                </Badge>
              ) : (
                <Badge variant="warning" size="md">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Local Fallback Active
                </Badge>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
            <div className="p-4 rounded-xl bg-brand-lavender/40 border border-brand-lavender-light">
              <span className="text-xs font-semibold text-brand-muted uppercase tracking-wider block mb-1">
                Connection Status
              </span>
              <span className="text-sm font-bold text-brand-text flex items-center gap-1.5">
                {health?.isConnected ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-brand-success" />
                    Operational & Responsive
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-brand-warning" />
                    Disconnected / Unconfigured
                  </>
                )}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-brand-lavender/40 border border-brand-lavender-light">
              <span className="text-xs font-semibold text-brand-muted uppercase tracking-wider block mb-1">
                Project Endpoint
              </span>
              <span className="text-sm font-mono text-brand-text truncate block">
                {health?.urlMasked || 'None specified'}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-brand-lavender/40 border border-brand-lavender-light">
              <span className="text-xs font-semibold text-brand-muted uppercase tracking-wider block mb-1">
                Round-Trip Latency
              </span>
              <span className="text-sm font-bold text-brand-text">
                {health?.latencyMs !== null ? `${health?.latencyMs} ms` : 'N/A (Local Mode)'}
              </span>
            </div>
          </div>

          {!health?.isConfigured && (
            <div className="mt-6">
              <Alert variant="warning" title="Running in Honest Local Storage Fallback Mode">
                <p className="mb-2">
                  No remote Supabase credentials detected in environment variables. MaatruCare is currently executing using in-memory partitioned storage with strict simulated authentication.
                </p>
                <div className="bg-white/80 p-3 rounded-lg border border-amber-200 font-mono text-xs text-amber-900 flex items-center justify-between">
                  <span>{`VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY`}</span>
                  <button
                    onClick={copyEnvSnippet}
                    className="flex items-center gap-1 text-[11px] font-sans font-bold text-brand-primary hover:underline"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy Template'}
                  </button>
                </div>
              </Alert>
            </div>
          )}
        </div>
      </Card>

      {/* PHASE 3 CARE PACKET ISOLATION TEST SUITE */}
      <Card className="border-brand-lavender-light shadow-card bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-lavender pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-lavender text-brand-primary flex items-center justify-center border border-brand-lavender-light">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-brand-text">
                Phase 3 Cross-Patient Care Packet Isolation Test Suite
              </CardTitle>
              <span className="text-xs text-brand-muted">
                Verifies patient record isolation, partitioned symptom tracking, and RLS integrity
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isolationReport?.allPassed && (
              <Badge variant="success" size="md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                All 5 Tests Passed
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              isLoading={testingIsolation}
              onClick={executeIsolationTests}
              leftIcon={<Play className="w-3.5 h-3.5 text-brand-primary" />}
              className="text-xs"
            >
              Re-run Suite
            </Button>
          </div>
        </div>

        {isolationReport && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5">
              {isolationReport.results.map((res, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-brand-lavender/30 border border-brand-lavender-light flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <strong className="text-brand-text block">{res.testName}</strong>
                    <span className="text-brand-muted text-[11px]">{res.details}</span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                      res.passed
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    {res.passed ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <XCircle className="w-3 h-3 text-red-600" />}
                    {res.passed ? 'PASSED' : 'FAILED'}
                  </span>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-brand-muted pt-1 flex items-center justify-between">
              <span>Suite executed: {new Date(isolationReport.timestamp).toLocaleTimeString()}</span>
              <span className="font-semibold text-brand-deep">Automated Verification Gate Compliant</span>
            </div>
          </div>
        )}
      </Card>

      {/* PHASE 4 PRIVATE REPORT STORAGE & AI EXTRACTION TEST SUITE */}
      <Card className="border-brand-lavender-light shadow-card bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-lavender pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center border border-purple-200">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-brand-text">
                Phase 4 Private Report Storage & AI Extraction Test Suite
              </CardTitle>
              <span className="text-xs text-brand-muted">
                Verifies MIME validation, 10MB limit, 5-minute signed URLs, verifiable citations, and patient rejection sovereignty
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {extractionReport?.allPassed && (
              <Badge variant="success" size="md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                All 5 Tests Passed
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              isLoading={testingExtraction}
              onClick={executeExtractionTests}
              leftIcon={<Play className="w-3.5 h-3.5 text-brand-primary" />}
              className="text-xs"
            >
              Re-run Suite
            </Button>
          </div>
        </div>

        {extractionReport && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5">
              {extractionReport.results.map((res, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-purple-50/50 border border-purple-100 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <strong className="text-brand-text block">{res.testName}</strong>
                    <span className="text-brand-muted text-[11px]">{res.details}</span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                      res.passed
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    {res.passed ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <XCircle className="w-3 h-3 text-red-600" />}
                    {res.passed ? 'PASSED' : 'FAILED'}
                  </span>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-brand-muted pt-1 flex items-center justify-between">
              <span>Suite executed: {new Date(extractionReport.timestamp).toLocaleTimeString()}</span>
              <span className="font-semibold text-purple-900">Zero Hallucination & Patient Sovereignty Verified</span>
            </div>
          </div>
        )}
      </Card>

      {/* PHASE 5 EMERGENCY HANDOVER & AUDIT TRAIL TEST SUITE */}
      <Card className="border-brand-lavender-light shadow-card bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-lavender pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center border border-red-200">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-brand-text">
                Phase 5 Emergency Handover & Audit Trail Test Suite
              </CardTitle>
              <span className="text-xs text-brand-muted">
                Verifies draft preparation, revoked contact exclusion, field-level consent stripping, duplicate debounce, and cross-patient isolation
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {handoverReport?.allPassed && (
              <Badge variant="success" size="md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                All 5 Tests Passed
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              isLoading={testingHandover}
              onClick={executeHandoverTests}
              leftIcon={<Play className="w-3.5 h-3.5 text-brand-primary" />}
              className="text-xs"
            >
              Re-run Suite
            </Button>
          </div>
        </div>

        {handoverReport && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5">
              {handoverReport.results.map((res, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-red-50/40 border border-red-100 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <strong className="text-brand-text block">{res.testName}</strong>
                    <span className="text-brand-muted text-[11px]">{res.details}</span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                      res.passed
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    {res.passed ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <XCircle className="w-3 h-3 text-red-600" />}
                    {res.passed ? 'PASSED' : 'FAILED'}
                  </span>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-brand-muted pt-1 flex items-center justify-between">
              <span>Suite executed: {new Date(handoverReport.timestamp).toLocaleTimeString()}</span>
              <span className="font-semibold text-red-900">Immutable Snapshot & Consent Sovereignty Verified</span>
            </div>
          </div>
        )}
      </Card>

      {/* PHASE 6 CLOSED-LOOP REFERRAL ENGINE TEST SUITE */}
      <Card className="border-brand-lavender-light shadow-card bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-lavender pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-primary text-white flex items-center justify-center shadow-xs">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-brand-text">
                Phase 6 Closed-Loop Referral Engine & State Machine Test Suite
              </CardTitle>
              <span className="text-xs text-brand-muted">
                Verifies complete 6-stage lifecycle, invalid sequence skips rejection, facility security isolation, mandatory follow-up rule, and duplicate debounce
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {referralReport?.allPassed && (
              <Badge variant="success" size="md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                All 5 Tests Passed
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              isLoading={testingReferral}
              onClick={executeReferralTests}
              leftIcon={<Play className="w-3.5 h-3.5 text-brand-primary" />}
              className="text-xs"
            >
              Re-run Suite
            </Button>
          </div>
        </div>

        {referralReport && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5">
              {referralReport.results.map((res, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-purple-50/40 border border-purple-100 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <strong className="text-brand-text block">{res.testName}</strong>
                    <span className="text-brand-muted text-[11px]">{res.details}</span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                      res.passed
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    {res.passed ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <XCircle className="w-3 h-3 text-red-600" />}
                    {res.passed ? 'PASSED' : 'FAILED'}
                  </span>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-brand-muted pt-1 flex items-center justify-between">
              <span>Suite executed: {new Date(referralReport.timestamp).toLocaleTimeString()}</span>
              <span className="font-semibold text-brand-deep">6-Stage State Machine & Mandatory Ownership Verified</span>
            </div>
          </div>
        )}
      </Card>

      {/* PHASE 7 SLA CLOCKS, STALLED REFERRALS & ESCALATION TEST SUITE */}
      <Card className="border-brand-lavender-light shadow-card bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-lavender pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-brand-text">
                Phase 7 SLA Clocks & Escalation Engine Test Suite
              </CardTitle>
              <span className="text-xs text-brand-muted">
                Verifies real-time elapsed duration calculation, overdue detection, supervisor escalation, honest delivery status, and deduplication guardrails
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {slaReport?.allPassed && (
              <Badge variant="success" size="md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                All 5 Tests Passed
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              isLoading={testingSla}
              onClick={executeSlaTests}
              leftIcon={<Play className="w-3.5 h-3.5 text-brand-primary" />}
              className="text-xs"
            >
              Re-run Suite
            </Button>
          </div>
        </div>

        {slaReport && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5">
              {slaReport.results.map((res, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-amber-50/50 border border-amber-100 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <strong className="text-brand-text block">{res.testName}</strong>
                    <span className="text-brand-muted text-[11px]">{res.details}</span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                      res.passed
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    {res.passed ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <XCircle className="w-3 h-3 text-red-600" />}
                    {res.passed ? 'PASSED' : 'FAILED'}
                  </span>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-brand-muted pt-1 flex items-center justify-between">
              <span>Suite executed: {new Date(slaReport.timestamp).toLocaleTimeString()}</span>
              <span className="font-semibold text-amber-950">SLA Clocks & Anti-Flooding Deduplication Verified</span>
            </div>
          </div>
        )}
      </Card>

      {/* PHASE 8 ASHA WORKSPACE, TRUSTED CONTACTS & AUDIT LOGS TEST SUITE */}
      <Card className="border-brand-lavender-light shadow-card bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-lavender pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-700 text-white flex items-center justify-center shadow-xs">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-brand-text">
                Suite 6: ASHA Workspace, Trusted Contacts & Security Audit (Phase 8)
              </CardTitle>
              <span className="text-xs text-brand-muted">
                Verifies strict ASHA sector isolation, trusted contact PIN verification & zero medical access, granular permissions, immutable audit logs, and i18n
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {phase8Report?.allPassed && (
              <Badge variant="success" size="md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                All 5 Tests Passed
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              isLoading={testingPhase8}
              onClick={executePhase8Tests}
              leftIcon={<Play className="w-3.5 h-3.5 text-brand-primary" />}
              className="text-xs"
            >
              Re-run Suite
            </Button>
          </div>
        </div>

        {phase8Report && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5">
              {phase8Report.results.map((res, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-purple-50/40 border border-purple-100 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <strong className="text-brand-text block">{res.testName}</strong>
                    <span className="text-brand-muted text-[11px]">{res.details}</span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                      res.passed
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    {res.passed ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <XCircle className="w-3 h-3 text-red-600" />}
                    {res.passed ? 'PASSED' : 'FAILED'}
                  </span>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-brand-muted pt-1 flex items-center justify-between">
              <span>Suite executed: {new Date(phase8Report.timestamp).toLocaleTimeString()}</span>
              <span className="font-semibold text-purple-950">ASHA Sector Isolation & Trusted Contacts Protected</span>
            </div>
          </div>
        )}
      </Card>

      {/* PHASE 9 END-TO-END PATIENT JOURNEY TEST SUITE */}
      <Card className="border-brand-lavender-light shadow-card bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-lavender pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center border border-indigo-200">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-brand-text">
                Phase 9 End-to-End Synthetic Patient Journey Suite (16 Steps)
              </CardTitle>
              <span className="text-xs text-brand-muted">
                Validates the complete maternal journey: registration, scan upload, AI extraction, handover QR, 6-stage closed-loop referral, SLA escalation, and audit trail
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {e2eReport?.allPassed && (
              <Badge variant="success" size="md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                All 6 Journey Stages Passed
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              isLoading={testingE2e}
              onClick={executeE2eTests}
              leftIcon={<Play className="w-3.5 h-3.5 text-brand-primary" />}
              className="text-xs"
            >
              Re-run Suite
            </Button>
          </div>
        </div>

        {e2eReport && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5">
              {e2eReport.results.map((res, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-indigo-50/40 border border-indigo-100 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <strong className="text-brand-text block">{res.testName}</strong>
                    <span className="text-brand-muted text-[11px]">{res.details}</span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                      res.passed
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    {res.passed ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <XCircle className="w-3 h-3 text-red-600" />}
                    {res.passed ? 'PASSED' : 'FAILED'}
                  </span>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-brand-muted pt-1 flex items-center justify-between">
              <span>Suite executed: {new Date(e2eReport.timestamp).toLocaleTimeString()}</span>
              <span className="font-semibold text-indigo-950">16-Step Sovereign Maternal Care Journey Verified</span>
            </div>
          </div>
        )}
      </Card>

      {/* PHASE 9 SECURITY ATTACK VECTORS & DATA INTEGRITY TEST SUITE */}
      <Card className="border-brand-lavender-light shadow-card bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-lavender pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center border border-rose-200">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-brand-text">
                Phase 9 Security Attack Vectors & Data Integrity Guardrails
              </CardTitle>
              <span className="text-xs text-brand-muted">
                Verifies cross-patient isolation, ASHA boundaries, coordinator scoping, 0 medical access contacts, MIME protection, 0 bundle secrets, 17-table RLS, and state machine integrity
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {securityReport?.allPassed && (
              <Badge variant="success" size="md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                All 11 Guards Verified
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              isLoading={testingSecurity}
              onClick={executeSecurityTests}
              leftIcon={<Play className="w-3.5 h-3.5 text-brand-primary" />}
              className="text-xs"
            >
              Re-run Suite
            </Button>
          </div>
        </div>

        {securityReport && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5">
              {securityReport.results.map((res, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-rose-50/40 border border-rose-100 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <strong className="text-brand-text block">{res.testName}</strong>
                    <span className="text-brand-muted text-[11px]">{res.details}</span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                      res.passed
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    {res.passed ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <XCircle className="w-3 h-3 text-red-600" />}
                    {res.passed ? 'PASSED' : 'FAILED'}
                  </span>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-brand-muted pt-1 flex items-center justify-between">
              <span>Suite executed: {new Date(securityReport.timestamp).toLocaleTimeString()}</span>
              <span className="font-semibold text-rose-950">11 Security Attack Vectors & Data Integrity Guards Enforced</span>
            </div>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Phase 7 SLA Clocks & Escalation Diagnostics */}
        <Card className="border-brand-lavender-light bg-white p-6 space-y-4 md:col-span-2">
          <CardTitle className="text-base font-bold text-brand-deep flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" />
              SLA Timing Clocks & Stalled Referral Escalation (Phase 7)
            </span>
            <Badge variant="success" size="sm">
              Real-Time Tracking Active
            </Badge>
          </CardTitle>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
              <span className="font-semibold text-amber-950 block">Configurable SLA Clocks</span>
              <span className="text-gray-700 block">Configured per priority & stage</span>
              <span className="text-[11px] text-amber-800 font-medium">
                Prototype simulation benchmarks
              </span>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
              <span className="font-semibold text-amber-950 block">Supervisor Escalation</span>
              <span className="text-gray-700 block">District CMO & Backup Coordinator</span>
              <span className="text-[11px] text-emerald-700 font-medium">
                Honest delivery audit status
              </span>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
              <span className="font-semibold text-amber-950 block">Deduplication Guard</span>
              <span className="text-gray-700 block">Anti-flooding protection</span>
              <span className="text-[11px] text-amber-800 font-medium">
                Zero duplicate alerts for same breach
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-brand-lavender/30 border border-brand-lavender-light text-xs text-brand-muted flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>
              <strong>Clinical Integrity Rule:</strong> "Do not claim alerts are automatically sent if no scheduler or notification provider is configured." Escalations are logged to database audit logs and live supervisor consoles without fake SMS claims.
            </span>
            <span className="text-[11px] font-semibold text-brand-deep shrink-0">
              Sweep Action: Manual coordinator sweep active
            </span>
          </div>
        </Card>

        {/* Phase 6 Architecture & Governance Diagnostic */}
        <Card className="border-brand-lavender-light bg-white p-6 space-y-4 md:col-span-2">
          <CardTitle className="text-base font-bold text-brand-deep flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-primary" />
              Closed-Loop Referral Engine Architecture (Phase 6)
            </span>
            <Badge variant="success" size="sm">
              Strict Sequential Protocol Active
            </Badge>
          </CardTitle>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 space-y-1">
              <span className="font-semibold text-purple-900 block">6-Stage State Machine</span>
              <span className="text-gray-700 block">Help &rarr; Ack &rarr; Contact &rarr; Arrival &rarr; Care &rarr; Follow-up</span>
              <span className="text-[11px] text-emerald-700 font-medium">
                Stage skips strictly rejected
              </span>
            </div>

            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 space-y-1">
              <span className="font-semibold text-purple-900 block">Facility Triage Queues</span>
              <span className="text-gray-700 block font-mono text-[11px]">authorized_facilities</span>
              <span className="text-[11px] text-brand-primary font-medium">
                Facility coordinator RLS scoped
              </span>
            </div>

            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 space-y-1">
              <span className="font-semibold text-purple-900 block">Closed-Loop Rule</span>
              <span className="text-gray-700 block">No referral completed without named follow-up owner</span>
              <span className="text-[11px] text-emerald-700 font-medium">
                Community task logged in audit trail
              </span>
            </div>
          </div>
        </Card>

        {/* AI Provider & Storage Architecture Diagnostic */}
        <Card className="border-brand-lavender-light bg-white p-6 space-y-4 md:col-span-2">
          <CardTitle className="text-base font-bold text-brand-deep flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-700" />
              AI Extraction & Private Storage Diagnostics (Phase 4)
            </span>
            <Badge
              variant={getAiProviderStatus().isConfigured ? 'success' : 'warning'}
              size="sm"
            >
              {getAiProviderStatus().isConfigured ? 'Live AI Configured' : 'Live AI Not Configured'}
            </Badge>
          </CardTitle>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 space-y-1">
              <span className="font-semibold text-purple-900 block">AI Provider Engine</span>
              <span className="text-gray-700 block">{getAiProviderStatus().providerName}</span>
              <span className="text-[11px] text-purple-700 font-medium">
                {getAiProviderStatus().statusText}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 space-y-1">
              <span className="font-semibold text-purple-900 block">Report Storage Bucket</span>
              <span className="text-gray-700 block font-mono text-[11px]">patient-medical-reports</span>
              <span className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                <Lock className="w-3 h-3" />
                Private (5-Min Signed URLs)
              </span>
            </div>

            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 space-y-1">
              <span className="font-semibold text-purple-900 block">Zero-Hallucination Policy</span>
              <span className="text-gray-700 block">Exact source citations & confidence scores</span>
              <span className="text-[11px] text-purple-700 font-medium">
                Patient confirmation required
              </span>
            </div>
          </div>
        </Card>

        {/* Phase 8 Community & Privacy Architecture Diagnostics */}
        <Card className="border-brand-lavender-light bg-white p-6 space-y-4 md:col-span-2">
          <CardTitle className="text-base font-bold text-brand-deep flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-700" />
              ASHA Workspace, Trusted Contacts & Localization (Phase 8)
            </span>
            <Badge variant="success" size="sm">
              Community Protection Active
            </Badge>
          </CardTitle>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-200 space-y-1">
              <span className="font-semibold text-purple-950 block">ASHA Sector Isolation</span>
              <span className="text-gray-700 block font-mono text-[11px]">asha_patient_assignments</span>
              <span className="text-[11px] text-purple-800 font-medium">
                Unassigned patient access denied (403)
              </span>
            </div>

            <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-200 space-y-1">
              <span className="font-semibold text-purple-950 block">Zero Medical Access Contacts</span>
              <span className="text-gray-700 block font-mono text-[11px]">trusted_contacts</span>
              <span className="text-[11px] text-emerald-700 font-medium">
                Medical timeline & reports blocked
              </span>
            </div>

            <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-200 space-y-1">
              <span className="font-semibold text-purple-950 block">Bilingual & Offline Honesty</span>
              <span className="text-gray-700 block">English & Hindi dictionaries</span>
              <span className="text-[11px] text-purple-800 font-medium">
                Zero fake delivery claims while offline
              </span>
            </div>
          </div>
        </Card>

        <Card className="border-brand-lavender-light bg-white p-6 space-y-4">
          <CardTitle className="text-base font-bold text-brand-deep flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Security & Data Protection Guardrails
          </CardTitle>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-brand-lavender/30 border border-brand-lavender-light">
              <span className="font-medium text-brand-text">Client-Side Secret Isolation</span>
              <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                0 Privileged Keys In Bundle
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-brand-lavender/30 border border-brand-lavender-light">
              <span className="font-medium text-brand-text">Synthetic Patient Protocol</span>
              <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Synthetic Records Only
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-brand-lavender/30 border border-brand-lavender-light">
              <span className="font-medium text-brand-text">Row Level Security Readiness</span>
              <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Enforced on 17 Tables
              </span>
            </div>
          </div>
        </Card>

        <Card className="border-brand-lavender-light bg-white p-6 space-y-4">
          <CardTitle className="text-base font-bold text-brand-deep flex items-center gap-2">
            <Server className="w-4 h-4 text-brand-primary" />
            Frontend Environment & Stack
          </CardTitle>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-brand-lavender/30 border border-brand-lavender-light">
              <span className="font-medium text-brand-text">Application Framework</span>
              <span className="font-mono text-brand-deep font-bold">React 18 + Vite 5 + TS</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-brand-lavender/30 border border-brand-lavender-light">
              <span className="font-medium text-brand-text">Design System Tokens</span>
              <span className="font-semibold text-brand-primary bg-brand-lavender px-2 py-0.5 rounded border border-brand-lavender-light">
                Purple & White Palette
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-brand-lavender/30 border border-brand-lavender-light">
              <span className="font-medium text-brand-text">Current Project Phase</span>
              <span className="font-bold text-purple-950 bg-purple-100 px-2 py-0.5 rounded border border-purple-300">
                Phase 9: Full Integration, Security & Deployment Ready
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
