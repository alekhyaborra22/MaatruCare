import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AshaPatientAssignment, AshaVisitCheckinParams } from '../../types';
import { getAssignedPatients, recordAshaVisitCheckin } from '../../services/ashaService';
import { Card, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  CalendarCheck,
  Stethoscope,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';

export function AshaVisitsPage() {
  const { user } = useAuth();
  const ashaWorkerId = user?.id || 'asha-worker-demo-001';

  const [patients, setPatients] = useState<AshaPatientAssignment[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Form Fields
  const [systolic, setSystolic] = useState('120');
  const [diastolic, setDiastolic] = useState('80');
  const [weight, setWeight] = useState('58');
  const [fhr, setFhr] = useState('140');
  const [fundalHeight, setFundalHeight] = useState('28');
  const [dangerSigns, setDangerSigns] = useState<string[]>([]);
  const [visitNotes, setVisitNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const DANGER_SIGNS_LIST = [
    'Severe persistent headache / blurred vision',
    'Vaginal bleeding or brown spotting',
    'High fever or chills (> 100.4°F)',
    'Reduced or absent fetal movements',
    'Fluid leakage / premature rupture of membranes',
    'Severe epigastric / abdominal pain',
  ];

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getAssignedPatients(ashaWorkerId);
        setPatients(data);
        if (data.length > 0) {
          setSelectedPatientId(data[0].patient_id);
        }
      } catch (err) {
        console.error('Error loading patients:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [ashaWorkerId]);

  const handleToggleDangerSign = (sign: string) => {
    setDangerSigns((prev) =>
      prev.includes(sign) ? prev.filter((s) => s !== sign) : [...prev, sign]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId) {
      setFeedback({ type: 'error', message: 'Please select an expectant mother.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const params: AshaVisitCheckinParams = {
        patient_id: selectedPatientId,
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
      const chosenPatient = patients.find((p) => p.patient_id === selectedPatientId);
      setFeedback({
        type: 'success',
        message: `Home visit recorded for ${chosenPatient?.patient_name || 'Patient'} and synced to her Care Packet timeline.`,
      });
      setDangerSigns([]);
      setVisitNotes('');
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to record home visit.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const selectedPatient = patients.find((p) => p.patient_id === selectedPatientId);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-700 to-emerald-800 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <CalendarCheck className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-200">
              Field Health Protocols
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Antenatal Home Visits Desk
          </h1>
          <p className="text-xs sm:text-sm text-teal-100 max-w-xl leading-relaxed">
            Record clinical vitals, fetal heart rates, and danger signs during routine and acute community check-ins. All visits automatically sync to the mother's verified medical timeline.
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs sm:text-sm flex items-center gap-2.5 font-medium border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Main Home Visit Form */}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[30vh]">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <Card className="bg-white border-brand-lavender-light p-6 sm:p-8 shadow-sm space-y-6">
          <CardTitle className="text-lg font-bold text-brand-deep flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-emerald-600" />
              New Antenatal Visit Entry
            </span>
            <Badge variant="success" size="sm">
              VERIFIED PROVENANCE
            </Badge>
          </CardTitle>

          <form onSubmit={handleSubmit} className="space-y-5 text-xs sm:text-sm">
            {/* Select Mother */}
            <div>
              <label className="font-bold text-slate-800 block mb-1.5">
                Select Expectant Mother (Sector 4)
              </label>
              <select
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                {patients.map((p) => (
                  <option key={p.patient_id} value={p.patient_id}>
                    {p.patient_name || 'Mother'} &bull; Week {p.gestational_week || 24} &bull; {p.assigned_sector}
                  </option>
                ))}
              </select>
            </div>

            {selectedPatient && (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs">
                <div>
                  <span className="text-brand-muted">Gestational Age:</span>{' '}
                  <strong className="text-emerald-800">Week {selectedPatient.gestational_week || 24}</strong>
                </div>
                <div>
                  <span className="text-brand-muted">Risk Category:</span>{' '}
                  <strong className="capitalize text-brand-text">
                    {(selectedPatient.high_risk_flags || []).length > 0 ? 'High Risk' : 'Normal'}
                  </strong>
                </div>
                <div>
                  <span className="text-brand-muted">Contact:</span>{' '}
                  <strong className="font-mono text-brand-text">{selectedPatient.patient_phone || 'N/A'}</strong>
                </div>
              </div>
            )}

            {/* Clinical Vitals Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="font-bold text-slate-700 block mb-1">BP Systolic (mmHg)</label>
                <input
                  type="number"
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-mono text-sm"
                  placeholder="120"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">BP Diastolic (mmHg)</label>
                <input
                  type="number"
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-mono text-sm"
                  placeholder="80"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Maternal Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-mono text-sm"
                  placeholder="58"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Fetal Heart Rate (bpm)</label>
                <input
                  type="number"
                  value={fhr}
                  onChange={(e) => setFhr(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-mono text-sm"
                  placeholder="140"
                />
                <span className="text-[10px] text-brand-muted mt-1 block">Normal range: 110 - 160 bpm</span>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Fundal Height (cm)</label>
                <input
                  type="number"
                  step="0.5"
                  value={fundalHeight}
                  onChange={(e) => setFundalHeight(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-mono text-sm"
                  placeholder="28"
                />
                <span className="text-[10px] text-brand-muted mt-1 block">Typically corresponds to gestational week ± 2 cm</span>
              </div>
            </div>

            {/* Danger Signs Checklist */}
            <div>
              <label className="font-bold text-slate-800 block mb-2">
                Obstetric Danger Signs Observed
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                {DANGER_SIGNS_LIST.map((sign) => {
                  const isChecked = dangerSigns.includes(sign);
                  return (
                    <label key={sign} className="flex items-center gap-2.5 cursor-pointer text-xs">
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

            {/* Clinical Advice Notes */}
            <div>
              <label className="font-bold text-slate-800 block mb-1">
                Clinical Advice & Observations
              </label>
              <textarea
                value={visitNotes}
                onChange={(e) => setVisitNotes(e.target.value)}
                rows={3}
                placeholder="e.g. Advised iron & calcium supplementation. Verified fetal movement kick counts. Follow-up scheduled in 14 days."
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={submitting}
                leftIcon={<CheckCircle2 className="w-4 h-4" />}
                className="font-bold shadow-sm"
              >
                {submitting ? 'Recording Visit...' : 'Save & Publish to Medical Timeline'}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
