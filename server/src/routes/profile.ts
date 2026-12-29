import { Router } from "express";
import { supabaseAdmin } from "../lib/supabase.js";
import { profileUpdateSchema } from "../schemas/plot.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { data, error } = await supabaseAdmin
      .from("profiles")
      .select("id, full_name, preferred_region, unit_system, created_at, updated_at")
      .eq("id", userId)
      .single();

    if (error || !data) {
      throw new AppError("Profile not found.", 404, "PROFILE_NOT_FOUND");
    }

    res.json({ profile: data });
  } catch (err) {
    next(err);
  }
});

router.patch("/", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const payload = profileUpdateSchema.parse(req.body);

    if (Object.keys(payload).length === 0) {
      throw new AppError("No valid fields provided for update.", 400, "EMPTY_UPDATE");
    }

    const { data, error } = await supabaseAdmin
      .from("profiles")
      .update(payload)
      .eq("id", userId)
      .select("id, full_name, preferred_region, unit_system, created_at, updated_at")
      .single();

    if (error || !data) {
      throw new AppError("Failed to update profile.", 500, "PROFILE_UPDATE_FAILED");
    }

    res.json({ profile: data });
  } catch (err) {
    next(err);
  }
});

export default router;
