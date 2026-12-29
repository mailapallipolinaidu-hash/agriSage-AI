import { Bug, Droplets, FlaskConical, Sprout } from "lucide-react";
import type { AdvisoryStatus, AdvisoryType, RiskLevel } from "../../types";
import { ADVISORY_STATUS_LABELS, ADVISORY_TYPE_LABELS, RISK_LABELS } from "../../lib/format";

export function RiskBadge({ level }: { level: RiskLevel }) {
  const styles: Record<RiskLevel, string> = {
    low: "bg-emerald-50 text-emerald-800 border-emerald-200",
    moderate: "bg-amber-50 text-amber-800 border-amber-200",
    high: "bg-orange-50 text-orange-800 border-orange-200",
    critical: "bg-red-50 text-red-800 border-red-200",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[level]}`}>
      {RISK_LABELS[level]}
    </span>
  );
}

export function AdvisoryTypeBadge({ type }: { type: AdvisoryType }) {
  const icons: Record<AdvisoryType, typeof Sprout> = {
    crop_selection: Sprout,
    fertilizer_plan: FlaskConical,
    pest_diagnosis: Bug,
    irrigation_schedule: Droplets,
  };
  const styles: Record<AdvisoryType, string> = {
    crop_selection: "bg-emerald-50 text-emerald-900",
    fertilizer_plan: "bg-amber-50 text-amber-900",
    pest_diagnosis: "bg-rose-50 text-rose-900",
    irrigation_schedule: "bg-sky-50 text-sky-900",
  };
  const Icon = icons[type];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${styles[type]}`}>
      <Icon className="h-3.5 w-3.5" />
      {ADVISORY_TYPE_LABELS[type]}
    </span>
  );
}

export function AdvisoryStatusSelect({
  value,
  onChange,
  disabled,
}: {
  value: AdvisoryStatus;
  onChange: (next: AdvisoryStatus) => void;
  disabled?: boolean;
}) {
  return (
    <select
      aria-label="Advisory status"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value as AdvisoryStatus)}
      className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60"
    >
      {(Object.keys(ADVISORY_STATUS_LABELS) as AdvisoryStatus[]).map((statusKey) => (
        <option key={statusKey} value={statusKey}>
          Status: {ADVISORY_STATUS_LABELS[statusKey]}
        </option>
      ))}
    </select>
  );
}
