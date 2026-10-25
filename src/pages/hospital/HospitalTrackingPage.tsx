import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  ReferralRecord,
  ReferralEventRecord,
  AuthorizedFacility
} from '../../types';
import {
  getAuthorizedFacilities,
  getFacilityReferrals,
  getReferralEvents,
  recordPatientContact
} from '../../services/referralService';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  Layers,
  PhoneCall,
  History,
  X,
  MapPin,
  ExternalLink,
  FileText,
  Radio,
} from 'lucide-react';

export function HospitalTrackingPage() {
  const { profile } = useAuth();

  const [facilities, setFacilities] = useState<AuthorizedFacility[]>([]);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>('fac-dist-hosp-01');
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [eventsMap, setEventsMap] = useState<Record<string, ReferralEventRecord[]>>({});
  const [loading, setLoading] = useState(true);
  const [stageFilter, setStageFilter] = useState<string>('all');

  // Contact Modal
  const [contactReferral, setContactReferral] = useState<ReferralRecord | null>(null);
  const [contactOutcome, setContactOutcome] = useState<'contact_successful' | 'phone_unreachable' | 'contacted_via_asha' | 'in_transit'>('contact_successful');
  const [contactNotes, setContactNotes] = useState('ETA ~15 mins via Janani Express. Patient resting left lateral.');
  const [modalLoading, setModalLoading] = useState(false);

  // History Drawer Modal
  const [historyReferral, setHistoryReferral] = useState<{ referral: ReferralRecord; events: ReferralEventRecord[] } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [facs, refs] = await Promise.all([
        getAuthorizedFacilities(),
        getFacilityReferrals(selectedFacilityId),
      ]);
      setFacilities(facs);
      setReferrals(refs);

      const evtsObj: Record<string, ReferralEventRecord[]> = {};
      await Promise.all(
        refs.map(async (r) => {
          const evts = await getReferralEvents(r.id);
          evtsObj[r.id] = evts;
        })
      );
      setEventsMap(evtsObj);
    } catch (err) {
      console.error('Error loading referrals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedFacilityId]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactReferral) return;
    setModalLoading(true);
    try {
      await recordPatientContact({
        referralId: contactReferral.id,
        actorId: profile?.id || 'coord-dr-priya',
        actorName: profile?.full_name || 'Dr. Priya Nair (Coordinator)',
        actorRole: 'hospital_coordinator',
        contactOutcome,
        notes: contactNotes,
      });
      setContactReferral(null);
      await loadData();
    } catch (err) {
      console.error('Failed to record contact:', err);
    } finally {
      setModalLoading(false);
    }
  };

  const filteredReferrals = referrals.filter((r) => {
    if (stageFilter === 'all') return true;
    return r.current_stage === stageFilter;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-800 via-indigo-900 to-brand-deep text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Layers className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-200">
              Closed-Loop Care Lifecycle
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Referral Tracking Desk
          </h1>
          <p className="text-xs sm:text-sm text-purple-100 max-w-xl leading-relaxed">
            Monitor mothers across transit, track bed reservations, contact escort teams, and review timestamped audit logs for every referral.
          </p>
        </div>

        {/* Facility Selector */}
        <div className="p-3 bg-white/15 backdrop-blur-xs rounded-2xl border border-white/20 shrink-0 space-y-1">
          <span className="text-[10px] text-purple-200 uppercase font-bold block">Facility</span>
          <select
            value={selectedFacilityId}
            onChange={(e) => setSelectedFacilityId(e.target.value)}
            className="bg-white text-slate-800 text-xs font-bold rounded-xl px-3 py-2 border-none shadow-xs"
          >
            {facilities.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filter Tabs by 6 Stages */}
      <div className="bg-white p-4 rounded-3xl border border-brand-lavender-light shadow-sm flex items-center gap-2 overflow-x-auto">
        <span className="text-xs font-bold text-brand-muted shrink-0 mr-1">Lifecycle Stage:</span>
        {[
          { key: 'all', label: 'All Active' },
          { key: 'help_requested', label: '1. Help Requested' },
          { key: 'hospital_acknowledged', label: '2. Acknowledged' },
          { key: 'patient_contacted', label: '3. Contacted / Transit' },
          { key: 'arrival_recorded', label: '4. Arrived' },
          { key: 'care_status_updated', label: '5. Care Updated' },
          { key: 'follow_up_assigned', label: '6. Closed' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStageFilter(tab.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${
              stageFilter === tab.key
                ? 'bg-purple-700 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Referrals Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] space-y-3">
          <LoadingSpinner size="lg" />
          <p className="text-xs text-brand-muted">Loading referral tracking records...</p>
        </div>
      ) : filteredReferrals.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-brand-lavender-light space-y-3">
          <Layers className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-brand-text">No Referrals in Selected Stage</h3>
          <p className="text-xs text-brand-muted max-w-sm mx-auto">
            Try switching to &quot;All Active&quot; to see all hospital referrals.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredReferrals.map((ref) => {
            const events = eventsMap[ref.id] || [];
            const canContact = ref.current_stage === 'hospital_acknowledged';
            const isClosed = ref.current_stage === 'follow_up_assigned';
            const meta = (ref.metadata || {}) as any;
            const isOneTap = meta.source === 'one_tap_sos';
            const loc = meta.patient_location;
            const mapLink = meta.map_link || loc?.mapLink;
            const care = meta.care_packet_summary;

            return (
              <Card
                key={ref.id}
                className="bg-white border-brand-lavender-light p-6 rounded-3xl shadow-sm space-y-4 hover:border-purple-300 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-purple-700">
                          #{ref.id.slice(0, 10)}
                        </span>
                        {isOneTap && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-red-600 text-white shadow-2xs">
                            <Radio className="w-2.5 h-2.5 animate-ping" />
                            SOS
                          </span>
                        )}
                        <Badge
                          variant={isClosed ? 'success' : 'primary'}
                          size="sm"
                        >
                          {ref.current_stage.replace(/_/g, ' ').toUpperCase()}
                        </Badge>
                      </div>
                      <h3 className="font-bold text-base text-brand-text mt-1">
                        Reason: {ref.urgency_reason}
                      </h3>
                      <p className="text-xs text-brand-muted">
                        Patient ID: <span className="font-mono">{ref.patient_id}</span>
                        {meta.patient_name && <span> &bull; <strong>{meta.patient_name}</strong></span>}
                      </p>
                    </div>

                    <span className="text-[11px] text-brand-muted font-mono shrink-0">
                      {new Date(ref.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {/* Location snippet with Google Maps link */}
                  {loc && (
                    <div className="flex items-center justify-between text-xs p-2.5 bg-red-50/70 rounded-xl border border-red-200">
                      <div className="flex items-center gap-1.5 text-slate-800 truncate">
                        <MapPin className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span className="truncate font-medium">{loc.fallbackText}</span>
                      </div>
                      {mapLink && (
                        <a
                          href={mapLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-extrabold text-red-700 hover:text-red-900 inline-flex items-center gap-1 shrink-0 ml-2 hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Map</span>
                        </a>
                      )}
                    </div>
                  )}

                  {/* Care summary tags */}
                  {care && (
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      <span className="bg-red-50 text-rose-800 font-bold px-2 py-0.5 rounded-md border border-red-200">
                        Blood: {care.blood_group || 'O+'}
                      </span>
                      {care.pregnancy_week && (
                        <span className="bg-purple-50 text-purple-800 font-medium px-2 py-0.5 rounded-md border border-purple-200">
                          Wk {care.pregnancy_week}
                        </span>
                      )}
                      {care.allergies?.length > 0 && (
                        <span className="bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded-md">
                          Allergies: {care.allergies.join(', ')}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Lifecycle Events Snippet */}
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-1.5">
                    <div className="flex items-center justify-between text-brand-muted">
                      <span>Timeline Events Recorded:</span>
                      <strong className="text-slate-800">{events.length} stages</strong>
                    </div>
                    {events.length > 0 && (
                      <p className="text-[11px] text-slate-600 truncate">
                        Latest: <strong>{events[events.length - 1].stage.replace(/_/g, ' ')}</strong> - {events[events.length - 1].notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<History className="w-3.5 h-3.5" />}
                    onClick={() => setHistoryReferral({ referral: ref, events })}
                    className="text-xs"
                  >
                    View History ({events.length})
                  </Button>

                  {canContact && (
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<PhoneCall className="w-3.5 h-3.5" />}
                      onClick={() => setContactReferral(ref)}
                      className="text-xs font-bold"
                    >
                      Record Transit Contact
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Record Contact Modal */}
      {contactReferral && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-brand-lavender-light space-y-5 relative">
            <button
              onClick={() => setContactReferral(null)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-text">
                  Record Patient Transit Contact
                </h3>
                <p className="text-xs text-brand-muted">
                  Advance to Stage 3: Patient Contacted
                </p>
              </div>
            </div>

            <form onSubmit={handleContactSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Contact Outcome</label>
                <select
                  value={contactOutcome}
                  onChange={(e) => setContactOutcome(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  <option value="contact_successful">Direct Phone Contact Successful</option>
                  <option value="contacted_via_asha">Contacted via Escort ASHA Worker</option>
                  <option value="in_transit">Ambulance Paramedic Confirmed In-Transit</option>
                  <option value="phone_unreachable">Phone Temporarily Unreachable</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Transit Notes & ETA</label>
                <textarea
                  value={contactNotes}
                  onChange={(e) => setContactNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setContactReferral(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={modalLoading}
                  className="font-bold"
                >
                  {modalLoading ? 'Recording...' : 'Save Transit Update'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyReferral && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-brand-lavender-light space-y-5 max-h-[85vh] overflow-y-auto relative">
            <button
              onClick={() => setHistoryReferral(null)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <History className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-text">
                  Audit Trail: Referral #{historyReferral.referral.id.slice(0, 10)}
                </h3>
                <p className="text-xs text-brand-muted">
                  Reason: {historyReferral.referral.urgency_reason}
                </p>
              </div>
            </div>

            {/* Transmitted SOS Medical Packet & GPS Overview */}
            {((historyReferral.referral.metadata as any)?.patient_location ||
              (historyReferral.referral.metadata as any)?.care_packet_summary) && (
              <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 text-xs space-y-2">
                <div className="flex items-center justify-between font-bold text-purple-950">
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-purple-700" />
                    <span>Emergency Transmitted Data</span>
                  </span>
                  {(historyReferral.referral.metadata as any)?.map_link && (
                    <a
                      href={(historyReferral.referral.metadata as any).map_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-extrabold text-purple-700 hover:text-purple-900 bg-white px-2 py-0.5 rounded-lg border border-purple-200 shadow-2xs"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>GPS Map</span>
                    </a>
                  )}
                </div>

                {(historyReferral.referral.metadata as any)?.patient_location && (
                  <p className="text-slate-700">
                    <strong>Location:</strong> {(historyReferral.referral.metadata as any).patient_location.fallbackText}
                  </p>
                )}

                {(historyReferral.referral.metadata as any)?.care_packet_summary && (
                  <div className="flex flex-wrap gap-2 pt-1 border-t border-purple-200/60">
                    <span className="bg-white px-2 py-0.5 rounded-md font-black text-rose-700 border border-purple-200">
                      Blood: {(historyReferral.referral.metadata as any).care_packet_summary.blood_group || 'O+'}
                    </span>
                    {(historyReferral.referral.metadata as any).care_packet_summary.pregnancy_week && (
                      <span className="bg-white px-2 py-0.5 rounded-md font-semibold text-slate-700 border border-purple-200">
                        Wk {(historyReferral.referral.metadata as any).care_packet_summary.pregnancy_week}
                      </span>
                    )}
                    {(historyReferral.referral.metadata as any).care_packet_summary.allergies?.length > 0 && (
                      <span className="bg-white px-2 py-0.5 rounded-md text-slate-700 border border-purple-200">
                        Allergies: {(historyReferral.referral.metadata as any).care_packet_summary.allergies.join(', ')}
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-3 pt-2">
              {historyReferral.events.map((evt, idx) => (
                <div
                  key={evt.id || idx}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-purple-800 uppercase text-[11px]">
                      {evt.stage.replace(/_/g, ' ')}
                    </span>
                    <span className="font-mono text-[10px] text-brand-muted">
                      {new Date(evt.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} &bull; {new Date(evt.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-slate-800 font-medium">{evt.notes}</p>
                  <p className="text-[10px] text-brand-muted">
                    Recorded by: {evt.actor_name} ({evt.actor_role.replace(/_/g, ' ')})
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
