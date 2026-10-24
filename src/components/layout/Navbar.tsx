import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';
import { 
  HeartHandshake, 
  Menu, 
  X, 
  Activity, 
  ShieldCheck, 
  Layers, 
  ArrowRight,
  LogOut,
  LayoutDashboard
} from 'lucide-react';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, profile, signOut } = useAuth();

  const isStatusPage = location.pathname === '/status';

  // Determine user's dashboard route based on profile
  const getDashboardPath = () => {
    if (!profile) return '/login';
    if (profile.role === 'pregnant_woman') return '/patient/dashboard';
    if (!profile.is_approved) return '/pending-approval';
    if (profile.role === 'asha_worker') return '/asha/dashboard';
    if (profile.role === 'hospital_coordinator') return '/hospital/dashboard';
    return '/patient/dashboard';
  };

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
              className="px-3 py-2 text-sm font-medium text-brand-muted hover:text-brand-deep hover:bg-brand-lavender rounded-lg transition-colors"
            >
              Core Concepts
            </button>
            <button
              onClick={() => scrollToSection('#referral-flow')}
              className="px-3 py-2 text-sm font-medium text-brand-muted hover:text-brand-deep hover:bg-brand-lavender rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Layers className="w-4 h-4 text-brand-primary" />
              6-Stage Referral
            </button>
            <button
              onClick={() => scrollToSection('#features')}
              className="px-3 py-2 text-sm font-medium text-brand-muted hover:text-brand-deep hover:bg-brand-lavender rounded-lg transition-colors"
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection('#who-its-for')}
              className="px-3 py-2 text-sm font-medium text-brand-muted hover:text-brand-deep hover:bg-brand-lavender rounded-lg transition-colors"
            >
              Who It's For
            </button>
            <button
              onClick={() => scrollToSection('#privacy')}
              className="px-3 py-2 text-sm font-medium text-brand-muted hover:text-brand-deep hover:bg-brand-lavender rounded-lg transition-colors flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-brand-success" />
              Privacy & Consent
            </button>
            <Link
              to="/status"
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                isStatusPage
                  ? 'bg-brand-lavender-light text-brand-deep font-semibold'
                  : 'text-brand-muted hover:text-brand-deep hover:bg-brand-lavender'
              }`}
            >
              <Activity className="w-4 h-4 text-brand-primary" />
              System Status
            </Link>
          </nav>

          {/* Action CTAs & Auth State */}
          <div className="hidden sm:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2">
                <Link to={getDashboardPath()}>
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<LayoutDashboard className="w-4 h-4" />}
                    className="font-semibold shadow-sm"
                  >
                    {profile ? `${profile.full_name.split(' ')[0]}'s Portal` : 'My Dashboard'}
                  </Button>
                </Link>
                <button
                  onClick={signOut}
                  title="Sign Out"
                  className="p-2 text-brand-muted hover:text-brand-emergency hover:bg-red-50 rounded-xl transition-colors"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="font-semibold text-brand-deep">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    className="font-semibold shadow-sm"
                  >
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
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
            {user && (
              <div className="p-3 mb-2 rounded-xl bg-brand-lavender/60 border border-brand-lavender-light flex items-center justify-between">
                <div className="text-xs">
                  <span className="text-brand-muted block">Signed in as</span>
                  <strong className="text-brand-deep">{profile?.full_name || user.email}</strong>
                </div>
                <Link to={getDashboardPath()} onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" size="sm">
                    Open Dashboard
                  </Button>
                </Link>
              </div>
            )}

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
            {user ? (
              <Button
                variant="outline"
                size="md"
                onClick={() => {
                  setMobileMenuOpen(false);
                  signOut();
                }}
                leftIcon={<LogOut className="w-4 h-4 text-brand-emergency" />}
                className="w-full justify-center"
              >
                Sign Out
              </Button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" size="md" className="w-full justify-center">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" size="md" className="w-full justify-center">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
