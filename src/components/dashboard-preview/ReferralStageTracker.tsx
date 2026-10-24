import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { 
  CheckCircle2, 
  Clock, 
  UserCheck, 
  FileCheck2, 
  ShieldAlert
} from 'lucide-react';
import { ReferralStageDetail } from '../../types';

const INITIAL_STAGES: ReferralStageDetail[] = [
  {
    id: 1,
    name: 'Help Requested',
    label: '1. Help Requested',
    description: 'ASHA worker triggered urgent transfer packet for high BP & severe headache.',
    defaultActor: 'Sunita Devi (ASHA Worker #104)',
    status: 'completed',
    timestamp: '14:20 IST',
    notes: 'Transport arranged via Janani Express auto-dialler',
  },
  {
    id: 2,
    name: 'Hospital Acknowledged',
    label: '2. Hospital Acknowledged',
    description: 'Tertiary OBGYN triage coordinator accepted incoming packet & prepared bay.',
    defaultActor: 'Dr. Priya Nair (District Hospital Triage)',
    status: 'completed',
    timestamp: '14:24 IST (+4m)',
    notes: 'Maternity High Dependency Unit Bay 2 notified',
  },
  {
    id: 3,
    name: 'Patient Contacted',
    label: '3. Patient Contacted',
    description: 'On-duty nurse reached accompanying family in transit to confirm ETA & status.',
    defaultActor: 'Staff Nurse Anjali Verma',
    status: 'completed',
    timestamp: '14:31 IST (+7m)',
    notes: 'En route, ETA 12 minutes, patient resting on left lateral',
  },
  {
    id: 4,
    name: 'Arrival Recorded',
    label: '4. Arrival Recorded',
    description: 'Emergency gate security and triage nurse confirmed patient in-person entry.',
    defaultActor: 'Triage Desk Sister Geeta',
    status: 'completed',
    timestamp: '14:48 IST (+17m)',
    notes: 'Wheelchair handover directly into Labor Room Bay 2',
  },
  {
    id: 5,
    name: 'Care Status Updated',
    label: '5. Care Status Updated',
    description: 'Clinical evaluation recorded; IV labetalol administered; vitals stabilizing.',
    defaultActor: 'Dr. M. K. Kulkarni (Senior Consultant)',
    status: 'completed',
    timestamp: '15:15 IST (+27m)',
    notes: 'Fetal heart sound normal (142 bpm), BP dropped to 130/85',
  },
  {
    id: 6,
    name: 'Follow-up Assigned',
    label: '6. Follow-up Assigned',
    description: 'Mandatory follow-up owner recorded. Referral closed loop completed.',
    defaultActor: 'Assigned: ANM Sunita Devi & PHC Dr. Rao',
    status: 'current',
    timestamp: '16:00 IST (Active)',
    notes: 'Post-discharge 48h home visit scheduled + weekly BP monitoring',
    owner: 'Sunita Devi (ASHA) & Dr. Priya Nair (Hospital)',
  },
];

export function ReferralStageTracker() {
  const [activeStageId, setActiveStageId] = useState<number>(6);
  const selectedStage = INITIAL_STAGES.find((s) => s.id === activeStageId) || INITIAL_STAGES[0];

  return (
    <Card className="border-brand-lavender-light shadow-card bg-white">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-brand-lavender/60">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-primary animate-pulse" />
              Active Referral Journey #REF-8821
            </CardTitle>
            <Badge variant="demo" size="sm">
              ILLUSTRATIVE DEMO DATA
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-brand-muted">
            Six-Stage Closed-Loop Protocol — Never leaves a pregnant mother at an alert.
          </p>
        </div>

        <div className="mt-2 sm:mt-0 flex items-center gap-2 text-xs font-medium text-brand-deep bg-brand-lavender px-3 py-1.5 rounded-lg border border-brand-lavender-light">
          <Clock className="w-3.5 h-3.5 text-brand-primary" />
          <span>Total Elapsed: 1h 40m</span>
        </div>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
        {/* Six Stages Progress Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {INITIAL_STAGES.map((stage) => {
            const isSelected = stage.id === activeStageId;
            const isCompleted = stage.status === 'completed';
            const isCurrent = stage.status === 'current';

            return (
              <button
                key={stage.id}
                onClick={() => setActiveStageId(stage.id)}
                className={`flex flex-col p-3 text-left rounded-xl border transition-all text-xs relative ${
                  isSelected
                    ? 'border-brand-primary bg-brand-lavender/50 shadow-sm ring-1 ring-brand-primary/20'
                    : 'border-brand-lavender-light hover:border-brand-primary/40 bg-white hover:bg-brand-lavender/20'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] ${
                      isCompleted
                        ? 'bg-emerald-100 text-brand-success'
                        : isCurrent
                        ? 'bg-brand-primary text-white animate-pulse'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" /> : stage.id}
                  </span>
                  <span className="text-[10px] text-brand-muted font-mono">{stage.timestamp?.split(' ')[0]}</span>
                </div>

                <div className="font-semibold text-brand-text leading-tight mb-1">
                  {stage.name}
                </div>

                <div className="text-[11px] text-brand-muted truncate">
                  {stage.defaultActor.split(' ')[0]}...
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Stage Deep-Dive Card */}
        <div className="p-4 sm:p-5 rounded-2xl bg-brand-lavender/40 border border-brand-lavender-light space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-brand-lavender-light/80 pb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-primary bg-white px-2.5 py-1 rounded-md border border-brand-lavender-light">
                Stage {selectedStage.id} of 6
              </span>
              <h4 className="font-bold text-brand-deep text-base">
                {selectedStage.name}
              </h4>
            </div>

            <Badge
              variant={selectedStage.status === 'completed' ? 'success' : 'primary'}
              size="sm"
            >
              {selectedStage.status === 'completed' ? 'Verified & Timestamped' : 'Awaiting Final Sign-Off'}
            </Badge>
          </div>

          <p className="text-sm text-brand-text leading-relaxed">
            {selectedStage.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
            <div className="p-2.5 rounded-xl bg-white border border-brand-lavender-light flex items-start gap-2.5">
              <UserCheck className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
              <div>
                <span className="text-brand-muted block font-medium">Responsible Actor</span>
                <span className="font-semibold text-brand-text">{selectedStage.defaultActor}</span>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-white border border-brand-lavender-light flex items-start gap-2.5">
              <FileCheck2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-brand-muted block font-medium">Logged Clinical Action</span>
                <span className="font-medium text-brand-text">{selectedStage.notes}</span>
              </div>
            </div>
          </div>

          {selectedStage.id === 6 && (
            <div className="p-3 rounded-xl bg-purple-50/80 border border-brand-primary/30 flex items-start gap-3 mt-2 text-xs">
              <ShieldAlert className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-brand-deep">
                  Closed-Loop Rule Enforced
                </p>
                <p className="text-brand-text text-xs leading-relaxed">
                  MaatruCare prevents closing this referral until a named follow-up owner (<strong>{selectedStage.owner}</strong>) is permanently logged in the audit trail.
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
