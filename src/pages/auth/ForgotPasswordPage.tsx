import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { HeartHandshake, Mail, ArrowRight, ArrowLeft } from 'lucide-react';

export function ForgotPasswordPage() {
  const { resetPassword, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError('Please provide your registered email address.');
      return;
    }

    setLoading(true);
    const { error: resetError } = await resetPassword(email.trim());
    setLoading(false);

    if (resetError) {
      setError(resetError.message || 'Unable to process reset request. Please verify the email provided.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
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
            Reset Your Password
          </h1>
          <p className="text-xs text-brand-muted">
            Enter your email to receive a secure password recovery link.
          </p>
        </div>

        {!isConfigured && (
          <Alert variant="warning" title="Supabase Setup Notice">
            Password recovery requires an active Supabase project with SMTP configured. Check status at{' '}
            <Link to="/status" className="underline font-semibold text-brand-deep">
              /status
            </Link>.
          </Alert>
        )}

        <Card className="border-brand-lavender-light shadow-card bg-white p-6 sm:p-8">
          {submitted ? (
            <div className="space-y-4 text-center">
              <Alert variant="success" title="Recovery Email Dispatched">
                If an account exists for <strong>{email}</strong>, you will receive an email containing a link to reset your password.
              </Alert>
              <p className="text-xs text-brand-muted">
                Please check your inbox and spam folder. Links expire after a configured duration.
              </p>
              <Link to="/login" className="block pt-2">
                <Button variant="outline" size="sm" className="w-full justify-center" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                  Back to Sign In
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <Alert variant="emergency" title="Request Failed">
                  {error}
                </Alert>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-deep flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-brand-primary" />
                  Registered Email Address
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

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={loading}
                className="w-full justify-center shadow-md shadow-brand-primary/20 font-semibold"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Send Recovery Link
              </Button>

              <div className="pt-2 text-center">
                <Link
                  to="/login"
                  className="text-xs font-semibold text-brand-muted hover:text-brand-text inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Return to Sign In
                </Link>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
