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

export const areaUnits = ["hectares", "acres"] as const;
export const unitSystems = ["metric", "imperial"] as const;

export const uuidParamSchema = z.object({
  id: z.string().uuid("Invalid UUID identifier"),
});

export const plotIdParamSchema = z.object({
  plotId: z.string().uuid("Invalid plot UUID identifier"),
});

export const profileUpdateSchema = z
  .object({
    full_name: z.string().trim().min(2, "Full name must be at least 2 characters").max(100).optional(),
    preferred_region: z.string().trim().max(120).optional(),
    unit_system: z.enum(unitSystems).optional(),
  })
  .strict();

const nullableBoundedNumber = (min: number, max: number, label: string) =>
  z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? null : Number(val)),
    z
      .number({ invalid_type_error: `${label} must be a valid number` })
      .min(min, `${label} must be at least ${min}`)
      .max(max, `${label} must be at most ${max}`)
      .nullable(),
  );

export const plotCreateSchema = z
  .object({
    name: z.string().trim().min(2, "Plot name must be 2-80 characters").max(80),
    region: z.string().trim().min(2, "Region is required").max(120),
    area_value: z.coerce
      .number({ invalid_type_error: "Area must be a valid number" })
      .positive("Area must be greater than 0")
      .max(100000, "Area exceeds supported limit"),
    area_unit: z.enum(areaUnits).default("hectares"),
    soil_type: z.enum(soilTypes),
    soil_ph: nullableBoundedNumber(3.0, 10.0, "Soil pH").optional().default(null),
    nitrogen_kg_ha: nullableBoundedNumber(0, 500, "Nitrogen").optional().default(null),
    phosphorus_kg_ha: nullableBoundedNumber(0, 500, "Phosphorus").optional().default(null),
    potassium_kg_ha: nullableBoundedNumber(0, 500, "Potassium").optional().default(null),
    irrigation_method: z.enum(irrigationMethods),
    current_crop: z.string().trim().max(80).optional().default(""),
    crop_stage: z.enum(cropStages).optional().default("pre_sowing"),
  })
  .strict();

export const plotUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    region: z.string().trim().min(2).max(120).optional(),
    area_value: z.coerce.number().positive().max(100000).optional(),
    area_unit: z.enum(areaUnits).optional(),
    soil_type: z.enum(soilTypes).optional(),
    soil_ph: nullableBoundedNumber(3.0, 10.0, "Soil pH").optional(),
    nitrogen_kg_ha: nullableBoundedNumber(0, 500, "Nitrogen").optional(),
    phosphorus_kg_ha: nullableBoundedNumber(0, 500, "Phosphorus").optional(),
    potassium_kg_ha: nullableBoundedNumber(0, 500, "Potassium").optional(),
    irrigation_method: z.enum(irrigationMethods).optional(),
    current_crop: z.string().trim().max(80).optional(),
    crop_stage: z.enum(cropStages).optional(),
  })
  .strict();

export const plotListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  soil_type: z.enum(soilTypes).optional(),
});

export type PlotRecord = {
  id: string;
  user_id: string;
  name: string;
  region: string;
  area_value: number;
  area_unit: (typeof areaUnits)[number];
  soil_type: (typeof soilTypes)[number];
  soil_ph: number | null;
  nitrogen_kg_ha: number | null;
  phosphorus_kg_ha: number | null;
  potassium_kg_ha: number | null;
  irrigation_method: (typeof irrigationMethods)[number];
  current_crop: string;
  crop_stage: (typeof cropStages)[number];
  created_at: string;
  updated_at: string;
};
