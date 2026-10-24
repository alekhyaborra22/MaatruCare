import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { ReferralStageTracker } from '../../components/dashboard-preview/ReferralStageTracker';
import { 
  Stethoscope, 
  Users, 
  Calendar, 
  LogOut, 
  Activity, 
  MapPin
} from 'lucide-react';

export function AshaDashboard() {
  const { profile, signOut } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-brand-primary to-brand-deep text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Stethoscope className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-lavender-light">
              Grassroots Health Portal
            </span>
            <Badge variant="success" size="sm" className="bg-emerald-500/20 text-emerald-200 border-emerald-400/30">
              Authorized ASHA / ANM
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Worker Workspace: {profile?.full_name || 'Community Health Worker'}
          </h1>
          <p className="text-xs sm:text-sm text-brand-lavender max-w-xl leading-relaxed flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" /> Sector 4 Sub-Centre &bull; Assigned Population: 1,420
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

      {/* Roster & Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white border-brand-lavender-light p-6 shadow-card space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-brand-muted">Assigned Expectant Mothers</span>
            <Users className="w-4 h-4 text-brand-primary" />
          </div>
          <div className="text-2xl font-extrabold text-brand-deep">14 Mothers</div>
          <p className="text-xs text-brand-muted">Active in second & third trimesters</p>
        </Card>

        <Card className="bg-white border-brand-lavender-light p-6 shadow-card space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-brand-muted">Home Visits Due (48h)</span>
            <Calendar className="w-4 h-4 text-brand-warning" />
          </div>
          <div className="text-2xl font-extrabold text-brand-warning">3 Scheduled</div>
          <p className="text-xs text-brand-muted">2 BP monitoring, 1 post-discharge check</p>
        </Card>

        <Card className="bg-white border-brand-lavender-light p-6 shadow-card space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-brand-muted">Assisted Referrals Active</span>
            <Activity className="w-4 h-4 text-brand-primary" />
          </div>
          <div className="text-2xl font-extrabold text-brand-primary">1 Active</div>
          <p className="text-xs text-brand-muted">Tracked under 6-stage closed loop</p>
        </Card>
      </div>

      {/* Referral Tracking Workflow */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-brand-deep flex items-center gap-2">
            <Activity className="w-5 h-5 text-brand-primary" />
            Live Referral Coordination
          </h2>
          <Badge variant="demo" size="sm">
            Phase 8 Full Workspace Integration
          </Badge>
        </div>
        <ReferralStageTracker />
      </div>
    </div>
  );
}
