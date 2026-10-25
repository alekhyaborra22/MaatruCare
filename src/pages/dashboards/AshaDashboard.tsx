import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { AshaPatientAssignment, FollowUpTaskRecord } from '../../types';
import { getAssignedPatients, getAshaPendingTasks } from '../../services/ashaService';
import {
  Stethoscope,
  Users,
  CalendarCheck,
  Layers,
  ClipboardList,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  MapPin,
  RefreshCw
} from 'lucide-react';

export function AshaDashboard() {
  const { user, profile } = useAuth();

  const ashaWorkerId = user?.id || 'asha-worker-demo-001';
  const ashaName = profile?.full_name || 'Community ASHA Worker';

  const [patients, setPatients] = useState<AshaPatientAssignment[]>([]);
  const [tasks, setTasks] = useState<FollowUpTaskRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pts, tsk] = await Promise.all([
        getAssignedPatients(ashaWorkerId),
        getAshaPendingTasks(ashaWorkerId, ashaName),
      ]);
      setPatients(pts);
      setTasks(tsk);
    } catch (err) {
      console.error('Error loading ASHA dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [ashaWorkerId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <LoadingSpinner size="lg" />
        <p className="text-xs text-brand-muted">Loading community healthcare workspace...</p>
      </div>
    );
  }

  const acuteAlertPatients = patients.filter((p) => (p.high_risk_flags || []).length > 0);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-700 to-emerald-800 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Stethoscope className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">
              Grassroots Maternal Health Desk
            </span>
            <Badge variant="success" size="sm" className="bg-white/20 text-white border-white/30">
              Sector 4 Sub-Centre
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {profile?.full_name || 'Community Health Worker'}
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100 max-w-xl leading-relaxed flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" /> Assigned Community Population: 1,420 &bull; Sector Roster Active
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={loadData}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          className="border-white/30 text-white hover:bg-white/10 shrink-0"
        >
          Refresh Data
        </Button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white border-brand-lavender-light p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-brand-muted">
            <span className="text-xs font-bold uppercase">Assigned Mothers</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-brand-text">{patients.length}</p>
          <span className="text-[11px] text-brand-muted">Sector 4 sub-centre</span>
        </Card>

        <Card className="bg-white border-brand-lavender-light p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-brand-muted">
            <span className="text-xs font-bold uppercase">High Risk Alerts</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-black text-rose-600">{acuteAlertPatients.length}</p>
          <span className="text-[11px] text-rose-700 font-medium">Require home visit</span>
        </Card>

        <Card className="bg-white border-brand-lavender-light p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-brand-muted">
            <span className="text-xs font-bold uppercase">Follow-Up Tasks</span>
            <ClipboardList className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-amber-600">{tasks.length}</p>
          <span className="text-[11px] text-brand-muted">Hospital discharge mandates</span>
        </Card>

        <Card className="bg-white border-brand-lavender-light p-5 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-brand-muted">
            <span className="text-xs font-bold uppercase">Compliance</span>
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-2xl font-black text-teal-700">100%</p>
          <span className="text-[11px] text-brand-muted">Zero lost referrals</span>
        </Card>
      </div>

      {/* Acute Danger Sign Alert Stream if present */}
      {acuteAlertPatients.length > 0 && (
        <div className="p-6 rounded-3xl bg-rose-50 border border-rose-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-rose-900 font-bold text-sm">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <span>Priority Action: Danger Signs Detected in Sector</span>
            </div>
            <Link
              to="/asha/assigned"
              className="text-xs font-bold text-rose-700 hover:text-rose-900 inline-flex items-center gap-1"
            >
              <span>View Roster</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {acuteAlertPatients.slice(0, 2).map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-2xl bg-white border border-rose-200 shadow-2xs flex items-center justify-between"
              >
                <div>
                  <h4 className="font-bold text-xs text-rose-950">{p.patient_name}</h4>
                  <p className="text-[11px] text-rose-800">
                    Week {p.gestational_week} &bull; {p.assigned_sector} &bull; {p.high_risk_flags?.length || 0} risk flag(s)
                  </p>
                </div>
                <Link to="/asha/visits">
                  <Button variant="emergency" size="sm" className="font-bold text-xs py-1 px-3">
                    Visit Now
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Four Dedicated Work Desks */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base sm:text-lg font-bold text-brand-text">
            Community Healthcare Work Desks
          </h2>
          <span className="text-xs text-brand-muted">
            Organized workflows for grassroots maternal coordination
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Desk 1: Assigned Women */}
          <Link
            to="/asha/assigned"
            className="group p-6 bg-white rounded-3xl border border-brand-lavender-light hover:border-emerald-400 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Users className="w-6 h-6" />
              </div>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-brand-text group-hover:text-emerald-700 transition-colors">
                  Assigned Expectant Mothers
                </h3>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  {patients.length} Mothers
                </span>
              </div>
              <p className="text-xs text-brand-muted leading-relaxed">
                Roster of mothers in Sector 4. Monitor gestational ages, risk categories, and schedule antenatal visits.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-700">
              <span>Open Sector Roster</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Desk 2: Home Visits */}
          <Link
            to="/asha/visits"
            className="group p-6 bg-white rounded-3xl border border-brand-lavender-light hover:border-teal-400 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <CalendarCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-brand-text group-hover:text-teal-700 transition-colors">
                Antenatal Home Visits Desk
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed">
                Record blood pressure, maternal weight, fetal heart rates, fundal heights, and 6 danger signs during community rounds.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-teal-700">
              <span>Record Antenatal Check-in</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Desk 3: Referrals */}
          <Link
            to="/asha/referrals"
            className="group p-6 bg-white rounded-3xl border border-brand-lavender-light hover:border-purple-400 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-brand-text group-hover:text-purple-700 transition-colors">
                Emergency & Facility Referrals
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed">
                Initiate assisted hospital transfers, reserve triage beds in advance, and verify hospital acknowledgements.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-purple-700">
              <span>View Transfer Queue</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Desk 4: Follow-up Tasks */}
          <Link
            to="/asha/tasks"
            className="group p-6 bg-white rounded-3xl border border-brand-lavender-light hover:border-amber-400 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <ClipboardList className="w-6 h-6" />
              </div>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-brand-text group-hover:text-amber-700 transition-colors">
                  Post-Care Follow-up Tasks
                </h3>
                {tasks.length > 0 && (
                  <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                    {tasks.length} Due
                  </span>
                )}
              </div>
              <p className="text-xs text-brand-muted leading-relaxed">
                Mandatory follow-up actions assigned by hospital coordinators upon patient discharge to enforce closed-loop accountability.
              </p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-amber-700">
              <span>Open Follow-Up Tasks</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
