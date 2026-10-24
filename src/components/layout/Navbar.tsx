import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '../ui/Button';
import { 
  HeartHandshake, 
  Menu, 
  X, 
  Activity, 
  ShieldCheck, 
  Layers, 
  ArrowRight
} from 'lucide-react';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isStatusPage = location.pathname === '/status';

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      window.location.href = `/${id}`;
      return;
    }
    const elem = document.querySelector(id);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-brand-lavender-light transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo & Tagline Pill */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-primary to-brand-deep flex items-center justify-center text-white shadow-md shadow-brand-primary/20 group-hover:scale-105 transition-transform duration-200">
              <HeartHandshake className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight text-brand-text flex items-center gap-1.5">
                MaatruCare
                <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-brand-lavender text-brand-primary rounded border border-brand-lavender-hover">
                  Platform
                </span>
              </span>
              <span className="text-xs text-brand-muted hidden sm:block">
                Maternal Healthcare Coordination
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <button
              onClick={() => scrollToSection('#concepts')}
              className="px-3.5 py-2 text-sm font-medium text-brand-muted hover:text-brand-deep hover:bg-brand-lavender rounded-lg transition-colors"
            >
              Core Concepts
            </button>
            <button
              onClick={() => scrollToSection('#referral-flow')}
              className="px-3.5 py-2 text-sm font-medium text-brand-muted hover:text-brand-deep hover:bg-brand-lavender rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Layers className="w-4 h-4 text-brand-primary" />
              6-Stage Referral
            </button>
            <button
              onClick={() => scrollToSection('#features')}
              className="px-3.5 py-2 text-sm font-medium text-brand-muted hover:text-brand-deep hover:bg-brand-lavender rounded-lg transition-colors"
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection('#who-its-for')}
              className="px-3.5 py-2 text-sm font-medium text-brand-muted hover:text-brand-deep hover:bg-brand-lavender rounded-lg transition-colors"
            >
              Who It's For
            </button>
            <button
              onClick={() => scrollToSection('#privacy')}
              className="px-3.5 py-2 text-sm font-medium text-brand-muted hover:text-brand-deep hover:bg-brand-lavender rounded-lg transition-colors flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-brand-success" />
              Privacy & Consent
            </button>
            <Link
              to="/status"
              className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                isStatusPage
                  ? 'bg-brand-lavender-light text-brand-deep font-semibold'
                  : 'text-brand-muted hover:text-brand-deep hover:bg-brand-lavender'
              }`}
            >
              <Activity className="w-4 h-4 text-brand-primary" />
              System Status
            </Link>
          </nav>

          {/* Action CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            <Link to="/status">
              <Button variant="ghost" size="sm">
                Diagnostics
              </Button>
            </Link>
            <button
              onClick={() => scrollToSection('#preview')}
              className="group"
            >
              <Button
                variant="primary"
                size="sm"
                rightIcon={<ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />}
              >
                Explore Live Demo
              </Button>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <Link to="/status" className="p-2 text-brand-primary">
              <Activity className="w-5 h-5" />
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-brand-text hover:bg-brand-lavender rounded-xl transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-brand-lavender-light px-4 pt-3 pb-6 space-y-3 shadow-lg animate-in slide-in-from-top-2">
          <div className="flex flex-col space-y-1">
            <button
              onClick={() => scrollToSection('#concepts')}
              className="text-left px-3 py-2.5 text-base font-medium text-brand-text hover:bg-brand-lavender rounded-lg"
            >
              Core Concepts
            </button>
            <button
              onClick={() => scrollToSection('#referral-flow')}
              className="text-left px-3 py-2.5 text-base font-medium text-brand-text hover:bg-brand-lavender rounded-lg flex items-center gap-2"
            >
              <Layers className="w-4 h-4 text-brand-primary" />
              6-Stage Closed Loop
            </button>
            <button
              onClick={() => scrollToSection('#features')}
              className="text-left px-3 py-2.5 text-base font-medium text-brand-text hover:bg-brand-lavender rounded-lg"
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection('#who-its-for')}
              className="text-left px-3 py-2.5 text-base font-medium text-brand-text hover:bg-brand-lavender rounded-lg"
            >
              Who It's For
            </button>
            <button
              onClick={() => scrollToSection('#privacy')}
              className="text-left px-3 py-2.5 text-base font-medium text-brand-text hover:bg-brand-lavender rounded-lg flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-brand-success" />
              Privacy & Consent
            </button>
            <Link
              to="/status"
              onClick={() => setMobileMenuOpen(false)}
              className="text-left px-3 py-2.5 text-base font-medium text-brand-text hover:bg-brand-lavender rounded-lg flex items-center gap-2"
            >
              <Activity className="w-4 h-4 text-brand-primary" />
              System Status
            </Link>
          </div>
          <div className="pt-3 border-t border-brand-lavender-light flex flex-col gap-2">
            <button
              onClick={() => scrollToSection('#preview')}
              className="w-full"
            >
              <Button variant="primary" size="md" className="w-full justify-center">
                Explore Demo Dashboard
              </Button>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
