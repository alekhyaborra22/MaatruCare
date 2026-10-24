import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { UserRole } from '../../types';
import { 
  HeartHandshake, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  User, 
  Phone, 
  Globe, 
  ArrowRight,
  ShieldCheck,
  Heart,
  Stethoscope,
  Building2,
  CheckCircle2,
  Clock
} from 'lucide-react';

export function RegisterPage() {
  const { signUp, isConfigured } = useAuth();
  const navigate = useNavigate();

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('en');
  const [role, setRole] = useState<UserRole>('pregnant_woman');

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessNotice(null);

    // Form Validations
    if (!fullName.trim()) {
      setError('Please provide your full legal name.');
      return;
    }

    if (!email.trim()) {
      setError('Please provide a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters in length.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter your password.');
      return;
    }

    setLoading(true);
    const { error: signUpError } = await signUp(email.trim(), password, {
      full_name: fullName.trim(),
      phone: phone.trim() || undefined,
      preferred_language: preferredLanguage,
      role: role,
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message || 'Registration failed. Please check your details and try again.');
      return;
    }

    // Handle post-signup flow
    if (role === 'pregnant_woman') {
      setSuccessNotice('Account registered successfully! Redirecting to your patient dashboard...');
      setTimeout(() => navigate('/patient/dashboard'), 1500);
    } else {
      setSuccessNotice('Staff registration received! Redirecting to pending approval verification...');
      setTimeout(() => navigate('/pending-approval'), 1800);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-xl w-full space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-primary to-brand-deep flex items-center justify-center text-white shadow-md shadow-brand-primary/20">
              <HeartHandshake className="w-6 h-6 stroke-[2.2]" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-brand-text">
              MaatruCare
            </span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-text tracking-tight">
            Create Your Account
          </h1>
          <p className="text-xs text-brand-muted max-w-md mx-auto">
            Choose your role to coordinate maternal care, emergency handovers, or clinical triaging.
          </p>
        </div>

        {/* Backend Configuration Warning */}
        {!isConfigured && (
          <Alert variant="warning" title="Supabase Setup Required">
            A live Supabase project is not yet connected in <code className="font-mono text-xs">.env</code>. Review instructions on the{' '}
            <Link to="/status" className="underline font-semibold text-brand-deep hover:text-brand-primary">
              System Status page
            </Link>.
          </Alert>
        )}

        <Card className="border-brand-lavender-light shadow-card bg-white p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <Alert variant="emergency" title="Registration Error">
                {error}
              </Alert>
            )}

            {successNotice && (
              <Alert variant="success" title="Registration Successful">
                {successNotice}
              </Alert>
            )}

            {/* STEP 1: ROLE SELECTION */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-brand-deep block">
                1. Select Your Account Role
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Role A: Pregnant Woman */}
                <button
                  type="button"
                  onClick={() => setRole('pregnant_woman')}
                  className={`p-3.5 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                    role === 'pregnant_woman'
                      ? 'border-brand-primary bg-brand-lavender/60 shadow-sm ring-2 ring-brand-primary/20'
                      : 'border-brand-lavender-light hover:border-brand-primary/40 bg-white'
                  }`}
                >
                  <div>
                    <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-700 flex items-center justify-center mb-2">
                      <Heart className="w-4 h-4 fill-pink-600 text-pink-600" />
                    </div>
                    <span className="font-bold text-xs text-brand-deep block mb-1">
                      Pregnant Woman
                    </span>
                    <span className="text-[11px] text-brand-muted leading-snug block">
                      Immediate personal dashboard & care packet access.
                    </span>
                  </div>
                  <span className="mt-2 text-[10px] font-semibold text-emerald-700 bg-emerald-100/70 px-1.5 py-0.5 rounded self-start flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Instant Access
                  </span>
                </button>

                {/* Role B: ASHA/ANM Worker */}
                <button
                  type="button"
                  onClick={() => setRole('asha_worker')}
                  className={`p-3.5 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                    role === 'asha_worker'
                      ? 'border-brand-primary bg-brand-lavender/60 shadow-sm ring-2 ring-brand-primary/20'
                      : 'border-brand-lavender-light hover:border-brand-primary/40 bg-white'
                  }`}
                >
                  <div>
                    <div className="w-8 h-8 rounded-lg bg-brand-lavender text-brand-primary flex items-center justify-center mb-2">
                      <Stethoscope className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-xs text-brand-deep block mb-1">
                      ASHA / ANM Worker
                    </span>
                    <span className="text-[11px] text-brand-muted leading-snug block">
                      Community registry, visits & assisted referrals.
                    </span>
                  </div>
                  <span className="mt-2 text-[10px] font-semibold text-amber-800 bg-amber-100/70 px-1.5 py-0.5 rounded self-start flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Requires Approval
                  </span>
                </button>

                {/* Role C: Hospital Coordinator */}
                <button
                  type="button"
                  onClick={() => setRole('hospital_coordinator')}
                  className={`p-3.5 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                    role === 'hospital_coordinator'
                      ? 'border-brand-primary bg-brand-lavender/60 shadow-sm ring-2 ring-brand-primary/20'
                      : 'border-brand-lavender-light hover:border-brand-primary/40 bg-white'
                  }`}
                >
                  <div>
                    <div className="w-8 h-8 rounded-lg bg-purple-100 text-brand-deep flex items-center justify-center mb-2">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-xs text-brand-deep block mb-1">
                      Hospital Coordinator
                    </span>
                    <span className="text-[11px] text-brand-muted leading-snug block">
                      Triage queue, arrival intake & follow-up locks.
                    </span>
                  </div>
                  <span className="mt-2 text-[10px] font-semibold text-amber-800 bg-amber-100/70 px-1.5 py-0.5 rounded self-start flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Requires Approval
                  </span>
                </button>
              </div>
            </div>

            {/* STEP 2: PROFILE DETAILS */}
            <div className="space-y-4 pt-2 border-t border-brand-lavender">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-deep block">
                2. Profile Information
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-brand-text flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-brand-primary" />
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ananya Sharma"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-brand-text placeholder-brand-muted/70 focus:outline-none focus:ring-2 focus:ring-brand-primary/40 focus:border-brand-primary transition-all"
                  />
                </div>

                {/* Phone Number */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-brand-text flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-brand-primary" />
                    Mobile Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-brand-text placeholder-brand-muted/70 focus:outline-none focus:ring-2 focus:ring-brand-primary/40 focus:border-brand-primary transition-all"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-brand-text flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-brand-primary" />
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-brand-text placeholder-brand-muted/70 focus:outline-none focus:ring-2 focus:ring-brand-primary/40 focus:border-brand-primary transition-all"
                />
              </div>

              {/* Preferred Language */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-brand-text flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-brand-primary" />
                  Preferred Language
                </label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary/40 focus:border-brand-primary transition-all"
                >
                  <option value="en">English</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="bn">বাংলা (Bengali)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                  <option value="mr">मराठी (Marathi)</option>
                </select>
              </div>

              {/* Password & Confirm */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-brand-text flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-brand-primary" />
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 chars"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-brand-text placeholder-brand-muted/70 focus:outline-none focus:ring-2 focus:ring-brand-primary/40 focus:border-brand-primary transition-all pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-text p-1 transition-colors"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-brand-text flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-brand-primary" />
                    Confirm Password *
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-brand-text placeholder-brand-muted/70 focus:outline-none focus:ring-2 focus:ring-brand-primary/40 focus:border-brand-primary transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Submit Action */}
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={loading}
              className="w-full justify-center shadow-md shadow-brand-primary/20 font-semibold"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Complete Registration
            </Button>
          </form>

          {/* Login Footer */}
          <div className="mt-6 pt-5 border-t border-brand-lavender text-center text-xs text-brand-muted">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-bold text-brand-primary hover:text-brand-deep transition-colors"
            >
              Sign In here
            </Link>
          </div>
        </Card>

        {/* Security Note */}
        <div className="text-center text-[11px] text-brand-muted flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Staff credentials undergo strict server-side verification. Zero client self-promotion.</span>
        </div>
      </div>
    </div>
  );
}
