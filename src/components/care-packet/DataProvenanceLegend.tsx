import { ShieldCheck, CheckCircle, Sparkles, HelpCircle, XCircle } from 'lucide-react';
import { Card } from '../ui/Card';

export function DataProvenanceLegend() {
  return (
    <Card className="bg-brand-lavender/40 border-brand-lavender-light p-4 text-xs">
      <div className="flex items-center gap-2 mb-2 font-bold text-brand-deep">
        <ShieldCheck className="w-4 h-4 text-brand-primary" />
        <span>Clinical Data Provenance Model</span>
      </div>
      <p className="text-brand-muted text-[11px] mb-3 leading-relaxed">
        Every clinical value in MaatruCare carries a verifiable origin tag. Expectant mothers can review and correct any field at any time.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
        <div className="p-2 rounded-lg bg-emerald-50/80 border border-emerald-200 flex items-center gap-1.5">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <div>
            <strong className="block text-emerald-950 font-bold">Patient-confirmed</strong>
            <span className="text-[10px] text-emerald-800">Verified by mother</span>
          </div>
        </div>

        <div className="p-2 rounded-lg bg-purple-50/80 border border-purple-200 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-brand-primary shrink-0" />
          <div>
            <strong className="block text-purple-950 font-bold">AI-extracted</strong>
            <span className="text-[10px] text-purple-800">Cited from report</span>
          </div>
        </div>

        <div className="p-2 rounded-lg bg-amber-50/80 border border-amber-200 flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          <div>
            <strong className="block text-amber-950 font-bold">Uncertain</strong>
            <span className="text-[10px] text-amber-800">Requires sign-off</span>
          </div>
        </div>

        <div className="p-2 rounded-lg bg-slate-100/80 border border-slate-200 flex items-center gap-1.5">
          <XCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <div>
            <strong className="block text-slate-800 font-bold">Missing</strong>
            <span className="text-[10px] text-slate-600">Pending record</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
