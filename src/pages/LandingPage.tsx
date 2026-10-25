import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import {
  ArrowRight,
  Heart,
  FileText,
  AlertOctagon,
  Layers,
  ShieldCheck,
  Building2,
  Stethoscope,
  Lock,
  Activity,
  CheckCircle2,
} from 'lucide-react';

export function LandingPage() {

  return (
    <div className="space-y-24 sm:space-y-32 pb-24">
      {/* ============================================================== */}
      {/* HERO SECTION                                                   */}
      {/* ============================================================== */}
      <section className="relative pt-12 sm:pt-20 lg:pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-brand-lavender-light shadow-2xs text-xs font-semibold text-brand-deep">
            <span className="w-2 h-2 rounded-full bg-brand-primary animate-ping" />
            <span>Maternal Healthcare Coordination</span>
            <span className="text-brand-lavender-hover">|</span>
            <span className="text-brand-primary font-bold">Closed-Loop Care</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-brand-text tracking-tight leading-[1.15]">
            No pregnant woman should arrive at a hospital as a{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary via-purple-600 to-brand-deep underline decoration-brand-lavender-light underline-offset-8">
              stranger.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-brand-muted max-w-2xl mx-auto leading-relaxed font-normal">
            Your pregnancy care records, emergency triage handover, and 6-stage hospital referral follow-up — united in one sovereign platform.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link to="/register" className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="lg"
                className="w-full sm:w-auto shadow-md hover:shadow-xl font-bold"
                rightIcon={<ArrowRight className="w-5 h-5" />}
              >
                Get Started
              </Button>
            </Link>

            <Link to="/login" className="w-full sm:w-auto">
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto font-bold bg-white"
              >
                Sign In to Portal
              </Button>
            </Link>
          </div>

          {/* Trust Highlights */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-brand-muted">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Six-Stage Closed-Loop Referrals</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Verifiable Clinical Provenance</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Field-Level Patient Consent</span>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION 1: WHY AN ALERT ALONE IS NOT CARE                      */}
      {/* ============================================================== */}
      <section id="referral-flow" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="bg-gradient-to-br from-brand-deep to-[#36225B] text-white rounded-3xl p-8 sm:p-14 shadow-xl space-y-10">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs uppercase font-extrabold tracking-wider text-brand-lavender-light bg-white/10 px-3 py-1 rounded-full">
              Core Principle
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              &ldquo;An alert is not care. MaatruCare makes sure the care actually happens.&rdquo;
            </h2>
            <p className="text-brand-lavender text-sm sm:text-base leading-relaxed">
              Standard healthcare platforms consider a referral complete the moment an automated SMS is sent. MaatruCare strictly enforces a verifiable 6-stage lifecycle with auditable timestamps, ensuring no mother is lost during transit.
            </p>
          </div>

          {/* 6 Sequential Stages Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white/10 backdrop-blur-xs p-6 rounded-2xl border border-white/10 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-white text-brand-deep flex items-center justify-center font-black text-sm">
                1
              </div>
              <h3 className="font-bold text-base text-white">Help Requested</h3>
              <p className="text-xs text-brand-lavender leading-relaxed">
                Emergency or transfer assistance initiated by mother or ASHA worker with immediate symptoms noted.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xs p-6 rounded-2xl border border-white/10 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-white text-brand-deep flex items-center justify-center font-black text-sm">
                2
              </div>
              <h3 className="font-bold text-base text-white">Hospital Acknowledged</h3>
              <p className="text-xs text-brand-lavender leading-relaxed">
                Tertiary triage coordinator confirms bed readiness and allocates an HDU bay prior to patient arrival.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xs p-6 rounded-2xl border border-white/10 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-white text-brand-deep flex items-center justify-center font-black text-sm">
                3
              </div>
              <h3 className="font-bold text-base text-white">Patient Contacted</h3>
              <p className="text-xs text-brand-lavender leading-relaxed">
                Direct phone or digital contact established with transit team to verify live ETA and maternal stability.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xs p-6 rounded-2xl border border-white/10 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-white text-brand-deep flex items-center justify-center font-black text-sm">
                4
              </div>
              <h3 className="font-bold text-base text-white">Arrival Recorded</h3>
              <p className="text-xs text-brand-lavender leading-relaxed">
                Physical gate reception verified with triage nurse or escort credentials. Zero fabricated arrival claims.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xs p-6 rounded-2xl border border-white/10 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-white text-brand-deep flex items-center justify-center font-black text-sm">
                5
              </div>
              <h3 className="font-bold text-base text-white">Care Status Updated</h3>
              <p className="text-xs text-brand-lavender leading-relaxed">
                Treatment condition, stabilization notes, or labor ward admission documented by clinicians.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xs p-6 rounded-2xl border border-brand-primary/60 space-y-2 ring-2 ring-brand-primary/50">
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-brand-primary text-white flex items-center justify-center font-black text-sm">
                  6
                </div>
                <span className="text-[10px] bg-brand-primary px-2 py-0.5 rounded-full font-bold">Mandatory</span>
              </div>
              <h3 className="font-bold text-base text-white">Follow-up Assigned</h3>
              <p className="text-xs text-brand-lavender leading-relaxed">
                Referral only marked completed after locking in a named community health worker, required action, and due date.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION 2: THREE SOVEREIGN PILLARS                             */}
      {/* ============================================================== */}
      <section id="concepts" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <Badge variant="primary" size="md">
            Architectural Foundation
          </Badge>
          <h2 className="text-3xl font-extrabold text-brand-text tracking-tight">
            Built for Maternal Health Continuity
          </h2>
          <p className="text-base text-brand-muted">
            Three foundational modules working synchronously to eliminate clinical blindspots.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Pillar 1 */}
          <Card className="bg-white border-brand-lavender-light shadow-sm p-8 flex flex-col justify-between space-y-6 hover:border-brand-primary/40 transition-all">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-brand-lavender text-brand-primary flex items-center justify-center shadow-2xs">
                <FileText className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-brand-deep">
                1. Pregnancy Care Packet
              </h3>
              <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                A single digital care profile uniting antenatal visit records, vitals, prescriptions, and daily check-ins with clear clinical provenance.
              </p>
              <ul className="space-y-2 text-xs text-brand-text pt-2">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Data Provenance:</strong> Every field is labeled as patient-confirmed, AI-extracted, or uncertain.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Living Timeline:</strong> Records trimester milestones and antenatal consultations.</span>
                </li>
              </ul>
            </div>
          </Card>

          {/* Pillar 2 */}
          <Card className="bg-white border-brand-lavender-light shadow-sm p-8 flex flex-col justify-between space-y-6 hover:border-brand-primary/40 transition-all">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shadow-2xs">
                <AlertOctagon className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-brand-deep">
                2. Emergency Handover
              </h3>
              <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                Instant immutable handover snapshot created in seconds when danger signs occur, tailored for ambulance staff and triage reception.
              </p>
              <ul className="space-y-2 text-xs text-brand-text pt-2">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span><strong>Critical Vitals & Flags:</strong> Highlights blood group, severe allergies, and recent lab results.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span><strong>QR Triage Pass:</strong> Instant admission scan prevents repeating questions during transit.</span>
                </li>
              </ul>
            </div>
          </Card>

          {/* Pillar 3 */}
          <Card className="bg-white border-brand-lavender-light shadow-sm p-8 flex flex-col justify-between space-y-6 hover:border-brand-primary/40 transition-all">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-purple-50 text-brand-deep flex items-center justify-center shadow-2xs">
                <Layers className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-brand-deep">
                3. Closed-Loop Referral
              </h3>
              <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                Referral coordination governed by a strict 6-stage lifecycle. An alert alone is never considered a completed referral.
              </p>
              <ul className="space-y-2 text-xs text-brand-text pt-2">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                  <span><strong>SLA Safety Clocks:</strong> Detects stalled referrals before timing breaches become fatal.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                  <span><strong>Mandatory Ownership:</strong> Requires named follow-up owner before closure.</span>
                </li>
              </ul>
            </div>
          </Card>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION 3: WHO MAATRUCARE SERVES                               */}
      {/* ============================================================== */}
      <section id="who-its-for" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <Badge variant="primary" size="md">
            Stakeholders
          </Badge>
          <h2 className="text-3xl font-extrabold text-brand-text tracking-tight">
            Who MaatruCare Serves
          </h2>
          <p className="text-base text-brand-muted">
            Designed for the three core roles powering maternal health delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Persona 1 */}
          <Card className="bg-white border-brand-lavender-light p-8 shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <Heart className="w-6 h-6 fill-rose-500" />
              </div>
              <h3 className="text-lg font-bold text-brand-deep">
                Expectant Mothers & Families
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed">
                Take complete ownership of your pregnancy journey. Arrive at any hospital with your full medical context, medications, and allergies instantly available to doctors.
              </p>
              <ul className="text-xs space-y-2 text-brand-text pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Personal pregnancy care packet</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>One-touch SOS emergency pass</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Granular field-level consent</span>
                </li>
              </ul>
            </div>
            <div className="pt-4 border-t border-slate-100 text-xs text-brand-muted">
              Role: Patient Portal
            </div>
          </Card>

          {/* Persona 2 */}
          <Card className="bg-white border-brand-lavender-light p-8 shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Stethoscope className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-brand-deep">
                ASHA & ANM Healthcare Workers
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed">
                Empower grassroots healthcare workers with streamlined tools to record home visits, monitor trimester progress, and coordinate seamless tertiary transfers.
              </p>
              <ul className="text-xs space-y-2 text-brand-text pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Assigned sector roster</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Antenatal check-in recording</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Post-discharge follow-up execution</span>
                </li>
              </ul>
            </div>
            <div className="pt-4 border-t border-slate-100 text-xs text-brand-muted">
              Role: Community ASHA Workspace
            </div>
          </Card>

          {/* Persona 3 */}
          <Card className="bg-white border-brand-lavender-light p-8 shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-brand-deep">
                Hospital Coordinators & Clinicians
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed">
                Eliminate blind arrival emergencies. Receive pre-arrival clinical packets, manage triage queues, and ensure no patient is discharged without assigned follow-up.
              </p>
              <ul className="text-xs space-y-2 text-brand-text pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Pre-arrival bay & bed reservation</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Gate arrival verification</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Mandatory follow-up assignment</span>
                </li>
              </ul>
            </div>
            <div className="pt-4 border-t border-slate-100 text-xs text-brand-muted">
              Role: Hospital Triage Desk
            </div>
          </Card>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION 4: PRIVACY, CONSENT & DATA SOVEREIGNTY                 */}
      {/* ============================================================== */}
      <section id="privacy" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="bg-white rounded-3xl border border-brand-lavender-light p-8 sm:p-12 shadow-sm space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-brand-lavender-light pb-8">
            <div className="space-y-2 max-w-2xl">
              <Badge variant="success" size="md">
                Privacy & Data Governance
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-text tracking-tight">
                Privacy, Consent and Patient Rights by Design
              </h2>
              <p className="text-sm text-brand-muted leading-relaxed">
                Maternal health data is extraordinarily sensitive. MaatruCare is engineered with strict consent boundaries, zero unauthorized sharing, and database-layer cryptographic isolation.
              </p>
            </div>

            <div className="shrink-0 p-4 rounded-2xl bg-brand-lavender/60 border border-brand-lavender-light flex items-center gap-3">
              <Lock className="w-7 h-7 text-brand-primary" />
              <div className="text-xs">
                <strong className="block text-brand-deep">PostgreSQL Row-Level Security</strong>
                <span className="text-brand-muted">Enforced on every query</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <div className="space-y-2 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-brand-deep flex items-center gap-1.5 text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Granular Field-Level Consent
              </span>
              <p className="text-brand-muted leading-relaxed">
                Patients independently authorize which sections (e.g. reproductive history, family contacts, diagnostic scans) can be shared during hospital handovers.
              </p>
            </div>

            <div className="space-y-2 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-brand-deep flex items-center gap-1.5 text-sm">
                <ShieldCheck className="w-4 h-4 text-brand-primary" />
                Clinical Access Barrier
              </span>
              <p className="text-brand-muted leading-relaxed">
                Trusted family contacts receive transit and referral alerts only; direct query access to medical scans, lab values, and clinical notes is strictly blocked.
              </p>
            </div>

            <div className="space-y-2 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-brand-deep flex items-center gap-1.5 text-sm">
                <Activity className="w-4 h-4 text-emerald-600" />
                Immutable Audit Trail
              </span>
              <p className="text-brand-muted leading-relaxed">
                Every record access, report viewing, handover generation, and referral transition is permanently recorded with actor identity and timestamp.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION 5: CALL TO ACTION BANNER                               */}
      {/* ============================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-brand-primary to-brand-deep text-white rounded-3xl p-8 sm:p-14 text-center space-y-6 shadow-xl">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight max-w-2xl mx-auto">
            Ready to experience connected maternal care?
          </h2>
          <p className="text-brand-lavender text-base max-w-xl mx-auto">
            Sign in to your role-specific portal or inspect our system health diagnostics.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link to="/login">
              <Button
                variant="secondary"
                size="lg"
                className="font-bold text-brand-deep hover:bg-white shadow-md"
              >
                Sign In to Portal
              </Button>
            </Link>
            <Link to="/status">
              <Button
                variant="outline"
                size="lg"
                className="border-white/30 text-white hover:bg-white/10"
                leftIcon={<Activity className="w-4 h-4 text-emerald-400" />}
              >
                System Diagnostics (/status)
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
