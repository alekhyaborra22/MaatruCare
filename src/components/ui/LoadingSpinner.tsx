import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

export interface LoadingSpinnerProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export function LoadingSpinner({
  className,
  size = 'md',
  label,
}: LoadingSpinnerProps) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-10 h-10',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 p-4">
      <Loader2
        className={cn('animate-spin text-brand-primary', sizes[size], className)}
      />
      {label && <p className="text-sm font-medium text-brand-muted">{label}</p>}
    </div>
  );
}
