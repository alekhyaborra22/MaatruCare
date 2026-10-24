import React from 'react';
import { cn } from '../../lib/utils';
import { AlertCircle, CheckCircle2, AlertTriangle, Info } from 'lucide-react';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'emergency';
  title?: string;
  icon?: React.ReactNode;
}

export function Alert({
  className,
  variant = 'info',
  title,
  icon,
  children,
  ...props
}: AlertProps) {
  const configs = {
    info: {
      container: 'bg-brand-lavender/60 border-brand-lavender-light text-brand-text',
      title: 'text-brand-deep',
      defaultIcon: <Info className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />,
    },
    success: {
      container: 'bg-emerald-50/70 border-emerald-200 text-slate-800',
      title: 'text-emerald-900',
      defaultIcon: <CheckCircle2 className="w-5 h-5 text-brand-success shrink-0 mt-0.5" />,
    },
    warning: {
      container: 'bg-amber-50/70 border-amber-200 text-slate-800',
      title: 'text-amber-950',
      defaultIcon: <AlertTriangle className="w-5 h-5 text-brand-warning shrink-0 mt-0.5" />,
    },
    emergency: {
      container: 'bg-red-50 border-red-200 text-slate-800',
      title: 'text-red-950',
      defaultIcon: <AlertCircle className="w-5 h-5 text-brand-emergency shrink-0 mt-0.5" />,
    },
  };

  const config = configs[variant];

  return (
    <div
      role="alert"
      className={cn(
        'flex gap-3.5 p-4 rounded-xl border text-sm',
        config.container,
        className
      )}
      {...props}
    >
      {icon || config.defaultIcon}
      <div className="flex-1 space-y-1">
        {title && <h5 className={cn('font-semibold leading-tight', config.title)}>{title}</h5>}
        <div className="text-sm opacity-90 leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
