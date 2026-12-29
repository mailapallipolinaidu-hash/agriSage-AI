import { z } from "zod";
import { cropStages } from "./plot.js";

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

export const cropSelectionInputSchema = z
  .object({
    advisory_type: z.literal("crop_selection"),
    plot_id: z.string().uuid("Please select a valid plot"),
    season: z.enum(seasons),
    water_availability: z.enum(waterAvailabilityLevels),
    budget_tier: z.enum(budgetTiers),
    market_priority: z.enum(marketPriorities),
    notes: z.string().trim().max(500).optional().default(""),
  })
  .strict();

export const fertilizerPlanInputSchema = z
  .object({
    advisory_type: z.literal("fertilizer_plan"),
    plot_id: z.string().uuid("Please select a valid plot"),
    target_crop: z.string().trim().min(2, "Target crop is required").max(80),
    crop_stage: z.enum(cropStages),
    target_yield_note: z.string().trim().max(200).optional().default(""),
    organic_preference: z.boolean().default(false),
    last_fertilizer_applied: z.string().trim().max(200).optional().default(""),
  })
  .strict();

export const pestDiagnosisInputSchema = z
  .object({
    advisory_type: z.literal("pest_diagnosis"),
    plot_id: z.string().uuid("Please select a valid plot"),
    target_crop: z.string().trim().min(2, "Target crop is required").max(80),
    affected_part: z.enum(affectedParts),
    symptom_description: z
      .string()
      .trim()
      .min(15, "Please describe symptoms in at least 15 characters")
      .max(1500),
    severity: z.enum(riskLevels),
    recent_weather: z.string().trim().max(300).optional().default(""),
  })
  .strict();

export const irrigationScheduleInputSchema = z
  .object({
    advisory_type: z.literal("irrigation_schedule"),
    plot_id: z.string().uuid("Please select a valid plot"),
    target_crop: z.string().trim().min(2, "Target crop is required").max(80),
    crop_stage: z.enum(cropStages),
    current_temp_c: z.coerce.number().min(-10).max(58),
    humidity_pct: z.coerce.number().min(0).max(100),
    expected_rainfall_mm_7d: z.coerce.number().min(0).max(1500),
    soil_moisture_feel: z.enum(soilMoistureFeels),
  })
  .strict();

export const generateAdvisoryRequestSchema = z.discriminatedUnion("advisory_type", [
  cropSelectionInputSchema,
  fertilizerPlanInputSchema,
  pestDiagnosisInputSchema,
  irrigationScheduleInputSchema,
]);

export const advisoryStatusUpdateSchema = z
  .object({
    status: z.enum(advisoryStatuses),
  })
  .strict();

export const advisoryListQuerySchema = z.object({
  plot_id: z.string().uuid().optional(),
  advisory_type: z.enum(advisoryTypes).optional(),
  status: z.enum(advisoryStatuses).optional(),
});

// ---- AI Output Schemas ----

export const cropSelectionOutputSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  risk_level: z.enum(riskLevels),
  assumptions: z.array(z.string()),
  recommendations: z
    .array(
      z.object({
        crop_name: z.string().min(1),
        variety_hint: z.string().min(1),
        suitability_score: z.number().min(0).max(100),
        duration_days: z.string().min(1),
        estimated_yield_range: z.string().min(1),
        water_requirement: z.enum(["low", "moderate", "high"]),
        profitability_outlook: z.enum(["low", "moderate", "high"]),
        rationale: z.string().min(1),
        sowing_window: z.string().min(1),
      }),
    )
    .min(1)
    .max(6),
  action_steps: z.array(z.string()).min(1),
  warnings: z.array(z.string()),
});

export const fertilizerPlanOutputSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  risk_level: z.enum(riskLevels),
  soil_assessment: z.object({
    ph_status: z.string().min(1),
    n_status: z.string().min(1),
    p_status: z.string().min(1),
    k_status: z.string().min(1),
    notes: z.string().min(1),
  }),
  stage_schedule: z
    .array(
      z.object({
        stage: z.string().min(1),
        timing: z.string().min(1),
        recommended_inputs: z.string().min(1),
        application_method: z.string().min(1),
        purpose: z.string().min(1),
      }),
    )
    .min(1),
  organic_alternatives: z.array(z.string()),
  action_steps: z.array(z.string()).min(1),
  warnings: z.array(z.string()),
});

export const pestDiagnosisOutputSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  risk_level: z.enum(riskLevels),
  likely_causes: z
    .array(
      z.object({
        name: z.string().min(1),
        category: z.string().min(1),
        confidence_pct: z.number().min(0).max(100),
        reasoning: z.string().min(1),
      }),
    )
    .min(1),
  immediate_actions: z.array(z.string()).min(1),
  organic_controls: z.array(z.string()),
  chemical_controls: z.array(
    z.object({
      active_ingredient: z.string().min(1),
      target: z.string().min(1),
      application_note: z.string().min(1),
      pre_harvest_interval_days: z.string().min(1),
      safety_precaution: z.string().min(1),
    }),
  ),
  prevention_plan: z.array(z.string()).min(1),
  warnings: z.array(z.string()),
});

export const irrigationScheduleOutputSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  risk_level: z.enum(riskLevels),
  water_stress_outlook: z.string().min(1),
  seven_day_plan: z
    .array(
      z.object({
        day_label: z.string().min(1),
        irrigate: z.boolean(),
        timing: z.string().min(1),
        estimated_duration_or_depth: z.string().min(1),
        rationale: z.string().min(1),
      }),
    )
    .min(1)
    .max(7),
  conservation_tips: z.array(z.string()),
  action_steps: z.array(z.string()).min(1),
  warnings: z.array(z.string()),
});

export type GenerateAdvisoryRequest = z.infer<typeof generateAdvisoryRequestSchema>;
export type AdvisoryType = (typeof advisoryTypes)[number];
