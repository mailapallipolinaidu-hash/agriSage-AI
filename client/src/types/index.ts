export type AdvisoryType =
  | "crop_selection"
  | "fertilizer_plan"
  | "pest_diagnosis"
  | "irrigation_schedule";

export type SoilType =
  | "alluvial"
  | "black_cotton"
  | "red_loam"
  | "laterite"
  | "sandy"
  | "clay"
  | "silty"
  | "peaty";

export type Season = "kharif" | "rabi" | "zaid" | "perennial";

export type IrrigationMethod =
  | "rainfed"
  | "drip"
  | "sprinkler"
  | "flood_furrow"
  | "canal"
  | "borewell";

export type CropStage =
  | "pre_sowing"
  | "germination"
  | "vegetative"
  | "flowering"
  | "fruiting"
  | "harvest_ready";

export type RiskLevel = "low" | "moderate" | "high" | "critical";
export type AdvisoryStatus = "active" | "applied" | "archived";
export type UnitSystem = "metric" | "imperial";
export type AreaUnit = "hectares" | "acres";

export interface Profile {
  id: string;
  full_name: string;
  preferred_region: string;
  unit_system: UnitSystem;
  created_at: string;
  updated_at: string;
}

export interface Plot {
  id: string;
  user_id: string;
  name: string;
  region: string;
  area_value: number;
  area_unit: AreaUnit;
  soil_type: SoilType;
  soil_ph: number | null;
  nitrogen_kg_ha: number | null;
  phosphorus_kg_ha: number | null;
  potassium_kg_ha: number | null;
  irrigation_method: IrrigationMethod;
  current_crop: string;
  crop_stage: CropStage;
  created_at: string;
  updated_at: string;
}

export interface CropRecommendationItem {
  crop_name: string;
  variety_hint: string;
  suitability_score: number;
  duration_days: string;
  estimated_yield_range: string;
  water_requirement: "low" | "moderate" | "high";
  profitability_outlook: "low" | "moderate" | "high";
  rationale: string;
  sowing_window: string;
}

export interface CropSelectionOutput {
  title: string;
  summary: string;
  risk_level: RiskLevel;
  assumptions: string[];
  recommendations: CropRecommendationItem[];
  action_steps: string[];
  warnings: string[];
}

export interface FertilizerStageItem {
  stage: string;
  timing: string;
  recommended_inputs: string;
  application_method: string;
  purpose: string;
}

export interface FertilizerPlanOutput {
  title: string;
  summary: string;
  risk_level: RiskLevel;
  soil_assessment: {
    ph_status: string;
    n_status: string;
    p_status: string;
    k_status: string;
    notes: string;
  };
  stage_schedule: FertilizerStageItem[];
  organic_alternatives: string[];
  action_steps: string[];
  warnings: string[];
}

export interface PestCauseItem {
  name: string;
  category: string;
  confidence_pct: number;
  reasoning: string;
}

export interface ChemicalControlItem {
  active_ingredient: string;
  target: string;
  application_note: string;
  pre_harvest_interval_days: string;
  safety_precaution: string;
}

export interface PestDiagnosisOutput {
  title: string;
  summary: string;
  risk_level: RiskLevel;
  likely_causes: PestCauseItem[];
  immediate_actions: string[];
  organic_controls: string[];
  chemical_controls: ChemicalControlItem[];
  prevention_plan: string[];
  warnings: string[];
}

export interface IrrigationDayItem {
  day_label: string;
  irrigate: boolean;
  timing: string;
  estimated_duration_or_depth: string;
  rationale: string;
}

export interface IrrigationScheduleOutput {
  title: string;
  summary: string;
  risk_level: RiskLevel;
  water_stress_outlook: string;
  seven_day_plan: IrrigationDayItem[];
  conservation_tips: string[];
  action_steps: string[];
  warnings: string[];
}

export type AdvisoryOutput =
  | CropSelectionOutput
  | FertilizerPlanOutput
  | PestDiagnosisOutput
  | IrrigationScheduleOutput;

export interface AdvisorySummary {
  id: string;
  user_id?: string;
  plot_id: string;
  advisory_type: AdvisoryType;
  title: string;
  summary: string;
  risk_level: RiskLevel;
  model_used?: string;
  status: AdvisoryStatus;
  created_at: string;
  updated_at?: string;
  plots?: {
    name: string;
    region?: string;
    current_crop?: string;
  } | null;
}

export interface AdvisoryDetail extends AdvisorySummary {
  input_payload: Record<string, unknown>;
  ai_output: AdvisoryOutput;
  plots?: {
    name: string;
    region: string;
    soil_type: SoilType;
    soil_ph: number | null;
    nitrogen_kg_ha: number | null;
    phosphorus_kg_ha: number | null;
    potassium_kg_ha: number | null;
    irrigation_method: IrrigationMethod;
    current_crop: string;
    crop_stage: CropStage;
    area_value: number;
    area_unit: AreaUnit;
  } | null;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface DashboardSummary {
  counts: {
    total_plots: number;
    total_advisories: number;
    active_advisories: number;
    open_pest_alerts: number;
    by_type: Record<AdvisoryType, number>;
  };
  plots: Array<{
    id: string;
    name: string;
    region: string;
    soil_type: SoilType;
    current_crop: string;
    crop_stage: CropStage;
    area_value: number;
    area_unit: AreaUnit;
  }>;
  recent_advisories: AdvisorySummary[];
}
