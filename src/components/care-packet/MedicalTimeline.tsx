import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { DataProvenanceBadge } from './DataProvenanceBadge';
import { MedicalTimelineEntry, TimelineEntryType } from '../../types';
import { addTimelineEntry } from '../../services/carePacketService';
import { 
  Calendar, 
  PlusCircle, 
  Stethoscope, 
  FlaskConical, 
  Pill, 
  FileText, 
  Clock, 
  X, 
  Filter, 
  Building2 
} from 'lucide-react';

interface MedicalTimelineProps {
  entries: MedicalTimelineEntry[];
  patientId: string;
  onEntryAdded: (newEntry: MedicalTimelineEntry) => void;
}

export function MedicalTimeline({
  entries,
  patientId,
  onEntryAdded,
}: MedicalTimelineProps) {
  const [filter, setFilter] = useState<string>('all');
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);

  // New Entry Form States
  const [entryType, setEntryType] = useState<TimelineEntryType>('antenatal_visit');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [facility, setFacility] = useState('');

  const typeIcons: Record<TimelineEntryType, React.ReactNode> = {
    antenatal_visit: <Stethoscope className="w-4 h-4 text-brand-primary" />,
    lab_report: <FlaskConical className="w-4 h-4 text-emerald-600" />,
    prescription: <Pill className="w-4 h-4 text-purple-600" />,
    clinician_note: <FileText className="w-4 h-4 text-amber-600" />,
    follow_up: <Clock className="w-4 h-4 text-blue-600" />,
  };

  const typeLabels: Record<TimelineEntryType, string> = {
    antenatal_visit: 'Antenatal Visit',
    lab_report: 'Laboratory Report',
    prescription: 'Prescription',
    clinician_note: 'Clinician Note',
    follow_up: 'Follow-up Appointment',
  };

  const filteredEntries = filter === 'all'
    ? entries
    : entries.filter((e) => e.entry_type === filter);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    const created = await addTimelineEntry({
      patient_id: patientId,
      entry_type: entryType,
      title: title.trim(),
      description: description.trim() || undefined,
      date: new Date(date).toISOString(),
      facility_or_provider: facility.trim() || undefined,
      provenance: 'patient_confirmed',
    });

    setLoading(false);
    setIsAdding(false);
    setTitle('');
    setDescription('');
    setFacility('');
    onEntryAdded(created);
  };

  return (
    <Card className="border-brand-lavender-light shadow-card bg-white">
      <CardHeader className="pb-3 border-b border-brand-lavender flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-brand-lavender flex items-center justify-center text-brand-primary">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-base font-bold text-brand-text">
              Medical & Antenatal Timeline
            </CardTitle>
            <span className="text-xs text-brand-muted">
              Chronological log of visits, lab screenings, and clinical notes
            </span>
          </div>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsAdding(!isAdding)}
          leftIcon={isAdding ? <X className="w-3.5 h-3.5" /> : <PlusCircle className="w-3.5 h-3.5" />}
          className="text-xs font-semibold"
        >
          {isAdding ? 'Close Form' : 'Add Medical Entry'}
        </Button>
      </CardHeader>

      <CardContent className="pt-5 space-y-5">
        {/* ADD ENTRY FORM */}
        {isAdding && (
          <form
            onSubmit={handleAddSubmit}
            className="p-4 sm:p-5 rounded-2xl bg-brand-lavender/40 border border-brand-lavender-light space-y-4"
          >
            <div className="flex items-center justify-between border-b border-brand-lavender pb-2">
              <span className="text-xs font-bold text-brand-deep uppercase tracking-wider">
                Log New Clinical Event
              </span>
              <span className="text-[10px] text-brand-muted">
                Will be tagged as Patient-confirmed
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-brand-text">Entry Category *</label>
                <select
                  value={entryType}
                  onChange={(e) => setEntryType(e.target.value as TimelineEntryType)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-brand-lavender-light bg-white text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
                >
                  <option value="antenatal_visit">Antenatal Visit</option>
                  <option value="lab_report">Laboratory Report</option>
                  <option value="prescription">Prescription</option>
                  <option value="clinician_note">Clinician Note</option>
                  <option value="follow_up">Follow-up Appointment</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-brand-text">Event Date *</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-brand-lavender-light bg-white text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-brand-text">Event Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 2nd Trimester Ultrasound & Tetanus Toxoid 2"
                className="w-full px-3 py-2 text-sm rounded-xl border border-brand-lavender-light bg-white text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-brand-text">
                  Attending Facility or Clinician
                </label>
                <input
                  type="text"
                  value={facility}
                  onChange={(e) => setFacility(e.target.value)}
                  placeholder="e.g. Community Health Centre, Dr. S. Mehta"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-brand-lavender-light bg-white text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-brand-text">Clinical Findings / Notes</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Vitals normal, fetal heart rate 140 bpm, advised high-protein nutrition."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-brand-lavender-light bg-white text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsAdding(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={loading}
              >
                Save Entry
              </Button>
            </div>
          </form>
        )}

        {/* Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <Filter className="w-3.5 h-3.5 text-brand-muted shrink-0 mr-1" />
          {[
            { id: 'all', label: 'All Entries' },
            { id: 'antenatal_visit', label: 'Antenatal Visits' },
            { id: 'lab_report', label: 'Lab Reports' },
            { id: 'prescription', label: 'Prescriptions' },
            { id: 'clinician_note', label: 'Doctor Notes' },
            { id: 'follow_up', label: 'Follow-ups' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl font-medium shrink-0 transition-all ${
                filter === tab.id
                  ? 'bg-brand-primary text-white shadow-xs'
                  : 'bg-brand-lavender/60 text-brand-muted hover:text-brand-text hover:bg-brand-lavender'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Timeline Entries List */}
        {filteredEntries.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-brand-lavender/30 border border-brand-lavender-light space-y-2">
            <p className="text-sm font-medium text-brand-deep">No entries in this category yet</p>
            <p className="text-xs text-brand-muted">
              Click &quot;Add Medical Entry&quot; above to log your first antenatal consultation or test report.
            </p>
          </div>
        ) : (
          <div className="space-y-3 relative before:absolute before:left-5 before:top-3 before:bottom-3 before:w-0.5 before:bg-brand-lavender-light">
            {filteredEntries.map((item) => (
              <div
                key={item.id}
                className="relative pl-12 p-4 rounded-2xl bg-white border border-brand-lavender-light hover:border-brand-primary/30 shadow-card transition-all"
              >
                {/* Timeline Node Dot */}
                <span className="absolute left-3 top-4 w-5 h-5 rounded-full bg-brand-lavender border-2 border-brand-primary flex items-center justify-center text-[10px]">
                  {typeIcons[item.entry_type]}
                </span>

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-1.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-brand-deep uppercase tracking-wider">
                        {typeLabels[item.entry_type]}
                      </span>
                      <span className="text-[11px] text-brand-muted">&bull;</span>
                      <span className="text-xs text-brand-muted font-medium">
                        {new Date(item.date).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-brand-text mt-0.5">{item.title}</h4>
                  </div>

                  <DataProvenanceBadge provenance={item.provenance} />
                </div>

                {item.description && (
                  <p className="text-xs text-brand-muted leading-relaxed mt-1">
                    {item.description}
                  </p>
                )}

                {item.facility_or_provider && (
                  <div className="mt-2.5 pt-2 border-t border-brand-lavender/60 flex items-center gap-1.5 text-[11px] text-brand-deep font-medium">
                    <Building2 className="w-3.5 h-3.5 text-brand-primary" />
                    <span>{item.facility_or_provider}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
