import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useNetworkSync } from '../../context/NetworkSyncContext';
import {
  HeartHandshake,
  Heart,
  Stethoscope,
  Building2,
  Menu,
  X,
  Activity,
  LogOut,
  Globe,
  Wifi,
  WifiOff,
  FileText,
  Layers,
  Users,
  ShieldCheck,
  AlertOctagon,
  CalendarCheck,
  ClipboardList,
  Home,
  UserCheck,
  AlertTriangle,
  ChevronRight,
  User
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeVariant?: 'primary' | 'emergency' | 'warning' | 'success';
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const location = useLocation();
  const { user, profile, signOut } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { isOnline, simulateOfflineToggle } = useNetworkSync();

  // Determine current active section from URL path
  const isPatient = location.pathname.startsWith('/patient');
  const isAsha = location.pathname.startsWith('/asha');

  // Role details
  const getRoleMeta = () => {
    if (isPatient) {
      return {
        title: 'Maternal Care Portal',
        roleLabel: 'Expectant Mother',
        icon: Heart,
        accentBg: 'bg-rose-50 text-rose-700 border-rose-200',
        homePath: '/patient/dashboard',
      };
    }
    if (isAsha) {
      return {
        title: 'ASHA / ANM Workspace',
        roleLabel: 'Community Health Worker',
        icon: Stethoscope,
        accentBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        homePath: '/asha/dashboard',
      };
    }
    return {
      title: 'Hospital Coordinator Desk',
      roleLabel: 'Hospital Triage Desk',
      icon: Building2,
      accentBg: 'bg-purple-50 text-purple-700 border-purple-200',
      homePath: '/hospital/dashboard',
    };
  };

  const roleMeta = getRoleMeta();

  // Navigation items per role as requested in the specification
  const patientNavItems: NavItem[] = [
    { label: 'Dashboard', path: '/patient/dashboard', icon: Home },
    { label: 'My Pregnancy', path: '/patient/pregnancy', icon: Heart },
    { label: 'Symptoms & Records', path: '/patient/records', icon: ClipboardList },
    { label: 'Medical Reports', path: '/patient/reports', icon: FileText },
    { label: 'Referrals & Care', path: '/patient/referrals', icon: Layers },
    { label: 'Consent & Contacts', path: '/patient/contacts', icon: ShieldCheck },
    { label: 'Profile & Settings', path: '/patient/profile', icon: User },
    { label: 'Emergency Handover', path: '/patient/emergency-handover', icon: AlertOctagon, badge: 'SOS', badgeVariant: 'emergency' },
  ];

  const ashaNavItems: NavItem[] = [
    { label: 'Dashboard', path: '/asha/dashboard', icon: Home },
    { label: 'Assigned Women', path: '/asha/assigned', icon: Users },
    { label: 'Home Visits', path: '/asha/visits', icon: CalendarCheck },
    { label: 'Referrals', path: '/asha/referrals', icon: Layers },
    { label: 'Follow-up Tasks', path: '/asha/tasks', icon: ClipboardList },
  ];

  const hospitalNavItems: NavItem[] = [
    { label: 'Dashboard', path: '/hospital/dashboard', icon: Home },
    { label: 'Incoming Referrals', path: '/hospital/incoming', icon: AlertOctagon },
    { label: 'Referral Tracking', path: '/hospital/tracking', icon: Layers },
    { label: 'Arrival & Care Status', path: '/hospital/arrival-care', icon: UserCheck },
    { label: 'Follow-up Assignments', path: '/hospital/follow-ups', icon: ClipboardList },
    { label: 'Escalations & SLAs', path: '/hospital/escalations', icon: AlertTriangle },
  ];

  const currentNavItems = isPatient
    ? patientNavItems
    : isAsha
    ? ashaNavItems
    : hospitalNavItems;

  const currentItem = currentNavItems.find((item) => item.path === location.pathname);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row text-brand-text">
      {/* ============================================================== */}
      {/* MOBILE TOP BAR (visible on screens < lg)                       */}
      {/* ============================================================== */}
      <header className="lg:hidden sticky top-0 z-40 bg-white border-b border-brand-lavender-light px-4 py-3 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileDrawerOpen(true)}
            className="p-2 -ml-1 text-brand-text hover:bg-brand-lavender/60 rounded-xl transition-colors"
            aria-label="Open navigation drawer"
          >
            <Menu className="w-5 h-5 text-brand-deep" />
          </button>

          <Link to={roleMeta.homePath} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-primary to-brand-deep flex items-center justify-center text-white shadow-xs">
              <HeartHandshake className="w-4 h-4 stroke-[2.2]" />
            </div>
            <span className="font-bold text-base tracking-tight text-brand-text">
              MaatruCare
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <button
            onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
            className="px-2 py-1 text-xs font-bold rounded-lg border border-brand-lavender-hover bg-brand-lavender/50 text-brand-deep hover:bg-brand-lavender"
            title="Language switch"
          >
            {language === 'en' ? 'हिं' : 'EN'}
          </button>

          {/* User Initial / Avatar */}
          <div className="w-8 h-8 rounded-full bg-brand-primary/10 text-brand-primary font-bold text-xs flex items-center justify-center border border-brand-primary/20">
            {profile?.full_name ? profile.full_name[0].toUpperCase() : 'U'}
          </div>
        </div>
      </header>

      {/* ============================================================== */}
      {/* MOBILE DRAWER (slide-out modal)                                */}
      {/* ============================================================== */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-2xs transition-opacity"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer content */}
          <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
            {/* Drawer Header */}
            <div className="p-4 border-b border-brand-lavender-light flex items-center justify-between">
              <Link
                to={roleMeta.homePath}
                onClick={() => setMobileDrawerOpen(false)}
                className="flex items-center gap-2.5"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-primary to-brand-deep flex items-center justify-center text-white shadow-xs">
                  <HeartHandshake className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div>
                  <span className="font-bold text-base block text-brand-text leading-tight">
                    MaatruCare
                  </span>
                  <span className="text-[11px] text-brand-muted">
                    {roleMeta.roleLabel}
                  </span>
                </div>
              </Link>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1.5 text-brand-muted hover:text-brand-text hover:bg-brand-lavender/60 rounded-lg"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User Profile Snippet in Drawer */}
            <div className="p-4 bg-brand-lavender/40 border-b border-brand-lavender-light">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand-primary text-white font-bold flex items-center justify-center shadow-xs">
                  {profile?.full_name ? profile.full_name[0].toUpperCase() : 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-brand-text truncate">
                    {profile?.full_name || 'Verified User'}
                  </p>
                  <p className="text-xs text-brand-muted truncate">
                    {user?.email || profile?.phone || 'Authenticated'}
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              <div className="px-3 py-1.5 text-[10px] uppercase font-bold tracking-wider text-brand-muted">
                Navigation
              </div>
              {currentNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileDrawerOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-brand-primary text-white shadow-xs font-semibold'
                        : 'text-brand-text hover:bg-brand-lavender/60 hover:text-brand-deep'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-brand-muted'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          item.badgeVariant === 'emergency'
                            ? 'bg-rose-500 text-white'
                            : 'bg-brand-lavender text-brand-primary'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}

              <div className="pt-4 border-t border-brand-lavender-light my-2">
                <Link
                  to="/status"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-brand-text hover:bg-brand-lavender/60 hover:text-brand-deep"
                >
                  <Activity className="w-4 h-4 text-brand-primary" />
                  <span>System Diagnostics (/status)</span>
                </Link>
                <Link
                  to="/"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-brand-text hover:bg-brand-lavender/60 hover:text-brand-deep"
                >
                  <Globe className="w-4 h-4 text-brand-muted" />
                  <span>Public Homepage</span>
                </Link>
              </div>
            </nav>

            {/* Bottom Controls */}
            <div className="p-4 border-t border-brand-lavender-light space-y-3 bg-white">
              <button
                onClick={() => simulateOfflineToggle()}
                className={`w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl border ${
                  isOnline
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {isOnline ? <Wifi className="w-3.5 h-3.5 text-emerald-600" /> : <WifiOff className="w-3.5 h-3.5 text-rose-600" />}
                <span>{isOnline ? t('networkOnline') : t('networkOffline')}</span>
              </button>

              <button
                onClick={signOut}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* DESKTOP SIDEBAR (visible on screens >= lg)                      */}
      {/* ============================================================== */}
      <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-brand-lavender-light shrink-0 sticky top-0 h-screen shadow-2xs">
        {/* Brand Header */}
        <div className="p-6 border-b border-brand-lavender-light">
          <Link to={roleMeta.homePath} className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-primary to-brand-deep flex items-center justify-center text-white shadow-md shadow-brand-primary/20 group-hover:scale-105 transition-transform duration-200">
              <HeartHandshake className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-brand-text flex items-center gap-1.5">
                MaatruCare
              </span>
              <span className="text-xs text-brand-muted">
                Maternal Healthcare Platform
              </span>
            </div>
          </Link>

          {/* Role Pill Card */}
          <div className="mt-4 p-3 rounded-2xl bg-brand-lavender/50 border border-brand-lavender-light flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white text-brand-primary flex items-center justify-center shadow-2xs">
                <roleMeta.icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-brand-text truncate">
                  {profile?.full_name || 'Logged In User'}
                </p>
                <p className="text-[11px] text-brand-muted truncate">
                  {roleMeta.roleLabel}
                </p>
              </div>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" title="Active & Authenticated" />
          </div>
        </div>

        {/* Navigation Items List */}
        <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-1.5">
          <div className="px-3 pb-2 text-[10px] uppercase font-bold tracking-wider text-brand-muted">
            {roleMeta.title}
          </div>
          {currentNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-primary text-white shadow-xs font-semibold translate-x-0.5'
                    : 'text-brand-muted hover:text-brand-deep hover:bg-brand-lavender/60'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-brand-muted'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge ? (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 ${
                      item.badgeVariant === 'emergency'
                        ? 'bg-rose-500 text-white animate-pulse'
                        : 'bg-brand-lavender text-brand-primary'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : isActive ? (
                  <ChevronRight className="w-3.5 h-3.5 text-white/70 shrink-0" />
                ) : null}
              </Link>
            );
          })}

          <div className="pt-5 mt-4 border-t border-brand-lavender-light space-y-1">
            <div className="px-3 pb-2 text-[10px] uppercase font-bold tracking-wider text-brand-muted">
              System & Verification
            </div>
            <Link
              to="/status"
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                location.pathname === '/status'
                  ? 'bg-brand-lavender-light text-brand-deep font-semibold'
                  : 'text-brand-muted hover:text-brand-deep hover:bg-brand-lavender/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Activity className="w-4 h-4 text-brand-primary" />
                <span>System Diagnostics</span>
              </div>
              <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                /status
              </span>
            </Link>

            <Link
              to="/"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-brand-muted hover:text-brand-deep hover:bg-brand-lavender/60 transition-all"
            >
              <Globe className="w-4 h-4 text-brand-muted" />
              <span>Public Homepage</span>
            </Link>
          </div>
        </nav>

        {/* Desktop Sidebar Bottom Utility Box */}
        <div className="p-4 border-t border-brand-lavender-light space-y-3 bg-white">
          <div className="flex items-center justify-between gap-2">
            {/* Language Switcher */}
            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border border-brand-lavender-hover bg-brand-lavender/40 text-brand-deep hover:bg-brand-lavender transition-all"
              title="Switch Language / भाषा बदलें"
            >
              <Globe className="w-3.5 h-3.5 text-brand-primary" />
              <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>

            {/* Offline Simulation Toggle */}
            <button
              onClick={() => simulateOfflineToggle()}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
                isOnline
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
              }`}
              title={isOnline ? 'Online (Click to simulate offline)' : 'Offline (Click to reconnect)'}
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5 text-emerald-600" /> : <WifiOff className="w-3.5 h-3.5 text-rose-600" />}
              <span>{isOnline ? 'Online' : 'Offline'}</span>
            </button>
          </div>

          {/* Sign Out Button */}
          <button
            onClick={signOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ============================================================== */}
      {/* MAIN CONTENT AREA                                              */}
      {/* ============================================================== */}
      <main className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Desktop Header Bar */}
        <div className="hidden lg:flex items-center justify-between px-8 py-4 bg-white/80 backdrop-blur-md border-b border-brand-lavender-light sticky top-0 z-30">
          <div className="flex items-center gap-3">
            {currentItem && (
              <span className="text-sm font-bold text-brand-text flex items-center gap-2">
                <span className="text-brand-muted font-normal">{roleMeta.title}</span>
                <ChevronRight className="w-4 h-4 text-brand-muted" />
                <span className="text-brand-deep">{currentItem.label}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${roleMeta.accentBg}`}>
              {roleMeta.roleLabel}
            </span>
            <div className="h-4 w-px bg-brand-lavender-light" />
            <span className="text-xs font-medium text-brand-muted">
              {profile?.full_name}
            </span>
          </div>
        </div>

        {/* Content Children */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
