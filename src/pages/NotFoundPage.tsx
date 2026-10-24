import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { HeartHandshake, Home } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <Card className="max-w-md w-full bg-white border-brand-lavender-light shadow-card p-8 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-brand-lavender text-brand-primary flex items-center justify-center mx-auto">
          <HeartHandshake className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-brand-text">404</h1>
          <h2 className="text-lg font-bold text-brand-deep">Page Not Found</h2>
          <p className="text-xs text-brand-muted leading-relaxed">
            The page you requested could not be located. You can return to the MaatruCare landing page or view system status.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link to="/" className="w-full sm:w-auto">
            <Button
              variant="primary"
              size="md"
              leftIcon={<Home className="w-4 h-4" />}
              className="w-full sm:w-auto"
            >
              Return Home
            </Button>
          </Link>
          <Link to="/status" className="w-full sm:w-auto">
            <Button
              variant="outline"
              size="md"
              className="w-full sm:w-auto"
            >
              Check /status
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
