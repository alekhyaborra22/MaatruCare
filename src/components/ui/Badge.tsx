import React from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'emergency' | 'neutral' | 'demo';
  size?: 'sm' | 'md';
}

export function Badge({
  className,
  variant = 'primary',
  size = 'md',
  children,
  ...props
}: BadgeProps) {
  const variants = {
    primary: 'bg-brand-lavender text-brand-primary border-brand-lavender-light',
    secondary: 'bg-brand-lavender-light text-brand-deep border-brand-lavender-hover',
    success: 'bg-emerald-50 text-brand-success border-emerald-200',
    warning: 'bg-amber-50 text-brand-warning border-amber-200',
    emergency: 'bg-red-50 text-brand-emergency border-red-200',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    demo: 'bg-brand-lavender text-brand-deep border-brand-lavender-hover font-mono tracking-wide',
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5 rounded-md font-medium border',
    md: 'text-xs px-2.5 py-1 rounded-full font-semibold border',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 transition-colors',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
