import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { DashboardPreview } from '../components/dashboard-preview/DashboardPreview';
import { 
  ArrowRight, 
  FileText, 
  AlertOctagon, 
  Layers, 
  ShieldCheck, 
  Users, 
  Clock, 
  Sparkles, 
  CheckCircle2, 
  Lock, 
  Eye, 
  Stethoscope, 
  Activity,
  Heart,
  Building2
} from 'lucide-react';

export function LandingPage() {
  const scrollTo = (id: string) => {
    const elem = document.querySelector(id);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-20 sm:space-y-28 pb-20">
      {/* HERO SECTION */}
      <section className="relative pt-12 sm:pt-20 lg:pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-brand-lavender-light shadow-sm text-xs font-semibold text-brand-deep">
            <span className="w-2 h-2 rounded-full bg-brand-primary animate-ping" />
            <span>Maternal Healthcare Coordination Platform</span>
            <span className="text-brand-lavender-hover">|</span>
            <span className="text-brand-primary font-bold">Hackathon Prototype</span>
          </div>

          {/* Exact Required Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-brand-text tracking-tight leading-[1.15]">
            No pregnant woman should arrive at a hospital as a{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary via-purple-600 to-brand-deep underline decoration-brand-lavender-light underline-offset-8">
              stranger.
            </span>
          </h1>

          {/* Exact Required Description */}
          <p className="text-lg sm:text-xl text-brand-muted max-w-2xl mx-auto leading-relaxed font-normal">
            Your pregnancy information, emergency handover and referral follow-up — connected in one place.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={() => scrollTo('#preview')}
              className="w-full sm:w-auto"
            >
              <Button
                variant="primary"
                size="lg"
                className="w-full sm:w-auto shadow-md hover:shadow-xl hover:shadow-brand-primary/25"
                rightIcon={<ArrowRight className="w-5 h-5" />}
              >
                Get Started
              </Button>
            </button>

            <button
              onClick={() => scrollTo('#concepts')}
              className="w-full sm:w-auto"
            >
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto"
              >
                Explore How It Works
              </Button>
            </button>
          </div>

          {/* Trust Highlights */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-brand-muted">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-brand-success" />
              <span>Six-Stage Closed-Loop Referrals</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-brand-success" />
              <span>Verifiable Clinical Provenance</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-brand-success" />
              <span>Granular Field-Level Consent</span>
            </div>
          </div>
        </div>

        {/* REALISTIC DASHBOARD PREVIEW */}
        <div className="mt-14 sm:mt-18">
          <div className="text-center mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-muted">
              Interactive Component Preview (Live UI)
            </span>
          </div>
          <DashboardPreview />
        </div>
      </section>

      {/* THREE CENTRAL PRODUCT CONCEPTS */}
      <section id="concepts" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <Badge variant="primary" size="md">
            The Three Pillars
          </Badge>
          <h2 className="text-3xl font-extrabold text-brand-text tracking-tight">
            Built for Continuity of Maternal Care
          </h2>
          <p className="text-base text-brand-muted">
            Three foundational architectural modules working synchronously to eliminate clinical blindspots.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Concept 1: Pregnancy Care Packet */}
          <Card className="bg-white border-brand-lavender-light shadow-card p-8 flex flex-col justify-between hoverEffect">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-brand-lavender text-brand-primary flex items-center justify-center">
                <FileText className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-brand-deep">
                1. Pregnancy Care Packet
              </h3>
              <p className="text-sm text-brand-muted leading-relaxed">
                A single, comprehensive digital care profile uniting antenatal visit records, vitals, prescriptions, and daily check-ins.
              </p>
              <ul className="space-y-2 text-xs text-brand-text pt-2">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-success shrink-0 mt-0.5" />
                  <span><strong>Data Provenance:</strong> Clearly tags data as patient-confirmed, AI-extracted, or uncertain.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-success shrink-0 mt-0.5" />
                  <span><strong>Living Timeline:</strong> Records each trimester milestone and clinical consultation.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-success shrink-0 mt-0.5" />
                  <span><strong>Self-Correction:</strong> Mothers can review and flag discrepancies directly.</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-brand-lavender text-xs font-semibold text-brand-primary">
              Standardized Clinical Summary &rarr;
            </div>
          </Card>

          {/* Concept 2: Emergency Handover */}
          <Card className="bg-white border-brand-lavender-light shadow-card p-8 flex flex-col justify-between hoverEffect">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-red-50 text-brand-emergency flex items-center justify-center">
                <AlertOctagon className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-brand-deep">
                2. Emergency Handover
              </h3>
              <p className="text-sm text-brand-muted leading-relaxed">
                Instant immutable handover snapshot created in seconds when danger signs occur, tailored for ambulance staff and triage desks.
              </p>
              <ul className="space-y-2 text-xs text-brand-text pt-2">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-emergency shrink-0 mt-0.5" />
                  <span><strong>Critical Vitals & Flags:</strong> Highlights blood group, severe allergies, and recent lab results.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-emergency shrink-0 mt-0.5" />
                  <span><strong>Consent-Guarded:</strong> Only shares what the patient has authorized.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-emergency shrink-0 mt-0.5" />
                  <span><strong>Zero Confusion:</strong> Prevents emergency triage teams from repeating critical questions during transit.</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-brand-lavender text-xs font-semibold text-brand-emergency">
              Rapid Triage Readiness &rarr;
            </div>
          </Card>

          {/* Concept 3: Closed-Loop Referral Tracking */}
          <Card className="bg-white border-brand-lavender-light shadow-card p-8 flex flex-col justify-between hoverEffect">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-purple-50 text-brand-deep flex items-center justify-center">
                <Layers className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-brand-deep">
                3. Closed-Loop Tracking
              </h3>
              <p className="text-sm text-brand-muted leading-relaxed">
                Referral coordination governed by a strict 6-stage lifecycle. An alert alone is never considered a completed referral.
              </p>
              <ul className="space-y-2 text-xs text-brand-text pt-2">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                  <span><strong>6 Explicit Stages:</strong> From help requested to follow-up assignment.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                  <span><strong>Mandatory Ownership:</strong> Requires named follow-up owner before closure.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                  <span><strong>SLA & Escalation:</strong> Detects stalled referrals before delays turn fatal.</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-brand-lavender text-xs font-semibold text-brand-deep">
              Full Accountability Cycle &rarr;
            </div>
          </Card>
        </div>
      </section>

      {/* 6-STAGE REFERRAL DETAILED BREAKDOWN */}
      <section id="referral-flow" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="bg-gradient-to-br from-brand-deep to-[#36225B] text-white rounded-3xl p-8 sm:p-12 shadow-xl">
          <div className="max-w-3xl space-y-4 mb-10">
            <span className="text-xs uppercase font-bold tracking-wider text-brand-lavender-light bg-white/10 px-3 py-1 rounded-full">
              Core Product Differentiator
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Why an Alert Alone Is Not a Referral
            </h2>
            <p className="text-brand-lavender text-sm sm:text-base leading-relaxed">
              Standard healthcare systems stop at sending an SMS alert. MaatruCare strictly enforces all 6 stages with auditable timestamps, preventing pregnant mothers from falling through the cracks during transit.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white/10 backdrop-blur-sm p-5 rounded-2xl border border-white/10 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-white text-brand-deep flex items-center justify-center font-bold text-sm">
                1
              </div>
              <h4 className="font-bold text-base text-white">Help Requested</h4>
              <p className="text-xs text-brand-lavender leading-relaxed">
                Emergency or transfer assistance initiated by the patient or ASHA worker with immediate symptoms noted.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-5 rounded-2xl border border-white/10 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-white text-brand-deep flex items-center justify-center font-bold text-sm">
                2
              </div>
              <h4 className="font-bold text-base text-white">Hospital Acknowledged</h4>
              <p className="text-xs text-brand-lavender leading-relaxed">
                Tertiary facility triage coordinator acknowledges receipt and prepares clinical staff and bed allocation.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-5 rounded-2xl border border-white/10 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-white text-brand-deep flex items-center justify-center font-bold text-sm">
                3
              </div>
              <h4 className="font-bold text-base text-white">Patient Contacted</h4>
              <p className="text-xs text-brand-lavender leading-relaxed">
                Direct verbal or digital contact established with patient or escort in transit to confirm ETA and status.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-5 rounded-2xl border border-white/10 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-white text-brand-deep flex items-center justify-center font-bold text-sm">
                4
              </div>
              <h4 className="font-bold text-base text-white">Arrival Recorded</h4>
              <p className="text-xs text-brand-lavender leading-relaxed">
                Verified in-person gate entry and triage reception recorded by hospital staff. No fabricated confirmations.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-5 rounded-2xl border border-white/10 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-white text-brand-deep flex items-center justify-center font-bold text-sm">
                5
              </div>
              <h4 className="font-bold text-base text-white">Care Status Updated</h4>
              <p className="text-xs text-brand-lavender leading-relaxed">
                Treatment milestones, stabilization notes, and admission status documented by authorized clinicians.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-5 rounded-2xl border border-brand-primary/60 space-y-2 ring-2 ring-brand-primary/40">
              <div className="w-8 h-8 rounded-lg bg-brand-primary text-white flex items-center justify-center font-bold text-sm">
                6
              </div>
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-base text-white">Follow-up Assigned</h4>
                <span className="text-[10px] bg-brand-primary px-2 py-0.5 rounded font-bold">Mandatory</span>
              </div>
              <p className="text-xs text-brand-lavender leading-relaxed">
                Referral is only marked complete after recording a named follow-up owner, required next action, and target due date.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <Badge variant="secondary" size="md">
            Platform Capabilities
          </Badge>
          <h2 className="text-3xl font-extrabold text-brand-text tracking-tight">
            Designed for the Realities of Healthcare Delivery
          </h2>
          <p className="text-base text-brand-muted">
            Engineered to bridge community health workers and tertiary hospital teams seamlessly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="bg-white border-brand-lavender-light p-6 space-y-3 shadow-card hoverEffect">
            <div className="w-10 h-10 rounded-xl bg-brand-lavender text-brand-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-base text-brand-text">Verifiable Data Provenance</h4>
            <p className="text-xs text-brand-muted leading-relaxed">
              Every medical field explicitly displays whether it was patient-confirmed, AI-extracted, or marked uncertain. No blind data overwrites.
            </p>
          </Card>

          <Card className="bg-white border-brand-lavender-light p-6 space-y-3 shadow-card hoverEffect">
            <div className="w-10 h-10 rounded-xl bg-brand-lavender text-brand-primary flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-base text-brand-text">SLA Clocks & Stalled Escalation</h4>
            <p className="text-xs text-brand-muted leading-relaxed">
              Configurable duration thresholds alert coordinators if acknowledgement, transit, or care updates stall past safe windows.
            </p>
          </Card>

          <Card className="bg-white border-brand-lavender-light p-6 space-y-3 shadow-card hoverEffect">
            <div className="w-10 h-10 rounded-xl bg-brand-lavender text-brand-primary flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-base text-brand-text">Granular Field-Level Consent</h4>
            <p className="text-xs text-brand-muted leading-relaxed">
              Expectant mothers maintain full control over which clinical records, contacts, and notes are shared during non-emergency and emergency contexts.
            </p>
          </Card>

          <Card className="bg-white border-brand-lavender-light p-6 space-y-3 shadow-card hoverEffect">
            <div className="w-10 h-10 rounded-xl bg-brand-lavender text-brand-primary flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-base text-brand-text">ASHA / ANM Workspace</h4>
            <p className="text-xs text-brand-muted leading-relaxed">
              Field health workers manage assigned mothers, record home visit check-ins, organize reports, and trigger assisted hospital referrals.
            </p>
          </Card>

          <Card className="bg-white border-brand-lavender-light p-6 space-y-3 shadow-card hoverEffect">
            <div className="w-10 h-10 rounded-xl bg-brand-lavender text-brand-primary flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-base text-brand-text">Facility Coordination Queue</h4>
            <p className="text-xs text-brand-muted leading-relaxed">
              Hospital coordinators view incoming referrals, assign triage bays, communicate with transit teams, and lock in post-care follow-up owners.
            </p>
          </Card>

          <Card className="bg-white border-brand-lavender-light p-6 space-y-3 shadow-card hoverEffect">
            <div className="w-10 h-10 rounded-xl bg-brand-lavender text-brand-primary flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-base text-brand-text">Backend-Enforced Authorization</h4>
            <p className="text-xs text-brand-muted leading-relaxed">
              Security is enforced at the database layer via PostgreSQL Row-Level Security (RLS). UI hiding is never considered security.
            </p>
          </Card>
        </div>
      </section>

      {/* WHO IT'S FOR SECTION */}
      <section id="who-its-for" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <Badge variant="primary" size="md">
            Stakeholders
          </Badge>
          <h2 className="text-3xl font-extrabold text-brand-text tracking-tight">
            Who MaatruCare Serves
          </h2>
          <p className="text-base text-brand-muted">
            Designed for the three core roles powering maternal health.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Persona 1 */}
          <Card className="bg-white border-brand-lavender-light p-8 shadow-card flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-lavender text-brand-primary flex items-center justify-center">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-brand-deep">
                Pregnant Women & Families
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed">
                Take complete ownership of your pregnancy journey. Arrive at any hospital with your full medical context, medications, and allergies instantly available to doctors.
              </p>
              <ul className="text-xs space-y-2 text-brand-text pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-success" />
                  <span>Personal pregnancy care packet</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-success" />
                  <span>One-touch emergency handover</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-success" />
                  <span>Full consent control & trusted contacts</span>
                </li>
              </ul>
            </div>
            <div className="pt-6 mt-6 border-t border-brand-lavender text-xs text-brand-muted">
              Role: Patient Dashboard
            </div>
          </Card>

          {/* Persona 2 */}
          <Card className="bg-white border-brand-lavender-light p-8 shadow-card flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-lavender text-brand-primary flex items-center justify-center">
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
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-success" />
                  <span>Assigned patient registry</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-success" />
                  <span>Assisted referral initiation</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-success" />
                  <span>Post-discharge follow-up task tracking</span>
                </li>
              </ul>
            </div>
            <div className="pt-6 mt-6 border-t border-brand-lavender text-xs text-brand-muted">
              Role: ASHA / ANM Workspace
            </div>
          </Card>

          {/* Persona 3 */}
          <Card className="bg-white border-brand-lavender-light p-8 shadow-card flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-lavender text-brand-primary flex items-center justify-center">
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
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-success" />
                  <span>Incoming referral triage queue</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-success" />
                  <span>Arrival & care status timestamping</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-success" />
                  <span>Accountable follow-up owner assignment</span>
                </li>
              </ul>
            </div>
            <div className="pt-6 mt-6 border-t border-brand-lavender text-xs text-brand-muted">
              Role: Hospital Coordinator Dashboard
            </div>
          </Card>
        </div>
      </section>

      {/* PRIVACY AND CONSENT SECTION */}
      <section id="privacy" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="bg-white rounded-3xl border border-brand-lavender-light p-8 sm:p-12 shadow-card space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-brand-lavender pb-8">
            <div className="space-y-2 max-w-2xl">
              <Badge variant="success" size="md">
                Privacy & Data Governance
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-text tracking-tight">
                Privacy, Consent and Patient Rights by Design
              </h2>
              <p className="text-sm text-brand-muted leading-relaxed">
                Maternal health data is extraordinarily sensitive. MaatruCare is engineered with strict consent boundaries, zero unauthorized sharing, and backend cryptographic isolation.
              </p>
            </div>

            <div className="shrink-0 p-4 rounded-2xl bg-brand-lavender/60 border border-brand-lavender-light flex items-center gap-3">
              <Lock className="w-8 h-8 text-brand-primary" />
              <div className="text-xs">
                <strong className="block text-brand-deep">PostgreSQL Row-Level Security</strong>
                <span className="text-brand-muted">Enforced on every medical query</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <div className="space-y-2 p-4 rounded-xl bg-brand-lavender/30 border border-brand-lavender-light">
              <span className="font-bold text-brand-deep flex items-center gap-1.5 text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Granular Field Consent
              </span>
              <p className="text-brand-muted leading-relaxed">
                Patients independently authorize which sections (e.g. reproductive history, family contacts, diagnostic scans) can be shared during hospital handovers.
              </p>
            </div>

            <div className="space-y-2 p-4 rounded-xl bg-brand-lavender/30 border border-brand-lavender-light">
              <span className="font-bold text-brand-deep flex items-center gap-1.5 text-sm">
                <Eye className="w-4 h-4 text-brand-primary" />
                Immutable Audit Trail
              </span>
              <p className="text-brand-muted leading-relaxed">
                Every record access, report viewing, handover generation, and referral transition is permanently recorded with actor identity and timestamp.
              </p>
            </div>

            <div className="space-y-2 p-4 rounded-xl bg-brand-lavender/30 border border-brand-lavender-light">
              <span className="font-bold text-brand-deep flex items-center gap-1.5 text-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Synthetic Test Guardrail
              </span>
              <p className="text-brand-muted leading-relaxed">
                All hackathon data is synthetic. No real patient health records or emergency dispatch lines are used during demonstrations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-brand-primary to-brand-deep text-white rounded-3xl p-8 sm:p-14 text-center space-y-6 shadow-xl">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight max-w-2xl mx-auto">
            Ready to experience connected maternal care?
          </h2>
          <p className="text-brand-lavender text-base max-w-xl mx-auto">
            Explore our interactive referral journey or inspect backend health diagnostics.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button onClick={() => scrollTo('#preview')}>
              <Button
                variant="secondary"
                size="lg"
                className="font-bold text-brand-deep hover:bg-white"
              >
                Launch Live Demo
              </Button>
            </button>
            <Link to="/status">
              <Button
                variant="outline"
                size="lg"
                className="border-white/30 text-white hover:bg-white/10"
                leftIcon={<Activity className="w-4 h-4 text-emerald-400" />}
              >
                Check System Status (/status)
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
