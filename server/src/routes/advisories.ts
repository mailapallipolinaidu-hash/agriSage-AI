import { Router } from "express";
import { supabaseAdmin } from "../lib/supabase.js";
import {
  advisoryListQuerySchema,
  advisoryStatusUpdateSchema,
  cropSelectionOutputSchema,
  fertilizerPlanOutputSchema,
  generateAdvisoryRequestSchema,
  irrigationScheduleOutputSchema,
  pestDiagnosisOutputSchema,
} from "../schemas/advisory.js";
import { uuidParamSchema, type PlotRecord } from "../schemas/plot.js";
import { AppError } from "../middleware/errorHandler.js";
import { aiRateLimiter } from "../middleware/rateLimit.js";
import { GEMINI_MODEL, generateValidatedStructuredOutput } from "../services/gemini.js";
import {
  AGRISAGE_SYSTEM_INSTRUCTION,
  buildAdvisoryPrompt,
  cropSelectionResponseSchema,
  fertilizerPlanResponseSchema,
  irrigationScheduleResponseSchema,
  pestDiagnosisResponseSchema,
} from "../services/prompts.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const query = advisoryListQuerySchema.parse(req.query);

    let dbQuery = supabaseAdmin
      .from("advisories")
      .select("id, user_id, plot_id, advisory_type, title, summary, risk_level, model_used, status, created_at, updated_at, plots(name, region, current_crop)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (query.plot_id) {
      dbQuery = dbQuery.eq("plot_id", query.plot_id);
    }
    if (query.advisory_type) {
      dbQuery = dbQuery.eq("advisory_type", query.advisory_type);
    }
    if (query.status) {
      dbQuery = dbQuery.eq("status", query.status);
    }

    const { data, error } = await dbQuery;
    if (error) {
      throw new AppError("Failed to fetch advisories.", 500, "DB_ERROR");
    }

    res.json({ advisories: data ?? [] });
  } catch (err) {
    next(err);
  }
});

router.post("/generate", aiRateLimiter, async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const requestInput = generateAdvisoryRequestSchema.parse(req.body);

    // Ownership verification
    const { data: plot, error: plotError } = await supabaseAdmin
      .from("plots")
      .select("*")
      .eq("id", requestInput.plot_id)
      .eq("user_id", userId)
      .single();

    if (plotError || !plot) {
      throw new AppError("Selected farm plot not found.", 404, "PLOT_NOT_FOUND");
    }

    const plotRecord = plot as PlotRecord;
    const userPrompt = buildAdvisoryPrompt(plotRecord, requestInput);

    let aiOutput: {
      title: string;
      summary: string;
      risk_level: "low" | "moderate" | "high" | "critical";
      [key: string]: unknown;
    };

    switch (requestInput.advisory_type) {
      case "crop_selection":
        aiOutput = await generateValidatedStructuredOutput({
          systemInstruction: AGRISAGE_SYSTEM_INSTRUCTION,
          userPrompt,
          responseSchema: cropSelectionResponseSchema,
          zodSchema: cropSelectionOutputSchema,
        });
        break;
      case "fertilizer_plan":
        aiOutput = await generateValidatedStructuredOutput({
          systemInstruction: AGRISAGE_SYSTEM_INSTRUCTION,
          userPrompt,
          responseSchema: fertilizerPlanResponseSchema,
          zodSchema: fertilizerPlanOutputSchema,
        });
        break;
      case "pest_diagnosis":
        aiOutput = await generateValidatedStructuredOutput({
          systemInstruction: AGRISAGE_SYSTEM_INSTRUCTION,
          userPrompt,
          responseSchema: pestDiagnosisResponseSchema,
          zodSchema: pestDiagnosisOutputSchema,
        });
        break;
      case "irrigation_schedule":
        aiOutput = await generateValidatedStructuredOutput({
          systemInstruction: AGRISAGE_SYSTEM_INSTRUCTION,
          userPrompt,
          responseSchema: irrigationScheduleResponseSchema,
          zodSchema: irrigationScheduleOutputSchema,
        });
        break;
    }

    const { plot_id: _plotId, advisory_type: _type, ...inputPayload } = requestInput;

    const { data: inserted, error: insertError } = await supabaseAdmin
      .from("advisories")
      .insert({
        user_id: userId,
        plot_id: plotRecord.id,
        advisory_type: requestInput.advisory_type,
        title: aiOutput.title,
        summary: aiOutput.summary,
        risk_level: aiOutput.risk_level,
        input_payload: inputPayload,
        ai_output: aiOutput,
        model_used: GEMINI_MODEL,
        status: "active",
      })
      .select("*, plots(name, region, soil_type, soil_ph, nitrogen_kg_ha, phosphorus_kg_ha, potassium_kg_ha, irrigation_method, current_crop, crop_stage, area_value, area_unit)")
      .single();

    if (insertError || !inserted) {
      throw new AppError("Failed to save generated advisory.", 500, "DB_INSERT_FAILED");
    }

    res.status(201).json({ advisory: inserted });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { id } = uuidParamSchema.parse(req.params);

    const { data, error } = await supabaseAdmin
      .from("advisories")
      .select("*, plots(name, region, soil_type, soil_ph, nitrogen_kg_ha, phosphorus_kg_ha, potassium_kg_ha, irrigation_method, current_crop, crop_stage, area_value, area_unit)")
      .eq("id", id)
      .eq("user_id", userId)
      .single();

    if (error || !data) {
      throw new AppError("Advisory not found.", 404, "ADVISORY_NOT_FOUND");
    }

    res.json({ advisory: data });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { id } = uuidParamSchema.parse(req.params);
    const { status } = advisoryStatusUpdateSchema.parse(req.body);

    const { data, error } = await supabaseAdmin
      .from("advisories")
      .update({ status })
      .eq("id", id)
      .eq("user_id", userId)
      .select("id, status, updated_at")
      .single();

    if (error || !data) {
      throw new AppError("Advisory not found.", 404, "ADVISORY_NOT_FOUND");
    }

    res.json({ advisory: data });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { id } = uuidParamSchema.parse(req.params);

    const { data, error } = await supabaseAdmin
      .from("advisories")
      .delete()
      .eq("id", id)
      .eq("user_id", userId)
      .select("id")
      .single();

    if (error || !data) {
      throw new AppError("Advisory not found.", 404, "ADVISORY_NOT_FOUND");
    }

    res.json({ deleted: true, id: data.id });
  } catch (err) {
    next(err);
  }
});

export default router;
