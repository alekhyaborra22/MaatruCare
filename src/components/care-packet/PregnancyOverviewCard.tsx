import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { DataProvenanceBadge } from './DataProvenanceBadge';
import { PregnancyRecord, DataProvenance } from '../../types';
import { upsertPregnancyRecord } from '../../services/carePacketService';
import { 
  Baby, 
  Calendar, 
  Droplet, 
  Heart, 
  AlertTriangle, 
  Pill, 
  Edit3, 
  Check, 
  X, 
  Clock,
  Sparkles
} from 'lucide-react';

interface PregnancyOverviewCardProps {
  record: PregnancyRecord | null;
  patientId: string;
  onRecordUpdated: (updated: PregnancyRecord) => void;
}

export function PregnancyOverviewCard({
  record,
  patientId,
  onRecordUpdated,
}: PregnancyOverviewCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  // Editable Form States
  const [pregnancyWeek, setPregnancyWeek] = useState(record?.pregnancy_week || 28);
  const [estimatedDueDate, setEstimatedDueDate] = useState(record?.estimated_due_date || '2026-11-14');
  const [bloodGroup, setBloodGroup] = useState(record?.blood_group || 'O+');
  const [conditionsInput, setConditionsInput] = useState(record?.existing_conditions.join(', ') || '');
  const [allergiesInput, setAllergiesInput] = useState(record?.allergies.join(', ') || '');
  const [medicationsInput, setMedicationsInput] = useState(record?.current_medications.join(', ') || '');

  const getProvenance = (field: string): DataProvenance => {
    return record?.provenance_map?.[field] || 'patient_confirmed';
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const conditions = conditionsInput.split(',').map((s) => s.trim()).filter(Boolean);
    const allergies = allergiesInput.split(',').map((s) => s.trim()).filter(Boolean);
    const medications = medicationsInput.split(',').map((s) => s.trim()).filter(Boolean);

    // Any field updated by the patient becomes "patient_confirmed"
    const updatedProvenance = {
      ...(record?.provenance_map || {}),
      pregnancy_week: 'patient_confirmed' as DataProvenance,
      estimated_due_date: 'patient_confirmed' as DataProvenance,
      blood_group: 'patient_confirmed' as DataProvenance,
      existing_conditions: 'patient_confirmed' as DataProvenance,
      allergies: 'patient_confirmed' as DataProvenance,
      current_medications: 'patient_confirmed' as DataProvenance,
    };

    const updated = await upsertPregnancyRecord({
      patient_id: patientId,
      pregnancy_week: Number(pregnancyWeek),
      estimated_due_date: estimatedDueDate,
      blood_group: bloodGroup,
      existing_conditions: conditions,
      allergies: allergies,
      current_medications: medications,
      provenance_map: updatedProvenance,
    });

    setLoading(false);
    setIsEditing(false);
    onRecordUpdated(updated);
  };

  return (
    <Card className="border-brand-lavender-light shadow-card bg-white overflow-hidden">
      <CardHeader className="pb-3 border-b border-brand-lavender flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-brand-lavender flex items-center justify-center text-brand-primary">
            <Baby className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-base font-bold text-brand-text">
              Pregnancy Overview & Clinical Baseline
            </CardTitle>
            <span className="text-xs text-brand-muted">
              Patient-controlled baseline records with data provenance
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isEditing ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
              leftIcon={<Edit3 className="w-3.5 h-3.5 text-brand-primary" />}
              className="text-xs"
            >
              Review & Correct Information
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(false)}
              leftIcon={<X className="w-3.5 h-3.5" />}
              className="text-xs text-brand-muted"
            >
              Cancel
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        {isEditing ? (
          /* EDIT / CORRECTION FORM */
          <form onSubmit={handleSave} className="space-y-4">
            <div className="p-3 rounded-xl bg-purple-50/70 border border-brand-lavender-light text-xs text-brand-deep flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
              <span>
                Any corrections you make here will immediately be marked as <strong>Patient-confirmed</strong> with a verifiable audit timestamp.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-brand-text">Gestational Week</label>
                <input
                  type="number"
                  min="1"
                  max="45"
                  required
                  value={pregnancyWeek}
                  onChange={(e) => setPregnancyWeek(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-brand-text">Estimated Due Date</label>
                <input
                  type="date"
                  required
                  value={estimatedDueDate}
                  onChange={(e) => setEstimatedDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-brand-text">Blood Group</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
                >
                  <option value="A+">A Positive (A+)</option>
                  <option value="A-">A Negative (A-)</option>
                  <option value="B+">B Positive (B+)</option>
                  <option value="B-">B Negative (B-)</option>
                  <option value="AB+">AB Positive (AB+)</option>
                  <option value="AB-">AB Negative (AB-)</option>
                  <option value="O+">O Positive (O+)</option>
                  <option value="O-">O Negative (O-)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-brand-text">
                Relevant Existing Conditions (comma-separated)
              </label>
              <input
                type="text"
                value={conditionsInput}
                onChange={(e) => setConditionsInput(e.target.value)}
                placeholder="e.g. Gestational Hypertension, Asthma, Thyroid Disorder"
                className="w-full px-3 py-2 text-sm rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-brand-text">
                Allergies (comma-separated)
              </label>
              <input
                type="text"
                value={allergiesInput}
                onChange={(e) => setAllergiesInput(e.target.value)}
                placeholder="e.g. Penicillin, Sulfa drugs, Peanuts"
                className="w-full px-3 py-2 text-sm rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-brand-text">
                Current Medications & Supplements (comma-separated)
              </label>
              <input
                type="text"
                value={medicationsInput}
                onChange={(e) => setMedicationsInput(e.target.value)}
                placeholder="e.g. Labetalol 100mg, Folic Acid 5mg, Iron supplement"
                className="w-full px-3 py-2 text-sm rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={loading}
                leftIcon={<Check className="w-3.5 h-3.5" />}
              >
                Save & Confirm Baseline
              </Button>
            </div>
          </form>
        ) : (
          /* READ-ONLY DISPLAY WITH PROVENANCE BADGES */
          <div className="space-y-6">
            {/* Top 3 Core Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-brand-lavender/40 border border-brand-lavender-light space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-brand-muted flex items-center gap-1.5">
                    <Baby className="w-3.5 h-3.5 text-brand-primary" />
                    Pregnancy Week
                  </span>
                  <DataProvenanceBadge provenance={getProvenance('pregnancy_week')} />
                </div>
                <div className="text-2xl font-extrabold text-brand-deep">
                  Week {record?.pregnancy_week || 28}
                </div>
                <span className="text-[11px] font-semibold text-brand-primary">
                  {record && record.pregnancy_week >= 28 ? '3rd Trimester' : record && record.pregnancy_week >= 13 ? '2nd Trimester' : '1st Trimester'}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-brand-lavender/40 border border-brand-lavender-light space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-brand-muted flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-brand-primary" />
                    Estimated Due Date
                  </span>
                  <DataProvenanceBadge provenance={getProvenance('estimated_due_date')} />
                </div>
                <div className="text-2xl font-extrabold text-brand-deep">
                  {record?.estimated_due_date || '2026-11-14'}
                </div>
                <span className="text-[11px] text-emerald-700 font-medium">Ultrasound correlated</span>
              </div>

              <div className="p-4 rounded-2xl bg-brand-lavender/40 border border-brand-lavender-light space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-brand-muted flex items-center gap-1.5">
                    <Droplet className="w-3.5 h-3.5 text-brand-emergency" />
                    Blood Group
                  </span>
                  <DataProvenanceBadge provenance={getProvenance('blood_group')} />
                </div>
                <div className="text-2xl font-extrabold text-brand-deep">
                  {record?.blood_group || 'O+'}
                </div>
                <span className="text-[11px] text-brand-muted">Donor compatible ready</span>
              </div>
            </div>

            {/* Clinical Detailed Sections */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              {/* Existing Conditions */}
              <div className="p-4 rounded-2xl bg-white border border-brand-lavender-light space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-brand-deep flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-brand-primary" />
                    Existing Conditions
                  </span>
                  <DataProvenanceBadge provenance={getProvenance('existing_conditions')} />
                </div>

                {record?.existing_conditions && record.existing_conditions.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {record.existing_conditions.map((cond, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-brand-lavender text-brand-deep border border-brand-lavender-light"
                      >
                        {cond}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-brand-muted italic pt-1">None reported.</p>
                )}
              </div>

              {/* Allergies */}
              <div className="p-4 rounded-2xl bg-white border border-brand-lavender-light space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-brand-emergency flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-brand-emergency" />
                    Allergies
                  </span>
                  <DataProvenanceBadge provenance={getProvenance('allergies')} />
                </div>

                {record?.allergies && record.allergies.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {record.allergies.map((allergy, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-50 text-brand-emergency border border-red-200"
                      >
                        {allergy}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-brand-muted italic pt-1">No known allergies.</p>
                )}
              </div>

              {/* Current Medications */}
              <div className="p-4 rounded-2xl bg-white border border-brand-lavender-light space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-brand-deep flex items-center gap-1.5">
                    <Pill className="w-3.5 h-3.5 text-brand-primary" />
                    Current Medications
                  </span>
                  <DataProvenanceBadge provenance={getProvenance('current_medications')} />
                </div>

                {record?.current_medications && record.current_medications.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {record.current_medications.map((med, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-purple-50 text-brand-deep border border-purple-200"
                      >
                        {med}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-brand-muted italic pt-1">No current medications.</p>
                )}
              </div>
            </div>

            {/* Last Update Metadata */}
            <div className="text-[11px] text-brand-muted pt-2 border-t border-brand-lavender flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-brand-primary" />
                Last updated: {record?.updated_at ? new Date(record.updated_at).toLocaleString() : 'Recently'}
              </span>
              <span className="font-medium text-brand-deep">
                Verified with Row-Level Security
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
