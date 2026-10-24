import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { 
  Clock, 
  ShieldAlert, 
  LogOut, 
  RefreshCw, 
  Building2, 
  Stethoscope 
} from 'lucide-react';

export function PendingApprovalPage() {
  const { profile, signOut, refreshProfile } = useAuth();

  const roleLabels: Record<string, string> = {
    asha_worker: 'ASHA / ANM Healthcare Worker',
    hospital_coordinator: 'Hospital Facility Coordinator',
    pregnant_woman: 'Pregnant Mother',
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-lg w-full space-y-6">
        <Card className="border-brand-lavender-light shadow-card bg-white p-6 sm:p-8 space-y-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-brand-warning flex items-center justify-center mx-auto border border-amber-200">
            <Clock className="w-8 h-8 stroke-[2.2] animate-pulse" />
          </div>

          <div className="space-y-2">
            <Badge variant="warning" size="md">
              PENDING VERIFICATION
            </Badge>
            <h1 className="text-2xl font-extrabold text-brand-text">
              Staff Account Awaiting Approval
            </h1>
            <p className="text-xs text-brand-muted max-w-md mx-auto leading-relaxed">
              Your registration as an institutional healthcare worker has been recorded and is currently in the verification queue.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-brand-lavender/50 border border-brand-lavender-light text-left space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-brand-lavender pb-2">
              <span className="text-brand-muted">Registered Name</span>
              <span className="font-bold text-brand-deep">{profile?.full_name || 'Healthcare Worker'}</span>
            </div>
            <div className="flex items-center justify-between border-b border-brand-lavender pb-2">
              <span className="text-brand-muted">Requested Role</span>
              <span className="font-semibold text-brand-text flex items-center gap-1.5">
                {profile?.role === 'asha_worker' ? (
                  <Stethoscope className="w-3.5 h-3.5 text-brand-primary" />
                ) : (
                  <Building2 className="w-3.5 h-3.5 text-brand-primary" />
                )}
                {roleLabels[profile?.role || 'asha_worker']}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-brand-muted">Authorization Status</span>
              <span className="font-bold text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded">
                Pending Institutional Review
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-50/70 border border-brand-primary/20 text-xs text-left flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
            <p className="text-brand-text leading-relaxed">
              <strong>Zero-Trust Clinical Protection:</strong> To safeguard patient medical confidentiality and prevent unauthorized access, staff accounts remain locked until a district administrator or facility superintendent completes verification.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={refreshProfile}
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              className="w-full sm:w-auto"
            >
              Check Approval Status
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={signOut}
              leftIcon={<LogOut className="w-3.5 h-3.5" />}
              className="w-full sm:w-auto text-brand-muted hover:text-brand-emergency"
            >
              Sign Out
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
