import { Link } from 'react-router-dom';
import { HeartHandshake, Shield, Activity, Heart, ArrowUpRight } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-brand-deep text-white/90 pt-16 pb-12 border-t border-brand-primary/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          {/* Brand & Mission Statement */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-primary flex items-center justify-center text-white shadow-inner">
                <HeartHandshake className="w-5 h-5 stroke-[2.2]" />
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">
                MaatruCare
              </span>
            </div>
            <p className="text-brand-lavender font-medium text-base leading-snug">
              &ldquo;No pregnant woman should arrive at a hospital as a stranger, and no referral should end at an alert.&rdquo;
            </p>
            <p className="text-sm text-brand-lavender/70 max-w-sm leading-relaxed">
              Maternal healthcare coordination uniting pregnancy care packets, rapid emergency handovers, and closed-loop referral tracking across community workers, patients, and tertiary facilities.
            </p>
          </div>

          {/* Pillars */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-wider uppercase text-brand-lavender-light">
              Core Architecture
            </h4>
            <ul className="space-y-2 text-sm text-brand-lavender/80">
              <li>
                <a href="#concepts" className="hover:text-white transition-colors">
                  Pregnancy Care Packet
                </a>
              </li>
              <li>
                <a href="#concepts" className="hover:text-white transition-colors">
                  Emergency Handover
                </a>
              </li>
              <li>
                <a href="#referral-flow" className="hover:text-white transition-colors">
                  6-Stage Closed Loop
                </a>
              </li>
              <li>
                <a href="#privacy" className="hover:text-white transition-colors">
                  Data Provenance & Privacy
                </a>
              </li>
            </ul>
          </div>

          {/* Platform Stakeholders */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-wider uppercase text-brand-lavender-light">
              Stakeholders
            </h4>
            <ul className="space-y-2 text-sm text-brand-lavender/80">
              <li>
                <a href="#who-its-for" className="hover:text-white transition-colors">
                  Expectant Mothers
                </a>
              </li>
              <li>
                <a href="#who-its-for" className="hover:text-white transition-colors">
                  ASHA / ANM Community
                </a>
              </li>
              <li>
                <a href="#who-its-for" className="hover:text-white transition-colors">
                  Hospital Coordinators
                </a>
              </li>
              <li>
                <a href="#privacy" className="hover:text-white transition-colors">
                  Field-Level Consent
                </a>
              </li>
            </ul>
          </div>

          {/* System & Verification */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-wider uppercase text-brand-lavender-light">
              Verification & Health
            </h4>
            <ul className="space-y-2 text-sm text-brand-lavender/80">
              <li>
                <Link
                  to="/status"
                  className="inline-flex items-center gap-1.5 text-brand-lavender hover:text-white transition-colors font-medium"
                >
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                  System Diagnostics
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </Link>
              </li>
              <li>
                <a href="#privacy" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-brand-lavender-light" />
                  Security & RLS Rules
                </a>
              </li>
              <li>
                <span className="inline-block px-2 py-0.5 text-xs bg-white/10 text-brand-lavender rounded font-mono">
                  Phase 1: Foundation
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer and Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-brand-lavender/60">
          <p className="text-center md:text-left max-w-2xl leading-relaxed">
            <strong className="text-brand-lavender-light">Hackathon Prototype Notice:</strong> MaatruCare operates exclusively with synthetic patient records. This platform is not connected to live hospital systems or emergency dispatch lines. Always call official emergency services (e.g. 108/102) for real medical crises.
          </p>
          <div className="flex items-center gap-2 text-brand-lavender/70 shrink-0">
            <span>Built with care for maternal health</span>
            <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400 inline" />
            <span>&copy; {currentYear}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
