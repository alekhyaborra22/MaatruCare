import { useState, useEffect } from 'react';
import {
  EmergencyHandoverPacket,
  OneTapEmergencyResponseState,
} from '../../types';
import {
  activateOneTapEmergency,
  getActiveOneTapEmergency,
} from '../../services/oneTapEmergencyService';
import { ActiveEmergencyStatusModal } from './ActiveEmergencyStatusModal';
import {
  AlertOctagon,
  PhoneCall,
  Radio,
  ArrowRight,
  HeartPulse,
  Activity,
  CheckCircle2,
} from 'lucide-react';

interface SosEmergencyButtonProps {
  patientId: string;
  patientName?: string;
  onPacketGenerated?: (packet: EmergencyHandoverPacket) => void;
  onEmergencyActivated?: (state: OneTapEmergencyResponseState) => void;
}

export function SosEmergencyButton({
  patientId,
  patientName = 'Expectant Mother',
  onPacketGenerated,
  onEmergencyActivated,
}: SosEmergencyButtonProps) {
  const [activeEmergency, setActiveEmergency] = useState<OneTapEmergencyResponseState | null>(null);
  const [isActivating, setIsActivating] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);

  // Load any existing active emergency on mount or patient change
  useEffect(() => {
    let isMounted = true;
    async function checkActive() {
      const existing = await getActiveOneTapEmergency(patientId);
      if (isMounted && existing && existing.isActive) {
        setActiveEmergency(existing);
      }
    }
    checkActive();
    return () => {
      isMounted = false;
    };
  }, [patientId]);

  /**
   * CORE PRINCIPLE: ONE TAP, AUTOMATIC EMERGENCY RESPONSE
   * No forms, no hospital dropdowns, no multi-step confirmations, no report uploads.
   * Immediately activates the emergency in the background and opens the live status screen.
   */
  const handleOneTapSos = async () => {
    if (activeEmergency?.isActive) {
      // If already active, open the live status screen immediately
      setShowStatusModal(true);
      return;
    }

    setIsActivating(true);
    try {
      const emergencyState = await activateOneTapEmergency({
        patientId,
        patientName,
      });

      setActiveEmergency(emergencyState);
      setShowStatusModal(true);

      if (emergencyState.handoverPacket && onPacketGenerated) {
        onPacketGenerated(emergencyState.handoverPacket);
      }

      if (onEmergencyActivated) {
        onEmergencyActivated(emergencyState);
      }
    } catch (err) {
      console.error('One-Tap Emergency Activation failed:', err);
    } finally {
      setIsActivating(false);
    }
  };

  const handleStandDown = () => {
    setActiveEmergency(null);
    setShowStatusModal(false);
  };

  const isEmergencyLive = Boolean(activeEmergency?.isActive);

  return (
    <>
      {/* ============================================================== */}
      {/* STANDALONE PROMINENT SOS EMERGENCY BANNER                      */}
      {/* Positioned prominently at the top of the Pregnant Woman dashboard */}
      {/* ============================================================== */}
      <div
        className={`relative overflow-hidden rounded-3xl p-5 sm:p-7 shadow-xl transition-all border-2 ${
          isEmergencyLive
            ? 'bg-gradient-to-r from-red-700 via-rose-700 to-red-900 text-white shadow-red-900/40 border-red-400 ring-4 ring-red-500/20'
            : 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white shadow-red-900/25 border-red-400/40'
        }`}
      >
        {/* Subtle background emergency pulse accent */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div
              className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/20 backdrop-blur-xs border border-white/30 flex items-center justify-center shrink-0 shadow-inner ${
                isEmergencyLive ? 'animate-bounce' : 'animate-pulse'
              }`}
            >
              <AlertOctagon className="w-8 h-8 sm:w-9 sm:h-9 text-white stroke-[2.4]" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest shadow-xs ${
                    isEmergencyLive
                      ? 'bg-white text-red-700 animate-pulse'
                      : 'bg-white text-red-700 border border-white/50'
                  }`}
                >
                  {isEmergencyLive ? 'SOS Active — Coordination in Progress' : 'Immediate Emergency Action'}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-red-100">
                  <HeartPulse className="w-3.5 h-3.5" /> High-Priority Protocol
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                {isEmergencyLive ? 'ACTIVE EMERGENCY IN PROGRESS' : 'SOS EMERGENCY — ONE TAP RESPONSE'}
              </h2>

              <p className="text-xs sm:text-sm text-red-100 max-w-xl leading-relaxed">
                {isEmergencyLive ? (
                  <span>
                    Referral #{activeEmergency?.referral?.id.slice(0, 10)} active with{' '}
                    <strong>{activeEmergency?.selectedFacility?.name}</strong>. Real-time location & care packet transmitted.
                  </span>
                ) : (
                  <span>
                    Experiencing acute complications? Tap once. MaatruCare automatically captures your location, identifies the nearest maternity hospital, seals your care packet, and alerts emergency coordinators.
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            {/* Direct Dial Emergency Helpline Button (Always Visible) */}
            <a
              href="tel:108"
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold text-xs sm:text-sm transition-all"
              title="Call 108 Emergency Ambulance"
            >
              <PhoneCall className="w-4 h-4 text-emerald-300 animate-bounce" />
              <span>Call 108 Ambulance</span>
            </a>

            {/* Standalone One-Tap SOS Trigger / Status Button */}
            {isEmergencyLive ? (
              <button
                onClick={() => setShowStatusModal(true)}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-white text-red-700 hover:bg-red-50 active:scale-[0.98] font-black text-sm sm:text-base shadow-lg shadow-red-950/40 transition-all border-2 border-white ring-2 ring-red-400"
                aria-label="View Active Emergency Status"
              >
                <Radio className="w-4 h-4 text-red-600 animate-ping shrink-0" />
                <span>VIEW EMERGENCY STATUS</span>
                <ArrowRight className="w-4 h-4 text-red-700" />
              </button>
            ) : (
              <button
                onClick={handleOneTapSos}
                disabled={isActivating}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-white text-red-700 hover:bg-red-50 active:scale-[0.98] font-black text-sm sm:text-base shadow-lg shadow-red-950/40 transition-all border-2 border-white disabled:opacity-75"
                aria-label="One-Tap Activate SOS Emergency"
              >
                {isActivating ? (
                  <>
                    <Activity className="w-4 h-4 animate-spin text-red-700" />
                    <span>ACTIVATING SOS...</span>
                  </>
                ) : (
                  <>
                    <span className="w-3 h-3 rounded-full bg-red-600 animate-ping shrink-0" />
                    <span>ACTIVATE SOS</span>
                    <ArrowRight className="w-4 h-4 text-red-700" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Live coordination sub-bar if emergency is active */}
        {isEmergencyLive && (
          <div className="mt-4 pt-3 border-t border-white/20 flex flex-wrap items-center justify-between gap-2 text-xs text-red-100">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                Hospital Alerted: <strong>{activeEmergency?.selectedFacility?.name}</strong>
              </span>
              <span className="hidden sm:inline">&bull;</span>
              <span className="hidden sm:inline">
                Status: <strong>{activeEmergency?.referral?.current_stage.replace(/_/g, ' ').toUpperCase()}</strong>
              </span>
            </div>

            <button
              onClick={() => setShowStatusModal(true)}
              className="text-white underline font-bold hover:text-red-200"
            >
              Open Live Triage Stepper &rarr;
            </button>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* ACTIVE EMERGENCY STATUS SCREEN MODAL                           */}
      {/* ============================================================== */}
      <ActiveEmergencyStatusModal
        isOpen={showStatusModal}
        state={activeEmergency}
        onClose={() => setShowStatusModal(false)}
        onStandDown={handleStandDown}
      />
    </>
  );
}
