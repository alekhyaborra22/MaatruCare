import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AshaPatientAssignment, AshaVisitCheckinParams } from '../../types';
import { getAssignedPatients, recordAshaVisitCheckin } from '../../services/ashaService';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  Users,
  Search,
  Phone,
  AlertTriangle,
  Stethoscope,
  CheckCircle2,
  X
} from 'lucide-react';

export function AshaAssignedPage() {
  const { user } = useAuth();
  const ashaWorkerId = user?.id || 'asha-worker-demo-001';

  const [patients, setPatients] = useState<AshaPatientAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState<'all' | 'high_risk' | 'normal'>('all');

  // Home Visit Modal
  const [selectedPatientForVisit, setSelectedPatientForVisit] = useState<AshaPatientAssignment | null>(null);
  const [systolic, setSystolic] = useState('120');
  const [diastolic, setDiastolic] = useState('80');
  const [weight, setWeight] = useState('58');
  const [fhr, setFhr] = useState('140');
  const [fundalHeight, setFundalHeight] = useState('28');
  const [dangerSigns, setDangerSigns] = useState<string[]>([]);
  const [visitNotes, setVisitNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const DANGER_SIGNS_LIST = [
    'Severe persistent headache / blurred vision',
    'Vaginal bleeding or brown spotting',
    'High fever or chills (> 100.4°F)',
    'Reduced or absent fetal movements',
    'Fluid leakage / premature rupture of membranes',
    'Severe epigastric / abdominal pain',
  ];

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getAssignedPatients(ashaWorkerId);
      setPatients(data);
    } catch (err) {
      console.error('Error loading assigned patients:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [ashaWorkerId]);

  const handleOpenVisitModal = (patient: AshaPatientAssignment) => {
    setSelectedPatientForVisit(patient);
    setSystolic('120');
    setDiastolic('80');
    setWeight('58');
    setFhr('140');
    setFundalHeight(patient.gestational_week?.toString() || '24');
    setDangerSigns([]);
    setVisitNotes('');
    setSuccessMessage(null);
  };

  const handleToggleDangerSign = (sign: string) => {
    setDangerSigns((prev) =>
      prev.includes(sign) ? prev.filter((s) => s !== sign) : [...prev, sign]
    );
  };

  const handleSubmitVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientForVisit) return;
    setSubmitting(true);
    try {
      const params: AshaVisitCheckinParams = {
        patient_id: selectedPatientForVisit.patient_id,
        asha_worker_id: ashaWorkerId,
        systolic_bp: systolic ? parseInt(systolic, 10) : undefined,
        diastolic_bp: diastolic ? parseInt(diastolic, 10) : undefined,
        weight_kg: weight ? parseFloat(weight) : undefined,
        fetal_heart_rate_bpm: fhr ? parseInt(fhr, 10) : undefined,
        fundal_height_cm: fundalHeight ? parseFloat(fundalHeight) : undefined,
        danger_signs_observed: dangerSigns,
        notes: visitNotes.trim(),
        visit_date: new Date().toISOString(),
      };
      await recordAshaVisitCheckin(params);
      setSuccessMessage(`Home visit recorded for ${selectedPatientForVisit.patient_name || 'Mother'}!`);
      setSelectedPatientForVisit(null);
      await loadData();
    } catch (err) {
      console.error('Error recording visit:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredPatients = patients.filter((p) => {
    const matchesSearch =
      (p.patient_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.assigned_sector || '').toLowerCase().includes(searchTerm.toLowerCase());
    const isHighRisk = (p.high_risk_flags || []).length > 0;
    if (riskFilter === 'all') return matchesSearch;
    if (riskFilter === 'high_risk') return matchesSearch && isHighRisk;
    return matchesSearch && !isHighRisk;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Users className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">
              Community Health Roster
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Assigned Expectant Mothers
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100 max-w-xl leading-relaxed">
            Monitor mothers assigned within your sub-centre sector. Record vital signs during antenatal home visits and identify risk indicators early.
          </p>
        </div>

        <div className="p-4 bg-white/15 backdrop-blur-xs rounded-2xl border border-white/20 text-center shrink-0">
          <span className="text-xs text-emerald-100 block">Assigned Sector</span>
          <span className="text-lg font-bold">Sector 4 Sub-Centre</span>
          <span className="text-[11px] text-emerald-200 block mt-0.5">{patients.length} Registered Mothers</span>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-sm flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-brand-lavender-light shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
          <input
            type="text"
            placeholder="Search mother by name or sector..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-brand-primary"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs font-bold text-brand-muted shrink-0 mr-1">Risk Category:</span>
          {(['all', 'high_risk', 'normal'] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => setRiskFilter(lvl)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold capitalize shrink-0 transition-all ${
                riskFilter === lvl
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {lvl.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Patients Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] space-y-3">
          <LoadingSpinner size="lg" />
          <p className="text-xs text-brand-muted">Loading assigned mothers...</p>
        </div>
      ) : filteredPatients.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-brand-lavender-light space-y-3">
          <Users className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-brand-text">No Mothers Found</h3>
          <p className="text-xs text-brand-muted max-w-sm mx-auto">
            No registered mothers match the current search or risk filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPatients.map((patient) => {
            const hasHighRisk = (patient.high_risk_flags || []).length > 0;
            return (
              <Card
                key={patient.id}
                className="bg-white border-brand-lavender-light p-6 shadow-sm flex flex-col justify-between space-y-4 hover:border-emerald-300 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-base text-brand-text">
                        {patient.patient_name || 'Expectant Mother'}
                      </h3>
                      <p className="text-xs text-brand-muted">
                        Sector: {patient.assigned_sector || 'Sector 4'}
                      </p>
                    </div>

                    <Badge
                      variant={hasHighRisk ? 'emergency' : 'success'}
                      size="sm"
                    >
                      {hasHighRisk ? 'HIGH RISK' : 'NORMAL'}
                    </Badge>
                  </div>

                  {/* Gestational and Contact Badges */}
                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <div>
                      <span className="text-[10px] text-brand-muted uppercase font-bold block">Gestational Age</span>
                      <span className="font-extrabold text-emerald-800">Week {patient.gestational_week || 24}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-brand-muted uppercase font-bold block">Last Check-in</span>
                      <span className="font-medium text-slate-700">
                        {patient.last_checkin_at ? new Date(patient.last_checkin_at).toLocaleDateString() : 'Recent'}
                      </span>
                    </div>
                  </div>

                  {hasHighRisk && (
                    <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                        <span>High Risk Flags:</span>
                      </div>
                      <ul className="text-[11px] list-disc list-inside">
                        {patient.high_risk_flags?.map((flag, idx) => (
                          <li key={idx}>{flag}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {patient.patient_phone && (
                    <div className="flex items-center gap-1.5 text-xs text-brand-muted">
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      <a href={`tel:${patient.patient_phone}`} className="hover:underline font-mono">
                        {patient.patient_phone}
                      </a>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<Stethoscope className="w-3.5 h-3.5" />}
                    onClick={() => handleOpenVisitModal(patient)}
                    className="w-full font-semibold"
                  >
                    Record Home Visit
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Record Home Visit Check-in Modal */}
      {selectedPatientForVisit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-emerald-200 space-y-5 max-h-[90vh] overflow-y-auto relative">
            <button
              onClick={() => setSelectedPatientForVisit(null)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-text">
                  Record Antenatal Visit
                </h3>
                <p className="text-xs text-brand-muted">
                  Mother: {selectedPatientForVisit.patient_name} (Week {selectedPatientForVisit.gestational_week})
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitVisit} className="space-y-4 text-xs">
              {/* BP & Weight */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">BP Systolic</label>
                  <input
                    type="number"
                    value={systolic}
                    onChange={(e) => setSystolic(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                    placeholder="120"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">BP Diastolic</label>
                  <input
                    type="number"
                    value={diastolic}
                    onChange={(e) => setDiastolic(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                    placeholder="80"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                    placeholder="58"
                  />
                </div>
              </div>

              {/* FHR & Fundal Height */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fetal Heart Rate (bpm)</label>
                  <input
                    type="number"
                    value={fhr}
                    onChange={(e) => setFhr(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                    placeholder="140"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fundal Height (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={fundalHeight}
                    onChange={(e) => setFundalHeight(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                    placeholder="28"
                  />
                </div>
              </div>

              {/* Danger Signs Checklist */}
              <div>
                <label className="font-bold text-slate-700 block mb-2">Observed Obstetric Danger Signs</label>
                <div className="space-y-1.5 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  {DANGER_SIGNS_LIST.map((sign) => {
                    const isChecked = dangerSigns.includes(sign);
                    return (
                      <label key={sign} className="flex items-center gap-2 cursor-pointer text-xs">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleDangerSign(sign)}
                          className="rounded text-rose-600 focus:ring-rose-500"
                        />
                        <span className={isChecked ? 'font-bold text-rose-700' : 'text-slate-700'}>
                          {sign}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Visit Notes */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">Clinical Observations & Advice</label>
                <textarea
                  value={visitNotes}
                  onChange={(e) => setVisitNotes(e.target.value)}
                  placeholder="e.g. Advised iron & folic acid compliance. Normal fetal movement confirmed."
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedPatientForVisit(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={submitting}
                  className="font-bold"
                >
                  {submitting ? 'Saving Visit...' : 'Save & Sync to Timeline'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
