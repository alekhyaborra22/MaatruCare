import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ReferralRecord, AshaPatientAssignment } from '../../types';
import { getAssignedPatients } from '../../services/ashaService';
import { getPatientReferrals } from '../../services/referralService';
import { RequestReferralModal } from '../../components/referrals/RequestReferralModal';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import {
  Layers,
  PlusCircle,
  Building2,
  ArrowRight
} from 'lucide-react';

export function AshaReferralsPage() {
  const { user } = useAuth();
  const ashaWorkerId = user?.id || 'asha-worker-demo-001';

  const [patients, setPatients] = useState<AshaPatientAssignment[]>([]);
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [targetPatientId, setTargetPatientId] = useState<string>('');

  const loadData = async () => {
    setLoading(true);
    try {
      const assigned = await getAssignedPatients(ashaWorkerId);
      setPatients(assigned);

      // Collect referrals for all assigned patients in sector
      const allRefs: ReferralRecord[] = [];
      for (const p of assigned) {
        try {
          const refs = await getPatientReferrals(p.patient_id);
          allRefs.push(...refs);
        } catch {
          // ignore individual query fails
        }
      }
      setReferrals(allRefs);
      if (assigned.length > 0) {
        setTargetPatientId(assigned[0].patient_id);
      }
    } catch (err) {
      console.error('Error loading referrals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [ashaWorkerId]);

  const targetPatient = patients.find((p) => p.patient_id === targetPatientId);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-800 to-indigo-900 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Layers className="w-4 h-4 fill-white" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-200">
              Tertiary Transfer Desk
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Sector Emergency Referrals
          </h1>
          <p className="text-xs sm:text-sm text-purple-100 max-w-xl leading-relaxed">
            Coordinate emergency and routine maternal transfers to First Referral Units (FRUs) and District Tertiary Hospitals with pre-arrival bed reservation.
          </p>
        </div>

        <Button
          variant="emergency"
          size="md"
          leftIcon={<PlusCircle className="w-4 h-4" />}
          onClick={() => setIsModalOpen(true)}
          className="font-bold shadow-md shadow-red-950/20 shrink-0"
        >
          Initiate Hospital Referral
        </Button>
      </div>

      {/* Referrals List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] space-y-3">
          <LoadingSpinner size="lg" />
          <p className="text-xs text-brand-muted">Loading sector referrals...</p>
        </div>
      ) : referrals.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-brand-lavender-light space-y-3">
          <Layers className="w-12 h-12 text-purple-400 mx-auto" />
          <h3 className="text-base font-bold text-brand-text">No Referrals Active</h3>
          <p className="text-xs text-brand-muted max-w-sm mx-auto">
            When high-risk obstetric conditions require specialized hospital care, initiate an emergency referral here.
          </p>
          <Button
            variant="emergency"
            size="sm"
            leftIcon={<PlusCircle className="w-4 h-4" />}
            onClick={() => setIsModalOpen(true)}
            className="font-bold"
          >
            Initiate Urgent Referral
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-brand-text">
              Sector Referrals ({referrals.length})
            </h2>
            <span className="text-xs text-brand-muted">6-Stage Lifecycle Enforced</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {referrals.map((ref) => {
              const isClosed = ref.current_stage === 'follow_up_assigned';
              return (
                <Card
                  key={ref.id}
                  className="bg-white border-brand-lavender-light p-6 shadow-sm space-y-4 hover:border-purple-300 transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-purple-700">
                          #{ref.id.slice(0, 10)}
                        </span>
                        <Badge
                          variant={isClosed ? 'success' : 'primary'}
                          size="sm"
                        >
                          {ref.current_stage.replace(/_/g, ' ').toUpperCase()}
                        </Badge>
                      </div>
                      <h3 className="font-bold text-base text-brand-text mt-1">
                        {ref.facility_name || 'District Hospital'}
                      </h3>
                      <p className="text-xs text-brand-muted">
                        Reason: {ref.urgency_reason}
                      </p>
                    </div>

                    <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-brand-muted">Initiated By:</span>
                      <strong className="text-brand-text">{ref.created_by}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-brand-muted">Initiated At:</span>
                      <strong className="text-brand-text">
                        {new Date(ref.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} &bull; {new Date(ref.created_at).toLocaleDateString()}
                      </strong>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-brand-muted font-medium">
                      Status: {isClosed ? 'Follow-up Assigned (Closed Loop)' : 'In Progress'}
                    </span>
                    <span className="font-bold text-purple-700 inline-flex items-center gap-1">
                      <span>Track Lifecycle</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Request Referral Modal */}
      {isModalOpen && (
        <RequestReferralModal
          patientId={targetPatientId || 'synthetic-patient-001'}
          patientName={targetPatient?.patient_name || 'Expectant Mother'}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onReferralCreated={() => {
            setIsModalOpen(false);
            loadData();
          }}
        />
      )}
    </div>
  );
}
