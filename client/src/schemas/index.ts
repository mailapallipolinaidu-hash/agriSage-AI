import { z } from "zod";

export const soilTypes = [
  "alluvial",
  "black_cotton",
  "red_loam",
  "laterite",
  "sandy",
  "clay",
  "silty",
  "peaty",
] as const;

export const irrigationMethods = [
  "rainfed",
  "drip",
  "sprinkler",
  "flood_furrow",
  "canal",
  "borewell",
] as const;

export const cropStages = [
  "pre_sowing",
  "germination",
  "vegetative",
  "flowering",
  "fruiting",
  "harvest_ready",
] as const;

export const advisoryTypes = [
  "crop_selection",
  "fertilizer_plan",
  "pest_diagnosis",
  "irrigation_schedule",
] as const;

export const seasons = ["kharif", "rabi", "zaid", "perennial"] as const;
export const budgetTiers = ["low", "medium", "high"] as const;
export const riskLevels = ["low", "moderate", "high", "critical"] as const;
export const advisoryStatuses = ["active", "applied", "archived"] as const;
export const waterAvailabilityLevels = ["scarce", "moderate", "abundant"] as const;
export const marketPriorities = ["yield", "profit", "drought_resilience", "soil_health"] as const;
export const affectedParts = ["leaves", "stem", "roots", "fruit_flower", "whole_plant"] as const;
export const soilMoistureFeels = ["dry_cracked", "slightly_dry", "moist", "waterlogged"] as const;
export const areaUnits = ["hectares", "acres"] as const;
export const unitSystems = ["metric", "imperial"] as const;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  full_name: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  preferred_region: z.string().trim().min(2, "Enter your state or district").max(120),
});

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
  preferred_region: z.string().trim().max(120),
  unit_system: z.enum(unitSystems),
});

const optionalBoundedNumber = (min: number, max: number, label: string) =>
  z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? null : Number(val)),
    z
      .number({ invalid_type_error: `${label} must be a valid number` })
      .min(min, `${label} must be at least ${min}`)
      .max(max, `${label} must be at most ${max}`)
      .nullable(),
  );

export const plotFormSchema = z.object({
  name: z.string().trim().min(2, "Plot name must be 2–80 characters").max(80),
  region: z.string().trim().min(2, "Region (State / District) is required").max(120),
  area_value: z.coerce
    .number({ invalid_type_error: "Enter a valid area" })
    .positive("Area must be greater than 0")
    .max(100000),
  area_unit: z.enum(areaUnits),
  soil_type: z.enum(soilTypes),
  soil_ph: optionalBoundedNumber(3.0, 10.0, "Soil pH"),
  nitrogen_kg_ha: optionalBoundedNumber(0, 500, "Nitrogen"),
  phosphorus_kg_ha: optionalBoundedNumber(0, 500, "Phosphorus"),
  potassium_kg_ha: optionalBoundedNumber(0, 500, "Potassium"),
  irrigation_method: z.enum(irrigationMethods),
  current_crop: z.string().trim().max(80).default(""),
  crop_stage: z.enum(cropStages),
});

export const cropSelectionFormSchema = z.object({
  advisory_type: z.literal("crop_selection"),
  plot_id: z.string().uuid("Select a farm plot"),
  season: z.enum(seasons),
  water_availability: z.enum(waterAvailabilityLevels),
  budget_tier: z.enum(budgetTiers),
  market_priority: z.enum(marketPriorities),
  notes: z.string().trim().max(500).default(""),
});

export const fertilizerPlanFormSchema = z.object({
  advisory_type: z.literal("fertilizer_plan"),
  plot_id: z.string().uuid("Select a farm plot"),
  target_crop: z.string().trim().min(2, "Target crop is required").max(80),
  crop_stage: z.enum(cropStages),
  target_yield_note: z.string().trim().max(200).default(""),
  organic_preference: z.boolean().default(false),
  last_fertilizer_applied: z.string().trim().max(200).default(""),
});

export const pestDiagnosisFormSchema = z.object({
  advisory_type: z.literal("pest_diagnosis"),
  plot_id: z.string().uuid("Select a farm plot"),
  target_crop: z.string().trim().min(2, "Target crop is required").max(80),
  affected_part: z.enum(affectedParts),
  symptom_description: z
    .string()
    .trim()
    .min(15, "Describe symptoms in at least 15 characters")
    .max(1500),
  severity: z.enum(riskLevels),
  recent_weather: z.string().trim().max(300).default(""),
});

export const irrigationScheduleFormSchema = z.object({
  advisory_type: z.literal("irrigation_schedule"),
  plot_id: z.string().uuid("Select a farm plot"),
  target_crop: z.string().trim().min(2, "Target crop is required").max(80),
  crop_stage: z.enum(cropStages),
  current_temp_c: z.coerce.number().min(-10).max(58),
  humidity_pct: z.coerce.number().min(0).max(100),
  expected_rainfall_mm_7d: z.coerce.number().min(0).max(1500),
  soil_moisture_feel: z.enum(soilMoistureFeels),
});

export const chatMessageSchema = z.object({
  message: z.string().trim().min(1, "Enter a question").max(2000, "Message is too long"),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ProfileUpdateValues = z.infer<typeof profileUpdateSchema>;
export type PlotFormValues = z.infer<typeof plotFormSchema>;
