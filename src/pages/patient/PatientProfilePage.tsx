import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useNetworkSync } from '../../context/NetworkSyncContext';
import { DataProvenanceLegend } from '../../components/care-packet/DataProvenanceLegend';
import { Card, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import {
  User,
  Wifi,
  WifiOff,
  LogOut,
  ExternalLink
} from 'lucide-react';
import { Link } from 'react-router-dom';

export function PatientProfilePage() {
  const { user, profile, signOut } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { isOnline, simulateOfflineToggle } = useNetworkSync();

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-700 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <User className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Account & Preferences
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Profile & Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
            Manage your personal identity details, active language preferences, offline synchronization, and view clinical provenance policies.
          </p>
        </div>

        <Button
          variant="outline"
          size="md"
          onClick={signOut}
          leftIcon={<LogOut className="w-4 h-4" />}
          className="border-white/30 text-white hover:bg-white/10 shrink-0"
        >
          Sign Out
        </Button>
      </div>

      {/* Profile Information Card */}
      <Card className="bg-white border-brand-lavender-light p-6 shadow-sm space-y-6">
        <CardTitle className="text-lg font-bold text-brand-deep flex items-center justify-between">
          <span>Identity & Registration</span>
          <Badge variant="success" size="sm">
            VERIFIED PATIENT
          </Badge>
        </CardTitle>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-brand-muted font-medium">Full Name</span>
            <p className="text-sm font-bold text-brand-text">{profile?.full_name || 'Expectant Mother'}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-brand-muted font-medium">Platform Role</span>
            <p className="text-sm font-bold text-brand-primary">Expectant Mother (Patient)</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-brand-muted font-medium">Authenticated Contact</span>
            <p className="text-sm font-bold text-brand-text font-mono">
              {user?.email || profile?.phone || 'Synthetic Demo Access'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-brand-muted font-medium">Internal Patient UUID</span>
            <p className="text-xs font-mono font-bold text-brand-text truncate">
              {user?.id || profile?.id || 'synthetic-patient-001'}
            </p>
          </div>
        </div>
      </Card>

      {/* Language & Network Preferences Card */}
      <Card className="bg-white border-brand-lavender-light p-6 shadow-sm space-y-6">
        <CardTitle className="text-lg font-bold text-brand-deep">
          Preferences & Diagnostics
        </CardTitle>

        <div className="space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div>
              <strong className="block text-sm text-brand-text mb-0.5">Application Language</strong>
              <span className="text-brand-muted">Switch between English and Hindi interface labels</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setLanguage('en')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  language === 'en'
                    ? 'bg-brand-primary text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  language === 'hi'
                    ? 'bg-brand-primary text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                हिंदी (Hindi)
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div>
              <strong className="block text-sm text-brand-text mb-0.5">Network Connectivity Simulation</strong>
              <span className="text-brand-muted">
                {isOnline ? 'Active internet connection detected' : 'Operating in local offline cache mode'}
              </span>
            </div>
            <button
              onClick={() => simulateOfflineToggle()}
              className={`px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 transition-all ${
                isOnline
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
              }`}
            >
              {isOnline ? <Wifi className="w-4 h-4 text-emerald-600" /> : <WifiOff className="w-4 h-4 text-rose-600" />}
              <span>{isOnline ? 'Simulate Offline' : 'Reconnect Online'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div>
              <strong className="block text-sm text-brand-text mb-0.5">System Verification & Health</strong>
              <span className="text-brand-muted">Inspect live database connectivity and service statuses</span>
            </div>
            <Link
              to="/status"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-brand-primary text-white shadow-xs hover:bg-brand-deep transition-colors"
            >
              <span>View /status</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </Card>

      {/* Data Provenance Legend */}
      <DataProvenanceLegend />
    </div>
  );
}
