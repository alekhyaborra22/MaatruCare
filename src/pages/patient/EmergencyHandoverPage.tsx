import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Card, CardTitle } from '../../components/ui/Card';
import { Alert } from '../../components/ui/Alert';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { DataProvenanceBadge } from '../../components/care-packet/DataProvenanceBadge';
import { EmergencyHandoverModal } from '../../components/handover/EmergencyHandoverModal';
import { EmergencyHandoverPacket } from '../../types';
import { getPatientHandoverPackets, getPatientAuditLogs } from '../../services/handoverService';
import {
  PhoneCall,
  AlertOctagon,
  ShieldCheck,
  Lock,
  Printer,
  QrCode,
  FileText,
  Clock,
  Heart,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export function EmergencyHandoverPage() {
  const { user, profile } = useAuth();
  const patientId = user?.id || profile?.id || 'synthetic-patient-001';

  const [packets, setPackets] = useState<EmergencyHandoverPacket[]>([]);
  const [selectedPacket, setSelectedPacket] = useState<EmergencyHandoverPacket | null>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, [patientId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pkts, logs] = await Promise.all([
        getPatientHandoverPackets(patientId),
        getPatientAuditLogs(patientId),
      ]);
      setPackets(pkts);
      if (pkts.length > 0 && !selectedPacket) {
        setSelectedPacket(pkts[0]);
      }
      setAuditLogs(logs);
    } finally {
      setLoading(false);
    }
  };

  const handlePacketCreated = (newPacket: EmergencyHandoverPacket) => {
    setPackets([newPacket, ...packets]);
    setSelectedPacket(newPacket);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/patient/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:text-brand-deep"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Maternal Care Dashboard
        </Link>
        <span className="text-xs text-brand-muted">
          Patient ID: #{patientId.slice(0, 8)}
        </span>
      </div>

      {/* Emergency Alert Header Banner */}
      <div className="bg-gradient-to-r from-red-600 via-brand-emergency to-red-800 text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <AlertOctagon className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-red-200">
              Closed-Loop Emergency Handover
            </span>
            <Badge variant="emergency" size="sm" className="bg-white/20 text-white border-white/30">
              Live Triage Pass
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Emergency Handover Packet Portal
          </h1>
          <p className="text-xs sm:text-sm text-red-100 max-w-xl leading-relaxed">
            Generate and review verifiable clinical handover packets with exact provenance, reported danger symptoms, and authorized emergency escorts for admitting hospitals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="tel:108"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold uppercase tracking-wider bg-white text-red-700 hover:bg-red-50 shadow-lg shadow-red-950/20 active:scale-95 transition-all"
          >
            <PhoneCall className="w-4 h-4 fill-red-700" />
            Emergency Call: 108
          </a>

          <Button
            variant="outline"
            size="md"
            onClick={() => setIsModalOpen(true)}
            leftIcon={<AlertOctagon className="w-4 h-4" />}
            className="border-white/40 text-white hover:bg-white/10"
          >
            Generate New Packet
          </Button>
        </div>
      </div>

      {/* Disclaimer */}
      <Alert variant="emergency" className="text-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-red-700 shrink-0" />
          <span>
            <strong>Emergency Calling Protocol:</strong> The emergency call action opens your device dialler (108 / 102). Hospital ambulance dispatch requires direct telephone verbal coordination.
          </span>
        </div>
      </Alert>

      {loading ? (
        <div className="py-16">
          <LoadingSpinner size="lg" label="Loading emergency handover records..." />
        </div>
      ) : packets.length === 0 ? (
        <Card className="p-12 text-center border-2 border-dashed border-red-200 bg-red-50/20 space-y-4">
          <AlertOctagon className="w-12 h-12 text-red-400 mx-auto" />
          <div>
            <h3 className="text-base font-bold text-gray-900">No Emergency Handover Packets Created Yet</h3>
            <p className="text-xs text-gray-500 max-w-md mx-auto mt-1">
              Create an immutable snapshot of your vital maternal records, reported symptoms, and emergency escorts ready for hospital presentation.
            </p>
          </div>
          <Button
            variant="emergency"
            onClick={() => setIsModalOpen(true)}
            leftIcon={<AlertOctagon className="w-4 h-4" />}
            className="font-bold"
          >
            Prepare Emergency Handover Packet
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Packets History List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-brand-text flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-primary" />
                Handover Snapshots ({packets.length})
              </h3>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsModalOpen(true)}
                className="text-xs"
              >
                + New Snapshot
              </Button>
            </div>

            <div className="space-y-3">
              {packets.map((pkt) => (
                <div
                  key={pkt.id}
                  onClick={() => setSelectedPacket(pkt)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    selectedPacket?.id === pkt.id
                      ? 'bg-purple-50/70 border-brand-primary shadow-sm'
                      : 'bg-white border-brand-lavender-light hover:border-brand-primary/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-xs font-bold text-brand-deep">
                      #{pkt.id.slice(0, 12)}
                    </span>
                    <Badge
                      variant={pkt.status === 'shared' ? 'success' : 'warning'}
                      size="sm"
                    >
                      {pkt.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-600 flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    <span>{new Date(pkt.created_at).toLocaleString()}</span>
                  </div>
                  <div className="mt-2 text-xs font-medium text-brand-text flex items-center justify-between">
                    <span>Week {pkt.snapshot_data.pregnancy_week} • Blood: {pkt.snapshot_data.blood_group}</span>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>

            {/* Audit Logs Summary */}
            <Card className="p-4 border-brand-lavender-light bg-brand-lavender/20 space-y-3">
              <CardTitle className="text-xs font-bold text-brand-deep flex items-center gap-1.5 uppercase tracking-wider">
                <Lock className="w-3.5 h-3.5 text-brand-primary" />
                Security Audit Log
              </CardTitle>
              <div className="space-y-2 text-[11px] text-gray-600">
                {auditLogs.slice(0, 4).map((log, idx) => (
                  <div key={idx} className="flex items-center justify-between border-b border-brand-lavender-light pb-1">
                    <span className="font-mono text-brand-deep">{log.event_type}</span>
                    <span className="text-gray-400">{new Date(log.created_at).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Active Packet Clinical Inspection View */}
          {selectedPacket && (
            <div className="lg:col-span-2 space-y-6">
              <Card className="p-6 border-brand-lavender-light shadow-md bg-white space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2 py-0.5 rounded">
                        {selectedPacket.snapshot_data.triage_urgency} Triage
                      </span>
                      <span className="font-mono text-xs text-gray-500 font-semibold">
                        ID: {selectedPacket.id}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">
                      Emergency Clinical Admission Snapshot
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.print()}
                      leftIcon={<Printer className="w-3.5 h-3.5" />}
                      className="text-xs"
                    >
                      Print Slip
                    </Button>
                  </div>
                </div>

                {/* Core Parameters */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-purple-50/50 border border-purple-100">
                    <span className="text-[11px] text-gray-500 block">Patient Name</span>
                    <span className="text-sm font-bold text-gray-900 block">
                      {selectedPacket.snapshot_data.patient_name}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-purple-50/50 border border-purple-100">
                    <span className="text-[11px] text-gray-500 block">Blood Group</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-red-700">
                        {selectedPacket.snapshot_data.blood_group}
                      </span>
                      <DataProvenanceBadge
                        provenance={selectedPacket.snapshot_data.provenance_map.blood_group}
                      />
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-purple-50/50 border border-purple-100">
                    <span className="text-[11px] text-gray-500 block">Gestational Age</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-brand-primary">
                        Week {selectedPacket.snapshot_data.pregnancy_week}
                      </span>
                      <DataProvenanceBadge
                        provenance={selectedPacket.snapshot_data.provenance_map.pregnancy_week}
                      />
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-purple-50/50 border border-purple-100">
                    <span className="text-[11px] text-gray-500 block">Due Date</span>
                    <span className="text-sm font-bold text-gray-900 block">
                      {selectedPacket.snapshot_data.estimated_due_date
                        ? new Date(selectedPacket.snapshot_data.estimated_due_date).toLocaleDateString()
                        : 'Unrecorded'}
                    </span>
                  </div>
                </div>

                {/* Symptoms */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-red-700 flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5" />
                    Reported Danger Symptoms
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedPacket.snapshot_data.symptoms.length > 0 ? (
                      selectedPacket.snapshot_data.symptoms.map((s, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-100 text-red-900 border border-red-200"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-500 italic">None reported.</span>
                    )}
                  </div>
                </div>

                {/* Clinical Notes & Allergies */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-1">
                    <span className="font-bold text-gray-900 block">Known Allergies</span>
                    <p className="text-gray-600">
                      {selectedPacket.snapshot_data.allergies.length > 0
                        ? selectedPacket.snapshot_data.allergies.join(', ')
                        : 'None included in consent snapshot.'}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-1">
                    <span className="font-bold text-gray-900 block">Active Medications</span>
                    <p className="text-gray-600">
                      {selectedPacket.snapshot_data.medications.length > 0
                        ? selectedPacket.snapshot_data.medications.join(', ')
                        : 'None included in consent snapshot.'}
                    </p>
                  </div>
                </div>

                {/* Authorized Emergency Contacts */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-brand-deep">
                    Authorized Emergency Escorts ({selectedPacket.snapshot_data.emergency_contacts.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {selectedPacket.snapshot_data.emergency_contacts.map((c, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 flex items-center justify-between"
                      >
                        <div>
                          <strong className="text-emerald-950 block">{c.name}</strong>
                          <span className="text-[11px] text-emerald-800">{c.relationship}</span>
                        </div>
                        <a
                          href={`tel:${c.phone_number}`}
                          className="font-mono text-xs font-bold text-emerald-700 bg-white px-2 py-1 rounded border border-emerald-200"
                        >
                          {c.phone_number}
                        </a>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Triage QR Token */}
                <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 text-brand-primary flex items-center justify-center">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-brand-text block">
                        Admitting Triage Fast-Pass Token
                      </span>
                      <span className="font-mono text-xs font-bold text-purple-700">
                        MAATRU-EMERG-{selectedPacket.id.slice(-6).toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <Badge variant="success" size="sm">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Triage Ready
                  </Badge>
                </div>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      <EmergencyHandoverModal
        patientId={patientId}
        patientName={profile?.full_name || 'Expectant Mother'}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onPacketCreated={handlePacketCreated}
      />
    </div>
  );
}
