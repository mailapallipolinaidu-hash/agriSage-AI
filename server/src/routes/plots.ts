import { Router } from "express";
import { supabaseAdmin } from "../lib/supabase.js";
import {
  plotCreateSchema,
  plotIdParamSchema,
  plotListQuerySchema,
  plotUpdateSchema,
} from "../schemas/plot.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const query = plotListQuerySchema.parse(req.query);

    let dbQuery = supabaseAdmin
      .from("plots")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (query.soil_type) {
      dbQuery = dbQuery.eq("soil_type", query.soil_type);
    }

    if (query.search) {
      const escaped = query.search.replace(/[%_\\]/g, "\\$&");
      dbQuery = dbQuery.or(`name.ilike.%${escaped}%,region.ilike.%${escaped}%,current_crop.ilike.%${escaped}%`);
    }

    const { data, error } = await dbQuery;
    if (error) {
      throw new AppError("Failed to fetch farm plots.", 500, "DB_ERROR");
    }

    res.json({ plots: data ?? [] });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const payload = plotCreateSchema.parse(req.body);

    const { data, error } = await supabaseAdmin
      .from("plots")
      .insert({
        user_id: userId,
        ...payload,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new AppError("Failed to create farm plot.", 500, "PLOT_CREATE_FAILED");
    }

    res.status(201).json({ plot: data });
  } catch (err) {
    next(err);
  }
});

router.get("/:plotId", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { plotId } = plotIdParamSchema.parse(req.params);

    const { data, error } = await supabaseAdmin
      .from("plots")
      .select("*")
      .eq("id", plotId)
      .eq("user_id", userId)
      .single();

    if (error || !data) {
      throw new AppError("Farm plot not found.", 404, "PLOT_NOT_FOUND");
    }

    res.json({ plot: data });
  } catch (err) {
    next(err);
  }
});

router.patch("/:plotId", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { plotId } = plotIdParamSchema.parse(req.params);
    const payload = plotUpdateSchema.parse(req.body);

    if (Object.keys(payload).length === 0) {
      throw new AppError("No valid fields provided for update.", 400, "EMPTY_UPDATE");
    }

    const { data, error } = await supabaseAdmin
      .from("plots")
      .update(payload)
      .eq("id", plotId)
      .eq("user_id", userId)
      .select("*")
      .single();

    if (error || !data) {
      throw new AppError("Farm plot not found or could not be updated.", 404, "PLOT_NOT_FOUND");
    }

    res.json({ plot: data });
  } catch (err) {
    next(err);
  }
});

router.delete("/:plotId", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { plotId } = plotIdParamSchema.parse(req.params);

    const { data, error } = await supabaseAdmin
      .from("plots")
      .delete()
      .eq("id", plotId)
      .eq("user_id", userId)
      .select("id")
      .single();

    if (error || !data) {
      throw new AppError("Farm plot not found.", 404, "PLOT_NOT_FOUND");
    }

    res.json({ deleted: true, id: data.id });
  } catch (err) {
    next(err);
  }
});

export default router;
