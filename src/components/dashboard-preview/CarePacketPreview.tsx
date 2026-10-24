import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { 
  Heart, 
  Baby, 
  Calendar, 
  Droplet, 
  User, 
  CheckCircle,
  Sparkles,
  HelpCircle,
  FileText
} from 'lucide-react';

export function CarePacketPreview() {
  return (
    <Card className="border-brand-lavender-light shadow-card bg-white h-full flex flex-col justify-between">
      <div>
        <CardHeader className="pb-3 border-b border-brand-lavender/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-brand-lavender flex items-center justify-center text-brand-primary">
                <FileText className="w-4 h-4" />
              </span>
              <div>
                <CardTitle className="text-base font-bold text-brand-text">
                  Pregnancy Care Packet
                </CardTitle>
                <span className="text-xs text-brand-muted font-mono">
                  ID: #PKT-9428-MTR (Synthetic Record)
                </span>
              </div>
            </div>
            <Badge variant="demo" size="sm">
              ILLUSTRATIVE DEMO
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="pt-4 space-y-4">
          {/* Top Vital Stats Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-brand-lavender/50 border border-brand-lavender-light">
              <span className="text-[11px] font-medium text-brand-muted flex items-center gap-1 mb-1">
                <Baby className="w-3.5 h-3.5 text-brand-primary" />
                Gestational Age
              </span>
              <span className="text-sm font-bold text-brand-deep block">28w 4d</span>
              <span className="text-[10px] text-brand-primary font-medium">Trimester 3</span>
            </div>

            <div className="p-3 rounded-xl bg-brand-lavender/50 border border-brand-lavender-light">
              <span className="text-[11px] font-medium text-brand-muted flex items-center gap-1 mb-1">
                <Calendar className="w-3.5 h-3.5 text-brand-primary" />
                Est. Due Date
              </span>
              <span className="text-sm font-bold text-brand-deep block">14 Nov 2026</span>
              <span className="text-[10px] text-emerald-600 font-medium">Ultrasound verified</span>
            </div>

            <div className="p-3 rounded-xl bg-brand-lavender/50 border border-brand-lavender-light">
              <span className="text-[11px] font-medium text-brand-muted flex items-center gap-1 mb-1">
                <Droplet className="w-3.5 h-3.5 text-brand-emergency" />
                Blood Group
              </span>
              <span className="text-sm font-bold text-brand-deep block">O+ (Rh Pos)</span>
              <span className="text-[10px] text-brand-muted">Donor match ready</span>
            </div>

            <div className="p-3 rounded-xl bg-brand-lavender/50 border border-brand-lavender-light">
              <span className="text-[11px] font-medium text-brand-muted flex items-center gap-1 mb-1">
                <Heart className="w-3.5 h-3.5 text-brand-primary" />
                Last BP / Hb
              </span>
              <span className="text-sm font-bold text-brand-deep block">118/74 mmHg</span>
              <span className="text-[10px] text-brand-muted">Hb: 10.8 g/dL</span>
            </div>
          </div>

          {/* Clinical Provenance Matrix */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-brand-deep">
              <span>Medical History with Data Provenance</span>
              <span className="text-[10px] text-brand-muted font-normal">Provenance enforced</span>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="p-2.5 rounded-xl bg-white border border-brand-lavender-light flex items-center justify-between">
                <div>
                  <span className="font-semibold text-brand-text">Gestational Hypertension</span>
                  <span className="text-brand-muted block text-[11px]">Recorded at ANM Visit #3 (Wk 24)</span>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-brand-success border border-emerald-200">
                  <CheckCircle className="w-3 h-3" />
                  Patient-confirmed
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-brand-lavender-light flex items-center justify-between">
                <div>
                  <span className="font-semibold text-brand-text">Allergy: Penicillin (Severe)</span>
                  <span className="text-brand-muted block text-[11px]">Extracted from Govt District Hospital Discharge</span>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-50 text-brand-primary border border-purple-200">
                  <Sparkles className="w-3 h-3" />
                  AI-extracted
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-brand-lavender-light flex items-center justify-between">
                <div>
                  <span className="font-semibold text-brand-text">Thyroid Screening (TSH)</span>
                  <span className="text-brand-muted block text-[11px]">Lab scan pending manual confirmation</span>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-brand-warning border border-amber-200">
                  <HelpCircle className="w-3 h-3" />
                  Uncertain
                </span>
              </div>
            </div>
          </div>

          {/* Emergency Contacts with Consent Status */}
          <div className="p-3 rounded-xl bg-brand-lavender/40 border border-brand-lavender-light text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-brand-deep flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-brand-primary" />
                Emergency Contact & Consent
              </span>
              <span className="text-[10px] font-medium text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded">
                Sharing Authorized
              </span>
            </div>
            <div className="flex items-center justify-between pt-1">
              <div>
                <span className="font-bold text-brand-text">Ramesh Sharma</span>
                <span className="text-brand-muted text-[11px] ml-1.5">(Husband / Primary)</span>
              </div>
              <span className="font-mono text-brand-deep text-[11px]">+91 98765 43210</span>
            </div>
          </div>
        </CardContent>
      </div>

      <div className="px-6 pb-4 pt-2 text-[11px] text-brand-muted border-t border-brand-lavender flex items-center justify-between">
        <span>ASHA Worker: Sunita Devi (#104)</span>
        <span className="font-medium text-brand-deep">District Hospital Referral Ready</span>
      </div>
    </Card>
  );
}
