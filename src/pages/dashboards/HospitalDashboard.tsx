import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { ReferralStageTracker } from '../../components/dashboard-preview/ReferralStageTracker';
import { 
  Building2, 
  Bed, 
  Clock, 
  AlertOctagon, 
  LogOut, 
  Activity, 
  FileCheck2
} from 'lucide-react';

export function HospitalDashboard() {
  const { profile, signOut } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-brand-deep to-[#2d1b54] text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Building2 className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-lavender-light">
              Facility Triage & Referral Desk
            </span>
            <Badge variant="success" size="sm" className="bg-emerald-500/20 text-emerald-200 border-emerald-400/30">
              Coordinator Authorized
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            District Hospital Triage: {profile?.full_name || 'Coordinator'}
          </h1>
          <p className="text-xs sm:text-sm text-brand-lavender max-w-xl leading-relaxed">
            Maternity High Dependency Unit &bull; Pre-arrival clinical packets &bull; 6-stage closed-loop accountability
          </p>
        </div>

        <div className="flex items-center gap-3">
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

      {/* Facility Triage Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-white border-brand-lavender-light p-6 shadow-card space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-brand-muted">Incoming En Route</span>
            <AlertOctagon className="w-4 h-4 text-brand-emergency" />
          </div>
          <div className="text-2xl font-extrabold text-brand-emergency">1 Ambulance</div>
          <p className="text-xs text-brand-muted">ETA: ~12m &bull; Blood O+ ready</p>
        </Card>

        <Card className="bg-white border-brand-lavender-light p-6 shadow-card space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-brand-muted">Pending Arrival Entry</span>
            <Clock className="w-4 h-4 text-brand-warning" />
          </div>
          <div className="text-2xl font-extrabold text-brand-warning">1 Referral</div>
          <p className="text-xs text-brand-muted">Triage Bay 2 allocated</p>
        </Card>

        <Card className="bg-white border-brand-lavender-light p-6 shadow-card space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-brand-muted">Follow-up Locks Today</span>
            <FileCheck2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-600">4 Closed</div>
          <p className="text-xs text-brand-muted">Named ANM & doctor recorded</p>
        </Card>

        <Card className="bg-white border-brand-lavender-light p-6 shadow-card space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-brand-muted">Maternity Beds Free</span>
            <Bed className="w-4 h-4 text-brand-primary" />
          </div>
          <div className="text-2xl font-extrabold text-brand-primary">6 / 20</div>
          <p className="text-xs text-brand-muted">HDU: 2 available</p>
        </Card>
      </div>

      {/* Referral Tracking Coordination */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-brand-deep flex items-center gap-2">
            <Activity className="w-5 h-5 text-brand-primary" />
            Triage Referral Lifecycle (Stage 1 to 6)
          </h2>
          <Badge variant="demo" size="sm">
            Phase 6 Full Coordination Engine
          </Badge>
        </div>
        <ReferralStageTracker />
      </div>
    </div>
  );
}
