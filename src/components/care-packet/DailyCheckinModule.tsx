import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { DailyCheckin, WellbeingScore } from '../../types';
import { submitDailyCheckin } from '../../services/carePacketService';
import { 
  Smile, 
  Meh, 
  Frown, 
  AlertTriangle, 
  Send, 
  Clock, 
  Activity, 
  History 
} from 'lucide-react';

interface DailyCheckinModuleProps {
  checkins: DailyCheckin[];
  patientId: string;
  onCheckinSubmitted: (newCheckin: DailyCheckin) => void;
}

const COMMON_SYMPTOMS = [
  'Severe Headache',
  'Blurred Vision',
  'Face / Hand Swelling',
  'Epigastric Pain',
  'Reduced Fetal Movement',
  'Nausea & Vomiting',
  'Lower Backache',
  'Chills / High Fever',
  'Leg Cramps',
  'Normal / No Discomfort',
];

export function DailyCheckinModule({
  checkins,
  patientId,
  onCheckinSubmitted,
}: DailyCheckinModuleProps) {
  const [wellbeing, setWellbeing] = useState<WellbeingScore>('good');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(['Normal / No Discomfort']);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [submittedAlert, setSubmittedAlert] = useState(false);

  const toggleSymptom = (symptom: string) => {
    if (symptom === 'Normal / No Discomfort') {
      setSelectedSymptoms(['Normal / No Discomfort']);
      return;
    }

    const withoutNormal = selectedSymptoms.filter((s) => s !== 'Normal / No Discomfort');
    if (withoutNormal.includes(symptom)) {
      const remaining = withoutNormal.filter((s) => s !== symptom);
      setSelectedSymptoms(remaining.length === 0 ? ['Normal / No Discomfort'] : remaining);
    } else {
      setSelectedSymptoms([...withoutNormal, symptom]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const created = await submitDailyCheckin({
      patient_id: patientId,
      wellbeing_score: wellbeing,
      reported_symptoms: selectedSymptoms,
      notes: notes.trim() || undefined,
      recorded_at: new Date().toISOString(),
    });

    setLoading(false);
    setSubmittedAlert(true);
    setNotes('');
    setTimeout(() => setSubmittedAlert(false), 3000);
    onCheckinSubmitted(created);
  };

  const wellbeingLabels: Record<
    WellbeingScore,
    { label: string; icon: React.ReactNode; color: string }
  > = {
    great: {
      label: 'Feeling Great',
      icon: <Smile className="w-5 h-5 text-emerald-600" />,
      color: 'bg-emerald-50 text-emerald-900 border-emerald-300',
    },
    good: {
      label: 'Good',
      icon: <Smile className="w-5 h-5 text-brand-primary" />,
      color: 'bg-brand-lavender text-brand-deep border-brand-lavender-light',
    },
    fair: {
      label: 'Fair / Mild Discomfort',
      icon: <Meh className="w-5 h-5 text-amber-600" />,
      color: 'bg-amber-50 text-amber-900 border-amber-300',
    },
    poor: {
      label: 'Unwell',
      icon: <Frown className="w-5 h-5 text-red-600" />,
      color: 'bg-red-50 text-red-900 border-red-300',
    },
    danger_signs: {
      label: 'Danger Symptoms Flagged',
      icon: <AlertTriangle className="w-5 h-5 text-brand-emergency animate-pulse" />,
      color: 'bg-red-100 text-red-950 border-red-400 font-bold',
    },
  };

  return (
    <Card className="border-brand-lavender-light shadow-card bg-white">
      <CardHeader className="pb-3 border-b border-brand-lavender flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-brand-lavender flex items-center justify-center text-brand-primary">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-base font-bold text-brand-text">
              Daily Health & Symptom Check-in
            </CardTitle>
            <span className="text-xs text-brand-muted">
              Record daily symptoms to help clinicians monitor early warning indicators
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowHistory(!showHistory)}
          className="text-xs text-brand-primary hover:text-brand-deep font-semibold flex items-center gap-1 self-start sm:self-auto"
        >
          <History className="w-3.5 h-3.5" />
          {showHistory ? 'Record Today\'s Check-in' : `View Log (${checkins.length})`}
        </button>
      </CardHeader>

      <CardContent className="pt-5">
        {submittedAlert && (
          <Alert variant="success" title="Check-in Saved Successfully" className="mb-4">
            Your daily symptoms and wellbeing have been timestamped into your maternal record.
          </Alert>
        )}

        {showHistory ? (
          /* PAST CHECK-IN HISTORY */
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-brand-muted border-b border-brand-lavender pb-2">
              <span>Historical Log</span>
              <span>{checkins.length} submissions</span>
            </div>

            {checkins.length === 0 ? (
              <p className="text-xs text-brand-muted text-center py-6">No previous check-ins logged yet.</p>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {checkins.map((chk) => (
                  <div
                    key={chk.id}
                    className="p-3 rounded-xl bg-brand-lavender/30 border border-brand-lavender-light space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-brand-deep flex items-center gap-1.5">
                        {wellbeingLabels[chk.wellbeing_score].icon}
                        {wellbeingLabels[chk.wellbeing_score].label}
                      </span>
                      <span className="text-[11px] text-brand-muted font-mono">
                        {new Date(chk.recorded_at).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {chk.reported_symptoms.map((sym, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-white text-brand-text border border-brand-lavender-light"
                        >
                          {sym}
                        </span>
                      ))}
                    </div>

                    {chk.notes && (
                      <p className="text-[11px] text-brand-muted italic pt-0.5">
                        &ldquo;{chk.notes}&rdquo;
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* CHECK-IN SUBMISSION FORM */
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* 1. General Wellbeing Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-brand-deep block">
                How are you feeling right now?
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {(Object.keys(wellbeingLabels) as WellbeingScore[]).map((score) => {
                  const item = wellbeingLabels[score];
                  const isSelected = wellbeing === score;
                  return (
                    <button
                      key={score}
                      type="button"
                      onClick={() => setWellbeing(score)}
                      className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 text-xs ${
                        isSelected
                          ? `${item.color} shadow-xs ring-2 ring-brand-primary/30 font-bold`
                          : 'bg-white border-brand-lavender-light hover:bg-brand-lavender/40 text-brand-text'
                      }`}
                    >
                      {item.icon}
                      <span className="text-[11px] leading-tight">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Symptom Multi-Select Chips */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-brand-deep block">
                Select Any Symptoms Noticed Today
              </label>

              <div className="flex flex-wrap gap-2">
                {COMMON_SYMPTOMS.map((symptom) => {
                  const isChecked = selectedSymptoms.includes(symptom);
                  const isDanger = symptom.includes('Severe') || symptom.includes('Vision') || symptom.includes('Reduced') || symptom.includes('Pain');
                  return (
                    <button
                      key={symptom}
                      type="button"
                      onClick={() => toggleSymptom(symptom)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                        isChecked
                          ? isDanger
                            ? 'bg-red-50 text-brand-emergency border-red-300 font-bold'
                            : 'bg-brand-primary text-white border-brand-primary shadow-2xs'
                          : 'bg-white text-brand-text border-brand-lavender-light hover:bg-brand-lavender/40'
                      }`}
                    >
                      {symptom}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Optional Notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-brand-text">
                Additional Notes or Questions for Your ASHA Worker / Doctor
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Took afternoon rest; baby kicking well after dinner; took prescribed iron tablet."
                className="w-full px-3 py-2 text-sm rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
              />
            </div>

            {/* Submit Action */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-brand-muted flex items-center gap-1 font-mono">
                <Clock className="w-3.5 h-3.5 text-brand-primary" />
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} IST
              </span>

              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={loading}
                rightIcon={<Send className="w-3.5 h-3.5" />}
              >
                Submit Check-in
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
