import type { PlotRecord } from "../schemas/plot.js";
import type { GenerateAdvisoryRequest } from "../schemas/advisory.js";

export const AGRISAGE_SYSTEM_INSTRUCTION = `You are AgriSage AI, a senior agronomist, soil scientist, and integrated pest management (IPM) specialist.
Your mission is to provide accurate, practical, locally adapted, and economically viable agricultural advice.

STRICT RULES:
1. Ground every recommendation strictly in the provided plot parameters (soil type, pH, NPK, irrigation method, area, region, season, crop stage, and weather).
2. Prioritize sustainable, Integrated Pest Management (IPM), and soil-health-preserving practices first; when recommending chemical inputs, always include active ingredient category, dosage guidance caution, protective gear reminder, and pre-harvest interval (PHI) notice.
3. Never fabricate local government subsidy numbers, exact current market prices, or claim guaranteed yields. Use realistic ranges and clearly state key assumptions (e.g., normal rainfall, certified seed).
4. If critical soil data (like pH or NPK) is missing, explicitly mention it in warnings and advise a standard soil test before heavy chemical application.
5. Output ONLY valid JSON matching the requested schema for advisory endpoints. For copilot chat, respond concisely in clear markdown with actionable bullet points.`;

const RISK_LEVEL_SCHEMA = {
  type: "STRING",
  enum: ["low", "moderate", "high", "critical"],
};

export const cropSelectionResponseSchema: Record<string, unknown> = {
  type: "OBJECT",
  required: [
    "title",
    "summary",
    "risk_level",
    "assumptions",
    "recommendations",
    "action_steps",
    "warnings",
  ],
  properties: {
    title: { type: "STRING" },
    summary: { type: "STRING" },
    risk_level: RISK_LEVEL_SCHEMA,
    assumptions: { type: "ARRAY", items: { type: "STRING" } },
    recommendations: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        required: [
          "crop_name",
          "variety_hint",
          "suitability_score",
          "duration_days",
          "estimated_yield_range",
          "water_requirement",
          "profitability_outlook",
          "rationale",
          "sowing_window",
        ],
        properties: {
          crop_name: { type: "STRING" },
          variety_hint: { type: "STRING" },
          suitability_score: { type: "NUMBER" },
          duration_days: { type: "STRING" },
          estimated_yield_range: { type: "STRING" },
          water_requirement: { type: "STRING", enum: ["low", "moderate", "high"] },
          profitability_outlook: { type: "STRING", enum: ["low", "moderate", "high"] },
          rationale: { type: "STRING" },
          sowing_window: { type: "STRING" },
        },
      },
    },
    action_steps: { type: "ARRAY", items: { type: "STRING" } },
    warnings: { type: "ARRAY", items: { type: "STRING" } },
  },
};

export const fertilizerPlanResponseSchema: Record<string, unknown> = {
  type: "OBJECT",
  required: [
    "title",
    "summary",
    "risk_level",
    "soil_assessment",
    "stage_schedule",
    "organic_alternatives",
    "action_steps",
    "warnings",
  ],
  properties: {
    title: { type: "STRING" },
    summary: { type: "STRING" },
    risk_level: RISK_LEVEL_SCHEMA,
    soil_assessment: {
      type: "OBJECT",
      required: ["ph_status", "n_status", "p_status", "k_status", "notes"],
      properties: {
        ph_status: { type: "STRING" },
        n_status: { type: "STRING" },
        p_status: { type: "STRING" },
        k_status: { type: "STRING" },
        notes: { type: "STRING" },
      },
    },
    stage_schedule: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        required: ["stage", "timing", "recommended_inputs", "application_method", "purpose"],
        properties: {
          stage: { type: "STRING" },
          timing: { type: "STRING" },
          recommended_inputs: { type: "STRING" },
          application_method: { type: "STRING" },
          purpose: { type: "STRING" },
        },
      },
    },
    organic_alternatives: { type: "ARRAY", items: { type: "STRING" } },
    action_steps: { type: "ARRAY", items: { type: "STRING" } },
    warnings: { type: "ARRAY", items: { type: "STRING" } },
  },
};

export const pestDiagnosisResponseSchema: Record<string, unknown> = {
  type: "OBJECT",
  required: [
    "title",
    "summary",
    "risk_level",
    "likely_causes",
    "immediate_actions",
    "organic_controls",
    "chemical_controls",
    "prevention_plan",
    "warnings",
  ],
  properties: {
    title: { type: "STRING" },
    summary: { type: "STRING" },
    risk_level: RISK_LEVEL_SCHEMA,
    likely_causes: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        required: ["name", "category", "confidence_pct", "reasoning"],
        properties: {
          name: { type: "STRING" },
          category: { type: "STRING" },
          confidence_pct: { type: "NUMBER" },
          reasoning: { type: "STRING" },
        },
      },
    },
    immediate_actions: { type: "ARRAY", items: { type: "STRING" } },
    organic_controls: { type: "ARRAY", items: { type: "STRING" } },
    chemical_controls: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        required: [
          "active_ingredient",
          "target",
          "application_note",
          "pre_harvest_interval_days",
          "safety_precaution",
        ],
        properties: {
          active_ingredient: { type: "STRING" },
          target: { type: "STRING" },
          application_note: { type: "STRING" },
          pre_harvest_interval_days: { type: "STRING" },
          safety_precaution: { type: "STRING" },
        },
      },
    },
    prevention_plan: { type: "ARRAY", items: { type: "STRING" } },
    warnings: { type: "ARRAY", items: { type: "STRING" } },
  },
};

export const irrigationScheduleResponseSchema: Record<string, unknown> = {
  type: "OBJECT",
  required: [
    "title",
    "summary",
    "risk_level",
    "water_stress_outlook",
    "seven_day_plan",
    "conservation_tips",
    "action_steps",
    "warnings",
  ],
  properties: {
    title: { type: "STRING" },
    summary: { type: "STRING" },
    risk_level: RISK_LEVEL_SCHEMA,
    water_stress_outlook: { type: "STRING" },
    seven_day_plan: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        required: [
          "day_label",
          "irrigate",
          "timing",
          "estimated_duration_or_depth",
          "rationale",
        ],
        properties: {
          day_label: { type: "STRING" },
          irrigate: { type: "BOOLEAN" },
          timing: { type: "STRING" },
          estimated_duration_or_depth: { type: "STRING" },
          rationale: { type: "STRING" },
        },
      },
    },
    conservation_tips: { type: "ARRAY", items: { type: "STRING" } },
    action_steps: { type: "ARRAY", items: { type: "STRING" } },
    warnings: { type: "ARRAY", items: { type: "STRING" } },
  },
};

function formatPlotContext(plot: PlotRecord): string {
  return [
    `Plot Name: ${plot.name}`,
    `Region: ${plot.region}`,
    `Area: ${plot.area_value} ${plot.area_unit}`,
    `Soil Type: ${plot.soil_type}`,
    `Soil pH: ${plot.soil_ph !== null ? plot.soil_ph : "NOT PROVIDED (missing)"}`,
    `Nitrogen (N): ${plot.nitrogen_kg_ha !== null ? `${plot.nitrogen_kg_ha} kg/ha` : "NOT PROVIDED (missing)"}`,
    `Phosphorus (P): ${plot.phosphorus_kg_ha !== null ? `${plot.phosphorus_kg_ha} kg/ha` : "NOT PROVIDED (missing)"}`,
    `Potassium (K): ${plot.potassium_kg_ha !== null ? `${plot.potassium_kg_ha} kg/ha` : "NOT PROVIDED (missing)"}`,
    `Irrigation Method: ${plot.irrigation_method}`,
    `Current Crop: ${plot.current_crop || "None / Fallow"}`,
    `Crop Stage: ${plot.crop_stage}`,
  ].join("\n");
}

export function buildAdvisoryPrompt(plot: PlotRecord, input: GenerateAdvisoryRequest): string {
  const header = `=== PLOT PROFILE ===\n${formatPlotContext(plot)}\n\n=== ADVISORY REQUEST ===`;

  switch (input.advisory_type) {
    case "crop_selection":
      return `${header}
Type: Crop Selection Advisory
Season: ${input.season}
Water Availability: ${input.water_availability}
Budget Tier: ${input.budget_tier}
Market Priority: ${input.market_priority}
Farmer Notes: ${input.notes || "None"}

Provide the top 3 to 5 optimal crops ranked by suitability_score (0-100) for this specific plot, soil, and season. Include realistic yield ranges, sowing window, duration, water requirement, profitability outlook, concise rationale, assumptions, actionable preparation steps, and warnings for any missing soil data.`;

    case "fertilizer_plan":
      return `${header}
Type: Soil & Fertilizer (NPK) Plan
Target Crop: ${input.target_crop}
Current Crop Stage: ${input.crop_stage}
Target Yield Note: ${input.target_yield_note || "Standard local optimum"}
Organic Preference: ${input.organic_preference ? "Yes (prioritize organic/bio-fertilizers)" : "No (balanced integrated nutrient management)"}
Last Fertilizer Applied: ${input.last_fertilizer_applied || "Not specified"}

Generate a stage-wise fertilization schedule (e.g., basal, vegetative, flowering, fruiting) tailored to the soil pH and NPK levels above. Provide clear soil_assessment statuses, organic alternatives, step-by-step action_steps, and warnings for missing soil tests or over-application risks.`;

    case "pest_diagnosis":
      return `${header}
Type: Pest & Disease Diagnostic Tool
Target Crop: ${input.target_crop}
Affected Plant Part: ${input.affected_part}
Observed Severity: ${input.severity}
Recent Weather: ${input.recent_weather || "Not specified"}
Symptom Description: ${input.symptom_description}

Produce a differential diagnosis with likely_causes (name, category such as fungal/bacterial/viral/insect/nutrient_deficiency/abiotic, confidence_pct 0-100, reasoning). Prioritize immediate_actions and organic_controls first, followed by chemical_controls with active ingredient, pre_harvest_interval_days, and safety_precaution. Add prevention_plan and warnings.`;

    case "irrigation_schedule":
      return `${header}
Type: 7-Day Irrigation & Weather Action Planner
Target Crop: ${input.target_crop}
Crop Stage: ${input.crop_stage}
Current Temperature: ${input.current_temp_c} °C
Relative Humidity: ${input.humidity_pct}%
Expected Rainfall (Next 7 Days): ${input.expected_rainfall_mm_7d} mm
Current Soil Moisture Feel: ${input.soil_moisture_feel}

Create a practical 7-day irrigation schedule (exactly 7 entries labeled Day 1 through Day 7) suited to the plot's soil type, irrigation method, crop stage, and forecast weather. Include water_stress_outlook, conservation_tips, action_steps, and warnings.`;
  }
}

export function buildCopilotSystemInstruction(
  plot: PlotRecord,
  recentAdvisories: Array<{
    advisory_type: string;
    title: string;
    summary: string;
    risk_level: string;
    created_at: string;
  }>,
): string {
  const advisoryContext =
    recentAdvisories.length === 0
      ? "No prior advisories generated for this plot yet."
      : recentAdvisories
          .map(
            (adv, idx) =>
              `${idx + 1}. [${adv.advisory_type} | Risk: ${adv.risk_level} | ${adv.created_at.slice(0, 10)}] ${adv.title}: ${adv.summary}`,
          )
          .join("\n");

  return `${AGRISAGE_SYSTEM_INSTRUCTION}

You are currently in **Plot Copilot Chat** mode for a specific farm plot. Use clear, concise markdown with bullet points. Do NOT return JSON unless explicitly asked.

=== ACTIVE PLOT CONTEXT ===
${formatPlotContext(plot)}

=== RECENT ADVISORIES (LAST ${recentAdvisories.length}) ===
${advisoryContext}`;
}
