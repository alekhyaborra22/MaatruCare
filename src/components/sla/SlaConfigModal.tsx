import { useState, useEffect } from 'react';
import { Card, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Alert } from '../ui/Alert';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { ReferralSlaConfig, TriagePriority } from '../../types';
import { getSlaConfigs, updateSlaConfig } from '../../services/slaEscalationService';
import {
  Sliders,
  X,
  Save,
  AlertTriangle,
} from 'lucide-react';

interface SlaConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigUpdated: () => void;
}

export function SlaConfigModal({
  isOpen,
  onClose,
  onConfigUpdated,
}: SlaConfigModalProps) {
  const [configs, setConfigs] = useState<ReferralSlaConfig[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [activePriority, setActivePriority] = useState<TriagePriority>('critical');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadConfigs();
    }
  }, [isOpen]);

  const loadConfigs = async () => {
    setLoading(true);
    try {
      const list = await getSlaConfigs();
      setConfigs(list);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const handleUpdate = async (cfg: ReferralSlaConfig) => {
    setSavingId(cfg.id);
    setError(null);
    setFeedback(null);
    try {
      const res = await updateSlaConfig(cfg.id, cfg.threshold_minutes, cfg.warning_threshold_minutes);
      if (res.success) {
        setFeedback(`Updated SLA for ${cfg.stage.replace('_', ' ')} (${cfg.triage_priority})`);
        onConfigUpdated();
        setTimeout(() => setFeedback(null), 3000);
      } else {
        setError(res.error || 'Update failed.');
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleValueChange = (cfgId: string, field: 'threshold_minutes' | 'warning_threshold_minutes', val: number) => {
    setConfigs((prev) =>
      prev.map((c) => (c.id === cfgId ? { ...c, [field]: val } : c))
    );
  };

  const filteredConfigs = configs.filter((c) => c.triage_priority === activePriority);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl my-8">
        <Card className="border-brand-lavender-light shadow-2xl bg-white overflow-hidden">
          {/* Header */}
          <div className="p-6 bg-gradient-to-r from-brand-primary to-brand-deep text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white">
                <Sliders className="w-5 h-5" />
              </span>
              <div>
                <CardTitle className="text-lg font-bold text-white">
                  Configurable SLA Thresholds
                </CardTitle>
                <p className="text-xs text-brand-lavender-light">
                  Simulation Benchmarks &bull; Configurable Timing by Stage and Priority
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-5">
            {/* Transparent Standard Disclaimer */}
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-950">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong>Clinical Transparency Rule:</strong> MaatruCare does not hardcode unsupported medical standards. Thresholds are fully configurable prototype values for simulation and demonstration.
              </span>
            </div>

            {feedback && (
              <Alert variant="success" title="Threshold Saved">
                {feedback}
              </Alert>
            )}

            {error && (
              <Alert variant="emergency" title="Validation Error">
                {error}
              </Alert>
            )}

            {/* Priority Selector */}
            <div className="flex items-center gap-2 border-b border-brand-lavender pb-3">
              <span className="text-xs font-bold text-brand-muted uppercase">Triage Priority:</span>
              {(['critical', 'urgent', 'routine'] as TriagePriority[]).map((pri) => (
                <button
                  key={pri}
                  onClick={() => setActivePriority(pri)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all ${
                    activePriority === pri
                      ? 'bg-brand-primary text-white shadow-xs'
                      : 'bg-slate-100 text-brand-muted hover:bg-slate-200'
                  }`}
                >
                  {pri}
                </button>
              ))}
            </div>

            {/* Threshold List */}
            {loading ? (
              <div className="py-8">
                <LoadingSpinner size="md" label="Loading SLA configurations..." />
              </div>
            ) : (
              <div className="space-y-3">
                {filteredConfigs.map((cfg) => (
                  <div
                    key={cfg.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5 max-w-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-brand-deep uppercase">
                          {cfg.stage.replace('_', ' ')}
                        </span>
                        {cfg.is_demo_config && (
                          <Badge variant="demo" size="sm">
                            PROTOTYPE
                          </Badge>
                        )}
                      </div>
                      <span className="text-[11px] text-brand-muted block">
                        {cfg.description}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <label className="text-[11px] text-brand-muted font-medium">
                          Warning (m):
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="999"
                          value={cfg.warning_threshold_minutes}
                          onChange={(e) =>
                            handleValueChange(cfg.id, 'warning_threshold_minutes', parseInt(e.target.value) || 1)
                          }
                          className="w-16 p-1.5 text-xs text-center border rounded-lg bg-white"
                        />
                      </div>

                      <div className="flex items-center gap-1.5">
                        <label className="text-[11px] text-brand-muted font-medium">
                          Breach (m):
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="999"
                          value={cfg.threshold_minutes}
                          onChange={(e) =>
                            handleValueChange(cfg.id, 'threshold_minutes', parseInt(e.target.value) || 1)
                          }
                          className="w-16 p-1.5 text-xs text-center border rounded-lg bg-white font-bold text-red-600"
                        />
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        isLoading={savingId === cfg.id}
                        onClick={() => handleUpdate(cfg)}
                        leftIcon={<Save className="w-3.5 h-3.5 text-brand-primary" />}
                        className="text-xs shrink-0"
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-end pt-3 border-t border-brand-lavender/60">
              <Button variant="primary" size="sm" onClick={onClose}>
                Done
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
