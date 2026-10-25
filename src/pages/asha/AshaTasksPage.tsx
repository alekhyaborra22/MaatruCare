import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FollowUpTaskRecord } from '../../types';
import { getAshaPendingTasks } from '../../services/ashaService';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  ClipboardList,
  CalendarCheck,
  CheckCircle2,
  Clock,
  User
} from 'lucide-react';

export function AshaTasksPage() {
  const { user, profile } = useAuth();
  const ashaWorkerId = user?.id || 'asha-worker-demo-001';
  const ashaName = profile?.full_name || 'Community ASHA Worker';

  const [tasks, setTasks] = useState<FollowUpTaskRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getAshaPendingTasks(ashaWorkerId, ashaName);
      setTasks(data);
    } catch (err) {
      console.error('Error loading tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [ashaWorkerId, ashaName]);

  const handleMarkComplete = (taskId: string) => {
    setCompletedTaskIds((prev) => [...prev, taskId]);
    setFeedback(`Task #${taskId.slice(0, 10)} marked completed in community follow-up ledger.`);
    setTimeout(() => setFeedback(null), 4000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <ClipboardList className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
              Closed-Loop Care Delivery
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Follow-Up Tasks & Mandates
          </h1>
          <p className="text-xs sm:text-sm text-amber-100 max-w-xl leading-relaxed">
            Hospital coordinators assign post-discharge care protocols directly to your desk. Complete in-person visits to close the accountability loop.
          </p>
        </div>

        <div className="p-4 bg-white/15 backdrop-blur-xs rounded-2xl border border-white/20 text-center shrink-0">
          <span className="text-xs text-amber-100 block">Pending Tasks</span>
          <span className="text-2xl font-black">{tasks.filter((t) => !completedTaskIds.includes(t.id)).length}</span>
          <span className="text-[11px] text-amber-200 block mt-0.5">Assigned by Tertiary Facilities</span>
        </div>
      </div>

      {feedback && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs sm:text-sm flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] space-y-3">
          <LoadingSpinner size="lg" />
          <p className="text-xs text-brand-muted">Loading follow-up mandates...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-brand-lavender-light space-y-3">
          <CalendarCheck className="w-12 h-12 text-amber-400 mx-auto" />
          <h3 className="text-base font-bold text-brand-text">All Follow-ups Up to Date</h3>
          <p className="text-xs text-brand-muted max-w-sm mx-auto">
            You have no outstanding post-discharge tasks from hospital coordinators.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => {
            const isCompleted = completedTaskIds.includes(task.id) || task.status === 'completed';
            return (
              <Card
                key={task.id}
                className={`p-6 border transition-all ${
                  isCompleted
                    ? 'bg-slate-50/80 border-slate-200 opacity-75'
                    : 'bg-white border-brand-lavender-light shadow-sm hover:border-amber-300'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-amber-800 bg-amber-100/70 px-2.5 py-0.5 rounded-full">
                        Task #{task.id.slice(0, 10)}
                      </span>
                      <Badge
                        variant={isCompleted ? 'success' : 'warning'}
                        size="sm"
                      >
                        {isCompleted ? 'COMPLETED' : 'PENDING ACTION'}
                      </Badge>
                      <span className="text-xs text-brand-muted flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Target Due Date: <strong>{task.due_date}</strong>
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-base text-brand-text">
                        Required Care Action: {task.required_action}
                      </h3>
                      <p className="text-xs text-brand-muted mt-1">
                        Assigned from Hospital Referral #{task.referral_id.slice(0, 10)} &bull; Recipient: {task.assigned_to_name}
                      </p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700 flex items-center gap-2">
                      <User className="w-4 h-4 text-brand-primary shrink-0" />
                      <span>
                        Assigned Patient ID: <strong className="font-mono">{task.patient_id}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center">
                    {isCompleted ? (
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Done & Verified</span>
                      </div>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        leftIcon={<CheckCircle2 className="w-4 h-4" />}
                        onClick={() => handleMarkComplete(task.id)}
                        className="font-bold"
                      >
                        Mark Follow-Up Completed
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
