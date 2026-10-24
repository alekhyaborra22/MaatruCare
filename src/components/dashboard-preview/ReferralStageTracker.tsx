import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { 
  CheckCircle2, 
  Clock, 
  UserCheck, 
  FileCheck2, 
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { ReferralRecord, ReferralEventRecord, ReferralStageKey } from '../../types';
import { STAGE_SEQUENCE } from '../../services/referralService';

export interface ReferralStageTrackerProps {
  referral?: ReferralRecord | null;
  events?: ReferralEventRecord[];
  onRefresh?: () => void;
}

interface DisplayStage {
  id: number;
  stageKey: ReferralStageKey;
  name: string;
  description: string;
  defaultActor: string;
  status: 'completed' | 'current' | 'pending';
  timestamp?: string;
  notes?: string;
  owner?: string;
}

const DEMO_STAGES: DisplayStage[] = [
  {
    id: 1,
    stageKey: 'help_requested',
    name: 'Help Requested',
    description: 'ASHA worker triggered urgent transfer packet for high BP & severe headache.',
    defaultActor: 'Sunita Devi (ASHA Worker #104)',
    status: 'completed',
    timestamp: '14:20 IST',
    notes: 'Transport arranged via Janani Express auto-dialler',
  },
  {
    id: 2,
    stageKey: 'hospital_acknowledged',
    name: 'Hospital Acknowledged',
    description: 'Tertiary OBGYN triage coordinator accepted incoming packet & prepared bay.',
    defaultActor: 'Dr. Priya Nair (District Hospital Triage)',
    status: 'completed',
    timestamp: '14:24 IST (+4m)',
    notes: 'Maternity High Dependency Unit Bay 2 notified',
  },
  {
    id: 3,
    stageKey: 'patient_contacted',
    name: 'Patient Contacted',
    description: 'On-duty nurse reached accompanying family in transit to confirm ETA & status.',
    defaultActor: 'Staff Nurse Anjali Verma',
    status: 'completed',
    timestamp: '14:31 IST (+7m)',
    notes: 'En route, ETA 12 minutes, patient resting on left lateral',
  },
  {
    id: 4,
    stageKey: 'arrival_recorded',
    name: 'Arrival Recorded',
    description: 'Emergency gate security and triage nurse confirmed patient in-person entry.',
    defaultActor: 'Triage Desk Sister Geeta',
    status: 'completed',
    timestamp: '14:48 IST (+17m)',
    notes: 'Wheelchair handover directly into Labor Room Bay 2',
  },
  {
    id: 5,
    stageKey: 'care_status_updated',
    name: 'Care Status Updated',
    description: 'Clinical evaluation recorded; IV labetalol administered; vitals stabilizing.',
    defaultActor: 'Dr. M. K. Kulkarni (Senior Consultant)',
    status: 'completed',
    timestamp: '15:15 IST (+27m)',
    notes: 'Fetal heart sound normal (142 bpm), BP dropped to 130/85',
  },
  {
    id: 6,
    stageKey: 'follow_up_assigned',
    name: 'Follow-up Assigned',
    description: 'Mandatory follow-up owner recorded. Referral closed loop completed.',
    defaultActor: 'Assigned: ANM Sunita Devi & PHC Dr. Rao',
    status: 'current',
    timestamp: '16:00 IST (Active)',
    notes: 'Post-discharge 48h home visit scheduled + weekly BP monitoring',
    owner: 'Sunita Devi (ASHA) & Dr. Priya Nair (Hospital)',
  },
];

const STAGE_META: Record<ReferralStageKey, { id: number; name: string; defaultDesc: string }> = {
  help_requested: {
    id: 1,
    name: 'Help Requested',
    defaultDesc: 'Emergency referral initiated with vital care packet metrics and triage priority.',
  },
  hospital_acknowledged: {
    id: 2,
    name: 'Hospital Acknowledged',
    defaultDesc: 'Authorized receiving hospital accepted referral and reserved triage bay.',
  },
  patient_contacted: {
    id: 3,
    name: 'Patient Contacted',
    defaultDesc: 'Hospital triage team contacted patient or escort en route to verify ETA & vitals.',
  },
  arrival_recorded: {
    id: 4,
    name: 'Arrival Recorded',
    defaultDesc: 'Physical patient arrival verified at facility gate and admitted into labor ward.',
  },
  care_status_updated: {
    id: 5,
    name: 'Care Status Updated',
    defaultDesc: 'Clinical evaluation recorded with active treatment plan and maternal vitals.',
  },
  follow_up_assigned: {
    id: 6,
    name: 'Follow-up Assigned',
    defaultDesc: 'Mandatory named follow-up owner recorded. Closed-loop referral finalized.',
  },
};

export function ReferralStageTracker({ referral, events }: ReferralStageTrackerProps) {
  // If real referral is provided, compute stages dynamically
  let displayStages: DisplayStage[] = DEMO_STAGES;

  if (referral) {
    const currentIndex = STAGE_SEQUENCE.indexOf(referral.current_stage);

    displayStages = STAGE_SEQUENCE.map((stageKey, idx) => {
      const meta = STAGE_META[stageKey];
      const matchingEvent = events?.find((e) => e.stage === stageKey);

      let status: 'completed' | 'current' | 'pending' = 'pending';
      if (idx < currentIndex) {
        status = 'completed';
      } else if (idx === currentIndex) {
        status = referral.is_closed ? 'completed' : 'current';
      }

      let timestamp = matchingEvent
        ? new Date(matchingEvent.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : undefined;

      let defaultActor = matchingEvent?.actor_name || (idx <= currentIndex ? 'Care Team' : 'Pending Action');
      let notes = matchingEvent?.notes || meta.defaultDesc;

      return {
        id: meta.id,
        stageKey,
        name: meta.name,
        description: meta.defaultDesc,
        defaultActor,
        status,
        timestamp,
        notes,
        owner: referral.assigned_follow_up_name || undefined,
      };
    });
  }

  // Active highlighted stage
  const defaultHighlightId = referral
    ? (STAGE_SEQUENCE.indexOf(referral.current_stage) + 1)
    : 6;

  const [activeStageId, setActiveStageId] = useState<number>(defaultHighlightId);

  // Keep active stage valid if stages change
  const selectedStage = displayStages.find((s) => s.id === activeStageId) || displayStages[0];

  return (
    <Card className="border-brand-lavender-light shadow-card bg-white">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-brand-lavender/60">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${referral?.is_closed ? 'bg-emerald-500' : 'bg-brand-primary animate-pulse'}`} />
              {referral ? (
                <span>Active Referral Journey #{referral.id.slice(0, 10)}</span>
              ) : (
                <span>Active Referral Journey #REF-8821</span>
              )}
            </CardTitle>
            {!referral ? (
              <Badge variant="demo" size="sm">
                ILLUSTRATIVE DEMO DATA
              </Badge>
            ) : referral.is_closed ? (
              <Badge variant="success" size="sm">
                CLOSED LOOP VERIFIED
              </Badge>
            ) : (
              <Badge variant="emergency" size="sm">
                IN PROGRESS &bull; STAGE {STAGE_SEQUENCE.indexOf(referral.current_stage) + 1}/6
              </Badge>
            )}
          </div>
          <p className="text-xs sm:text-sm text-brand-muted">
            {referral
              ? `Target Facility: ${referral.facility_name || 'District Hospital'} &bull; Priority: ${referral.triage_priority.toUpperCase()}`
              : 'Six-Stage Closed-Loop Protocol — Never leaves a pregnant mother at an alert.'}
          </p>
        </div>

        <div className="mt-2 sm:mt-0 flex items-center gap-2 text-xs font-medium text-brand-deep bg-brand-lavender px-3 py-1.5 rounded-lg border border-brand-lavender-light">
          <Clock className="w-3.5 h-3.5 text-brand-primary" />
          <span>
            {referral
              ? `Initiated ${new Date(referral.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })} at ${new Date(referral.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
              : 'Total Elapsed: 1h 40m'}
          </span>
        </div>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
        {/* Six Stages Progress Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {displayStages.map((stage) => {
            const isSelected = stage.id === selectedStage.id;
            const isCompleted = stage.status === 'completed';
            const isCurrent = stage.status === 'current';

            return (
              <button
                key={stage.id}
                type="button"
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
                  {stage.timestamp && (
                    <span className="text-[10px] text-brand-muted font-mono">{stage.timestamp}</span>
                  )}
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
              variant={
                selectedStage.status === 'completed'
                  ? 'success'
                  : selectedStage.status === 'current'
                  ? 'emergency'
                  : 'neutral'
              }
              size="sm"
            >
              {selectedStage.status === 'completed'
                ? 'Verified & Timestamped'
                : selectedStage.status === 'current'
                ? 'Currently Active Stage'
                : 'Awaiting Prior Stages'}
            </Badge>
          </div>

          <p className="text-sm text-brand-text leading-relaxed">
            {selectedStage.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
            <div className="p-2.5 rounded-xl bg-white border border-brand-lavender-light flex items-start gap-2.5">
              <UserCheck className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
              <div>
                <span className="text-brand-muted block font-medium">Logged Actor</span>
                <span className="font-semibold text-brand-text">{selectedStage.defaultActor}</span>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-white border border-brand-lavender-light flex items-start gap-2.5">
              <FileCheck2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-brand-muted block font-medium">Recorded Clinical Log</span>
                <span className="font-medium text-brand-text">{selectedStage.notes || 'Pending'}</span>
              </div>
            </div>
          </div>

          {selectedStage.id === 6 && (
            <div className="p-3.5 rounded-xl bg-purple-50/90 border border-brand-primary/30 flex items-start gap-3 mt-2 text-xs">
              <ShieldAlert className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-brand-deep flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
                  Closed-Loop Governance Rule Enforced
                </p>
                <p className="text-brand-text text-xs leading-relaxed">
                  MaatruCare prevents closing this referral until a named follow-up owner
                  {selectedStage.owner ? (
                    <> (<strong>{selectedStage.owner}</strong>)</>
                  ) : (
                    ' and required action'
                  )}{' '}
                  is permanently logged in the audit trail.
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
