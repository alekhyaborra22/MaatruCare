import { useState } from 'react';
import { ReferralStageTracker } from './ReferralStageTracker';
import { CarePacketPreview } from './CarePacketPreview';
import { Card, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { 
  Layers, 
  FileText, 
  AlertOctagon, 
  CheckCircle2, 
  ShieldAlert, 
  Send, 
  PhoneCall, 
  Clock, 
  UserCheck 
} from 'lucide-react';

export function DashboardPreview() {
  const [activeTab, setActiveTab] = useState<'referral' | 'packet' | 'handover'>('referral');

  return (
    <div id="preview" className="space-y-6">
      {/* Top Banner & Tab Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-3 sm:p-4 rounded-2xl border border-brand-lavender-light shadow-card">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setActiveTab('referral')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'referral'
                ? 'bg-brand-primary text-white shadow-sm'
                : 'text-brand-muted hover:text-brand-text hover:bg-brand-lavender'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>6-Stage Referral Loop</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </button>

          <button
            onClick={() => setActiveTab('packet')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'packet'
                ? 'bg-brand-primary text-white shadow-sm'
                : 'text-brand-muted hover:text-brand-text hover:bg-brand-lavender'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Pregnancy Care Packet</span>
          </button>

          <button
            onClick={() => setActiveTab('handover')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'handover'
                ? 'bg-brand-primary text-white shadow-sm'
                : 'text-brand-muted hover:text-brand-text hover:bg-brand-lavender'
            }`}
          >
            <AlertOctagon className="w-4 h-4" />
            <span>Emergency Handover Preview</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
          <Badge variant="demo" size="md">
            ILLUSTRATIVE DEMO COMPONENTS
          </Badge>
        </div>
      </div>

      {/* Interactive Tab Contents */}
      {activeTab === 'referral' && (
        <div className="space-y-4">
          <ReferralStageTracker />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-white border border-brand-lavender-light shadow-sm flex items-start gap-3">
              <span className="w-7 h-7 rounded-lg bg-emerald-100 text-brand-success flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </span>
              <div>
                <strong className="text-brand-text block mb-0.5">Zero Lost Referrals</strong>
                <span className="text-brand-muted">Tracks patient across transit until in-hospital triage entry is verified.</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-brand-lavender-light shadow-sm flex items-start gap-3">
              <span className="w-7 h-7 rounded-lg bg-brand-lavender text-brand-primary flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </span>
              <div>
                <strong className="text-brand-text block mb-0.5">SLA Clock Integration</strong>
                <span className="text-brand-muted">Monitors acknowledgement and contact latency to trigger escalations if stalled.</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-brand-lavender-light shadow-sm flex items-start gap-3">
              <span className="w-7 h-7 rounded-lg bg-purple-100 text-brand-deep flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4" />
              </span>
              <div>
                <strong className="text-brand-text block mb-0.5">Mandatory Follow-Up Owner</strong>
                <span className="text-brand-muted">A referral cannot be closed until a designated clinician or ANM is assigned.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'packet' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8">
            <CarePacketPreview />
          </div>
          <div className="lg:col-span-4 space-y-4">
            <Card className="bg-white border-brand-lavender-light shadow-card p-5">
              <CardTitle className="text-base text-brand-deep mb-2 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-brand-primary" />
                Data Provenance Standards
              </CardTitle>
              <p className="text-xs text-brand-muted mb-4 leading-relaxed">
                In MaatruCare, medical values are never blended blindly. Every clinical field displays its verified origin:
              </p>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 border border-emerald-200">
                  <span className="font-semibold text-emerald-950">Patient-confirmed</span>
                  <span className="text-[11px] text-emerald-700">Verified by mother</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-purple-50 border border-purple-200">
                  <span className="font-semibold text-purple-950">AI-extracted</span>
                  <span className="text-[11px] text-brand-primary">Document page cited</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-amber-50 border border-amber-200">
                  <span className="font-semibold text-amber-950">Uncertain</span>
                  <span className="text-[11px] text-amber-700">Requires clinician sign-off</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="font-semibold text-slate-800">Missing</span>
                  <span className="text-[11px] text-slate-500">Explicitly flagged</span>
                </div>
              </div>
            </Card>

            <Card className="bg-gradient-to-br from-brand-primary to-brand-deep text-white p-5 border-none shadow-md">
              <h4 className="font-bold text-sm mb-1.5 flex items-center gap-2">
                <Send className="w-4 h-4 text-brand-lavender-light" />
                One-Click Handover Readiness
              </h4>
              <p className="text-xs text-brand-lavender/90 leading-relaxed mb-3">
                When labor starts or danger symptoms arise, the Care Packet instantly generates a consent-verified Handover snapshot for incoming ambulances and triage.
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="w-full text-xs font-semibold justify-center"
                onClick={() => setActiveTab('handover')}
              >
                View Handover Snapshot
              </Button>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'handover' && (
        <Card className="border-brand-lavender-light shadow-card bg-white p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-lavender pb-4">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg text-brand-text">
                  Emergency Handover Packet #EHP-2026-901
                </CardTitle>
                <Badge variant="emergency" size="sm">
                  CRITICAL HANDOVER
                </Badge>
              </div>
              <p className="text-xs text-brand-muted mt-1">
                Immutable snapshot generated for District Tertiary Hospital triage desk.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="demo" size="sm">
                ILLUSTRATIVE DEMO
              </Badge>
              <span className="text-xs font-mono text-brand-deep bg-brand-lavender px-2.5 py-1 rounded-md border border-brand-lavender-light">
                Created: 14:20 IST
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-red-50/70 border border-red-200 space-y-2">
              <span className="font-bold text-red-950 uppercase tracking-wider text-[10px] block">
                Primary Danger Flags
              </span>
              <ul className="space-y-1 text-brand-text font-medium list-disc list-inside">
                <li>Severe persistent headache & visual blurring</li>
                <li>Blood Pressure: 158/98 mmHg (Elevated)</li>
                <li>Gestational Age: 28 Weeks 4 Days</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-purple-50/70 border border-brand-lavender-light space-y-2">
              <span className="font-bold text-brand-deep uppercase tracking-wider text-[10px] block">
                Vital Clinical Safeguards
              </span>
              <ul className="space-y-1 text-brand-text font-medium list-disc list-inside">
                <li>Blood Group: O+ (Rh Positive)</li>
                <li>Severe Allergy: Penicillin / Cephalosporins</li>
                <li>Current Rx: Labetalol 100mg PO started</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
              <span className="font-bold text-emerald-950 uppercase tracking-wider text-[10px] block">
                Consent & Routing Verification
              </span>
              <ul className="space-y-1 text-slate-800 font-medium list-disc list-inside">
                <li>Patient consent granted for emergency facility</li>
                <li>ASHA Worker in transit: Sunita Devi</li>
                <li>Designated Facility: District Civil Hospital</li>
              </ul>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-brand-lavender/50 border border-brand-lavender-light flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-deep text-white flex items-center justify-center shrink-0">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <strong className="text-brand-text block text-sm">Emergency Dialler & Direct Ambulance Link</strong>
                <span className="text-brand-muted">Triggers native phone dialler with pre-configured Janani Shishu Suraksha helpline (108/102).</span>
              </div>
            </div>

            <Button
              variant="emergency"
              size="md"
              leftIcon={<PhoneCall className="w-4 h-4" />}
              className="shrink-0 font-bold"
              onClick={() => alert('Simulated emergency dialler action: In live operation, this triggers native dialler to configured local helpline.')}
            >
              Simulate Emergency Dialler
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

