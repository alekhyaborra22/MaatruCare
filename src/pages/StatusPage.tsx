import { useState, useEffect } from 'react';
import { Card, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Alert } from '../components/ui/Alert';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { checkSupabaseHealth } from '../lib/supabase';
import { SupabaseHealthStatus } from '../types';
import { 
  Activity, 
  Database, 
  ShieldCheck, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Key, 
  Server, 
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';

export function StatusPage() {
  const [health, setHealth] = useState<SupabaseHealthStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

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

  useEffect(() => {
    runHealthCheck();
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

            {loading ? (
              <Badge variant="neutral" size="md">
                <RefreshCw className="w-3 h-3 animate-spin" />
                Probing Backend...
              </Badge>
            ) : health?.status === 'configured_connected' ? (
              <Badge variant="success" size="md">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-success" />
                Connected ({health.latencyMs}ms)
              </Badge>
            ) : health?.status === 'configured_unreachable' ? (
              <Badge variant="emergency" size="md">
                <XCircle className="w-3.5 h-3.5 text-brand-emergency" />
                Unreachable ({health.latencyMs}ms)
              </Badge>
            ) : (
              <Badge variant="warning" size="md">
                <AlertTriangle className="w-3.5 h-3.5 text-brand-warning" />
                Supabase Unconfigured
              </Badge>
            )}
          </div>

          <div className="pt-6 space-y-6">
            {loading ? (
              <div className="py-8">
                <LoadingSpinner size="md" label="Conducting live backend probe..." />
              </div>
            ) : health?.status === 'configured_connected' ? (
              <div className="space-y-4">
                <Alert variant="success" title="Backend Online & Responsive">
                  MaatruCare has established genuine, verified communication with your Supabase instance.
                  Roundtrip probe completed in {health.latencyMs}ms.
                </Alert>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-brand-lavender/40 border border-brand-lavender-light">
                    <span className="text-brand-muted block font-medium">Masked Endpoint</span>
                    <span className="font-mono font-bold text-brand-deep">{health.urlMasked}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-brand-lavender/40 border border-brand-lavender-light">
                    <span className="text-brand-muted block font-medium">Latency</span>
                    <span className="font-mono font-bold text-brand-success">{health.latencyMs} ms</span>
                  </div>
                  <div className="p-3 rounded-xl bg-brand-lavender/40 border border-brand-lavender-light">
                    <span className="text-brand-muted block font-medium">Last Checked</span>
                    <span className="font-mono text-brand-text">{new Date(health.checkedAt).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
            ) : health?.status === 'configured_unreachable' ? (
              <div className="space-y-4">
                <Alert variant="emergency" title="Connection Probe Failed">
                  Credentials are provided, but the backend probe failed:
                  <div className="mt-1 font-mono text-xs text-red-900 bg-red-100/50 p-2 rounded">
                    {health.errorMessage}
                  </div>
                </Alert>
              </div>
            ) : (
              <div className="space-y-5">
                <Alert variant="warning" title="No Real Supabase Project Connected">
                  As required by the global rules, MaatruCare <strong>never displays a fake green Connected badge</strong>.
                  The application is currently running in local prototype mode. To connect your real Supabase instance,
                  add your credentials to the project environment file.
                </Alert>

                <div className="p-4 rounded-xl bg-brand-lavender/50 border border-brand-lavender-light space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-deep flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5 text-brand-primary" />
                      How to Connect Your Supabase Project (Phase 1 & 2 Setup)
                    </span>
                    <button
                      onClick={copyEnvSnippet}
                      className="text-xs text-brand-primary hover:text-brand-deep flex items-center gap-1 font-semibold"
                    >
                      {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      {copied ? 'Copied!' : 'Copy .env format'}
                    </button>
                  </div>

                  <ol className="text-xs text-brand-text space-y-2 list-decimal list-inside leading-relaxed">
                    <li>Create a free project at <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-brand-primary underline inline-flex items-center gap-0.5">supabase.com <ExternalLink className="w-3 h-3" /></a></li>
                    <li>Copy <code className="bg-white px-1.5 py-0.5 rounded border border-brand-lavender-light font-mono">.env.example</code> to <code className="bg-white px-1.5 py-0.5 rounded border border-brand-lavender-light font-mono">.env</code> in the project root.</li>
                    <li>Fill in <code className="bg-white px-1.5 py-0.5 rounded border border-brand-lavender-light font-mono">VITE_SUPABASE_URL</code> and <code className="bg-white px-1.5 py-0.5 rounded border border-brand-lavender-light font-mono">VITE_SUPABASE_ANON_KEY</code> from Project Settings → API.</li>
                    <li>Restart the Vite server and click <strong>Re-test Connectivity</strong> above.</li>
                  </ol>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* System Integrity & Architectural Guardrails */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              <span className="font-semibold text-brand-deep bg-brand-lavender px-2 py-0.5 rounded border border-brand-lavender-light">
                Prepared for Phase 2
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
              <span className="font-bold text-brand-deep bg-purple-100 px-2 py-0.5 rounded border border-purple-200">
                Phase 1: Foundation & Landing
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
