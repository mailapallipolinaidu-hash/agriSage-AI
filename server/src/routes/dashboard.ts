import { Router } from "express";
import { supabaseAdmin } from "../lib/supabase.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

router.get("/summary", async (req, res, next) => {
  try {
    const userId = req.user!.id;

    const [plotsRes, advisoriesRes, recentRes] = await Promise.all([
      supabaseAdmin
        .from("plots")
        .select("id, name, region, soil_type, current_crop, crop_stage, area_value, area_unit", {
          count: "exact",
        })
        .eq("user_id", userId)
        .order("updated_at", { ascending: false }),
      supabaseAdmin
        .from("advisories")
        .select("advisory_type, risk_level, status")
        .eq("user_id", userId),
      supabaseAdmin
        .from("advisories")
        .select("id, plot_id, advisory_type, title, summary, risk_level, status, created_at, plots(name)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    if (plotsRes.error) {
      throw new AppError("Failed to load plots summary.", 500, "DB_ERROR");
    }
    if (advisoriesRes.error) {
      throw new AppError("Failed to load advisories summary.", 500, "DB_ERROR");
    }
    if (recentRes.error) {
      throw new AppError("Failed to load recent advisories.", 500, "DB_ERROR");
    }

    const advisoriesByType: Record<string, number> = {
      crop_selection: 0,
      fertilizer_plan: 0,
      pest_diagnosis: 0,
      irrigation_schedule: 0,
    };

    let openPestAlerts = 0;
    let activeAdvisories = 0;

    for (const row of advisoriesRes.data ?? []) {
      advisoriesByType[row.advisory_type] = (advisoriesByType[row.advisory_type] ?? 0) + 1;
      if (row.status === "active") {
        activeAdvisories += 1;
      }
      if (
        row.advisory_type === "pest_diagnosis" &&
        row.status === "active" &&
        (row.risk_level === "high" || row.risk_level === "critical")
      ) {
        openPestAlerts += 1;
      }
    }

    res.json({
      counts: {
        total_plots: plotsRes.count ?? 0,
        total_advisories: (advisoriesRes.data ?? []).length,
        active_advisories: activeAdvisories,
        open_pest_alerts: openPestAlerts,
        by_type: advisoriesByType,
      },
      plots: (plotsRes.data ?? []).slice(0, 6),
      recent_advisories: recentRes.data ?? [],
    });
  } catch (err) {
    next(err);
  }
});

export default router;
