import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { CarePacketPreview } from '../../components/dashboard-preview/CarePacketPreview';
import { ReferralStageTracker } from '../../components/dashboard-preview/ReferralStageTracker';
import { 
  Heart, 
  AlertOctagon, 
  LogOut
} from 'lucide-react';

export function PatientDashboard() {
  const { profile, signOut } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Welcome & Patient Header */}
      <div className="bg-gradient-to-r from-brand-primary to-brand-deep text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Heart className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-lavender-light">
              Maternal Health Portal
            </span>
            <Badge variant="success" size="sm" className="bg-emerald-500/20 text-emerald-200 border-emerald-400/30">
              Verified Patient
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {profile?.full_name || 'Expectant Mother'}
          </h1>
          <p className="text-xs sm:text-sm text-brand-lavender max-w-xl leading-relaxed">
            Your unified maternal records, emergency handover packets, and active referral statuses are coordinated here.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="emergency"
            size="md"
            leftIcon={<AlertOctagon className="w-4 h-4" />}
            className="font-bold shadow-lg shadow-red-950/20"
            onClick={() => alert('Emergency Handover flow is scheduled for implementation in Phase 5.')}
          >
            Emergency Handover
          </Button>

          <Button
            variant="outline"
            size="md"
            onClick={signOut}
            leftIcon={<LogOut className="w-4 h-4" />}
            className="border-white/30 text-white hover:bg-white/10"
          >
            Sign Out
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white border-brand-lavender-light shadow-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-deep">
              Pregnancy Care Packet
            </span>
            <Badge variant="primary" size="sm">
              Phase 3 Ready
            </Badge>
          </div>
          <p className="text-xs text-brand-muted leading-relaxed">
            Antenatal visits, ultrasound findings, prescriptions, and daily check-ins with verifiable data provenance.
          </p>
          <div className="pt-2 text-xs font-semibold text-brand-primary">
            Connected to PostgreSQL RLS
          </div>
        </Card>

        <Card className="bg-white border-brand-lavender-light shadow-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-deep">
              Emergency Handover
            </span>
            <Badge variant="emergency" size="sm">
              Phase 5
            </Badge>
          </div>
          <p className="text-xs text-brand-muted leading-relaxed">
            One-touch immutable handover snapshot for ambulance paramedics and hospital triage reception.
          </p>
          <div className="pt-2 text-xs font-semibold text-brand-emergency">
            Consent-Guarded Sharing
          </div>
        </Card>

        <Card className="bg-white border-brand-lavender-light shadow-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-deep">
              Closed-Loop Referral
            </span>
            <Badge variant="success" size="sm">
              Phase 6
            </Badge>
          </div>
          <p className="text-xs text-brand-muted leading-relaxed">
            Real-time tracking across 6 stages from help requested to named follow-up assignment.
          </p>
          <div className="pt-2 text-xs font-semibold text-brand-success">
            Zero Lost In Transit
          </div>
        </Card>
      </div>

      {/* Interactive Care Packet & Referral Previews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6">
          <CarePacketPreview />
        </div>
        <div className="lg:col-span-6">
          <ReferralStageTracker />
        </div>
      </div>
    </div>
  );
}
