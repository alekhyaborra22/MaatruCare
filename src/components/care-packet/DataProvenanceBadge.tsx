import { DataProvenance } from '../../types';
import { CheckCircle, Sparkles, HelpCircle, XCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface DataProvenanceBadgeProps {
  provenance: DataProvenance;
  className?: string;
  showIcon?: boolean;
}

export function DataProvenanceBadge({
  provenance,
  className,
  showIcon = true,
}: DataProvenanceBadgeProps) {
  const configs: Record<
    DataProvenance,
    { label: string; icon: React.ReactNode; style: string }
  > = {
    patient_confirmed: {
      label: 'Patient-confirmed',
      icon: <CheckCircle className="w-3 h-3 text-emerald-600" />,
      style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
    ai_extracted: {
      label: 'AI-extracted',
      icon: <Sparkles className="w-3 h-3 text-brand-primary" />,
      style: 'bg-purple-50 text-brand-primary border-purple-200',
    },
    uncertain: {
      label: 'Uncertain',
      icon: <HelpCircle className="w-3 h-3 text-amber-600" />,
      style: 'bg-amber-50 text-amber-900 border-amber-200',
    },
    missing: {
      label: 'Missing',
      icon: <XCircle className="w-3 h-3 text-slate-500" />,
      style: 'bg-slate-100 text-slate-700 border-slate-200',
    },
  };

  const config = configs[provenance] || configs.patient_confirmed;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border shadow-2xs transition-colors',
        config.style,
        className
      )}
      title={`Data Provenance: ${config.label}`}
    >
      {showIcon && config.icon}
      <span>{config.label}</span>
    </span>
  );
}
