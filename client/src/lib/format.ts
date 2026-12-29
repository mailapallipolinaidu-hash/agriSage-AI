import type {
  AdvisoryStatus,
  AdvisorySummary,
  AdvisoryType,
  CropStage,
  IrrigationMethod,
  RiskLevel,
  SoilType,
  UnitSystem,
} from "../types";

export const SOIL_TYPE_LABELS: Record<SoilType, string> = {
  alluvial: "Alluvial",
  black_cotton: "Black Cotton (Vertisol)",
  red_loam: "Red Loam",
  laterite: "Laterite",
  sandy: "Sandy",
  clay: "Clay",
  silty: "Silty",
  peaty: "Peaty",
};

export const IRRIGATION_LABELS: Record<IrrigationMethod, string> = {
  rainfed: "Rainfed",
  drip: "Drip Irrigation",
  sprinkler: "Sprinkler",
  flood_furrow: "Flood / Furrow",
  canal: "Canal",
  borewell: "Borewell",
};

export const CROP_STAGE_LABELS: Record<CropStage, string> = {
  pre_sowing: "Pre-Sowing",
  germination: "Germination",
  vegetative: "Vegetative",
  flowering: "Flowering",
  fruiting: "Fruiting / Grain Fill",
  harvest_ready: "Harvest Ready",
};

export const ADVISORY_TYPE_LABELS: Record<AdvisoryType, string> = {
  crop_selection: "Crop Selection",
  fertilizer_plan: "Fertilizer (NPK) Plan",
  pest_diagnosis: "Pest & Disease Diagnosis",
  irrigation_schedule: "Irrigation Schedule",
};

export const ADVISORY_STATUS_LABELS: Record<AdvisoryStatus, string> = {
  active: "Active",
  applied: "Applied",
  archived: "Archived",
};

export const RISK_LABELS: Record<RiskLevel, string> = {
  low: "Low Risk",
  moderate: "Moderate Risk",
  high: "High Risk",
  critical: "Critical Risk",
};

export function formatNutrient(valueKgHa: number | null, unitSystem: UnitSystem): string {
  if (valueKgHa === null || Number.isNaN(Number(valueKgHa))) {
    return "Not tested";
  }
  const num = Number(valueKgHa);
  if (unitSystem === "imperial") {
    return `${(num * 0.892179).toFixed(1)} lbs/ac`;
  }
  return `${num.toFixed(1)} kg/ha`;
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function downloadJsonFile(filename: string, payload: unknown): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function downloadAdvisoriesCsv(filename: string, advisories: AdvisorySummary[]): void {
  const header = ["Date", "Type", "Title", "Risk Level", "Status", "Summary"];
  const rows = advisories.map((item) => [
    escapeCsvCell(item.created_at.slice(0, 10)),
    escapeCsvCell(ADVISORY_TYPE_LABELS[item.advisory_type]),
    escapeCsvCell(item.title),
    escapeCsvCell(item.risk_level),
    escapeCsvCell(item.status),
    escapeCsvCell(item.summary),
  ]);
  const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
