import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { 
  HeartHandshake, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

export function LoginPage() {
  const { signIn, signInAsDemo, isConfigured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Read return redirect path from location state if available
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please provide both your email and password.');
      return;
    }

    setLoading(true);
    const { error: signInError } = await signIn(email.trim(), password);
    setLoading(false);

    if (signInError) {
      setError(signInError.message || 'Invalid login credentials. Please verify and try again.');
      return;
    }

    // Successfully signed in; redirect to target or home
    navigate(from, { replace: true });
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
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
          <h1 className="text-2xl font-extrabold text-brand-text tracking-tight">
            Sign In to Your Account
          </h1>
          <p className="text-xs text-brand-muted">
            Access your pregnancy care packet, referral status, or clinical triage desk.
          </p>
        </div>

        {/* Backend Configuration Warning */}
        {!isConfigured && (
          <Alert variant="warning" title="Supabase Setup Required">
            A live Supabase project is not yet connected in <code className="font-mono text-xs">.env</code>. You can configure your credentials on the{' '}
            <Link to="/status" className="underline font-semibold text-brand-deep hover:text-brand-primary">
              System Status page
            </Link>.
          </Alert>
        )}

        {/* Quick Demo Access Buttons (Instant Evaluation) */}
        <div className="bg-brand-lavender/50 border border-brand-lavender-light p-4 rounded-2xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-brand-deep uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
              Quick Demo Access (Prototype Evaluation)
            </span>
            <Badge variant="demo" size="sm">Prototype Mode</Badge>
          </div>
          <p className="text-[11px] text-brand-muted">
            Explore role-tailored dashboards immediately using pre-configured synthetic profiles:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-xs justify-center py-2 bg-white"
              onClick={() => {
                signInAsDemo('pregnant_woman');
                navigate('/patient/dashboard');
              }}
            >
              👩 Mother
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-xs justify-center py-2 bg-white"
              onClick={() => {
                signInAsDemo('asha_worker');
                navigate('/asha/dashboard');
              }}
            >
              🩺 ASHA
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-xs justify-center py-2 bg-white"
              onClick={() => {
                signInAsDemo('hospital_coordinator');
                navigate('/hospital/dashboard');
              }}
            >
              🏥 Coordinator
            </Button>
          </div>
        </div>

        <Card className="border-brand-lavender-light shadow-card bg-white p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <Alert variant="emergency" title="Authentication Error">
                {error}
              </Alert>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-brand-deep flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-brand-primary" />
                Email Address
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

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-deep flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-brand-primary" />
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-brand-primary hover:text-brand-deep transition-colors font-medium"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-brand-lavender-light bg-brand-lavender/30 text-brand-text placeholder-brand-muted/70 focus:outline-none focus:ring-2 focus:ring-brand-primary/40 focus:border-brand-primary transition-all pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-text p-1 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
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
              Sign In
            </Button>
          </form>

          {/* Registration Footer */}
          <div className="mt-6 pt-5 border-t border-brand-lavender text-center text-xs text-brand-muted">
            Don't have an account yet?{' '}
            <Link
              to="/register"
              className="font-bold text-brand-primary hover:text-brand-deep transition-colors"
            >
              Register for MaatruCare
            </Link>
          </div>
        </Card>

        {/* Security Note */}
        <div className="text-center text-[11px] text-brand-muted flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Protected with PostgreSQL Row-Level Security & Encrypted Sessions</span>
        </div>
      </div>
    </div>
  );
}
