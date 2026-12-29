import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { Plot, UnitSystem } from "../../types";
import { formatNutrient } from "../../lib/format";

function getPhStatus(ph: number | null): { label: string; color: string } {
  if (ph === null) {
    return { label: "Untested", color: "bg-slate-100 text-slate-700 border-slate-200" };
  }
  if (ph < 5.5) {
    return { label: "Strongly Acidic", color: "bg-red-50 text-red-800 border-red-200" };
  }
  if (ph < 6.2) {
    return { label: "Slightly Acidic", color: "bg-amber-50 text-amber-800 border-amber-200" };
  }
  if (ph <= 7.5) {
    return { label: "Optimal / Neutral", color: "bg-emerald-50 text-emerald-800 border-emerald-200" };
  }
  if (ph <= 8.2) {
    return { label: "Slightly Alkaline", color: "bg-amber-50 text-amber-800 border-amber-200" };
  }
  return { label: "Strongly Alkaline", color: "bg-red-50 text-red-800 border-red-200" };
}

export function PlotSoilMetricsChart({
  plot,
  unitSystem,
}: {
  plot: Plot;
  unitSystem: UnitSystem;
}) {
  const phValue = plot.soil_ph !== null ? Number(plot.soil_ph) : null;
  const phStatus = getPhStatus(phValue);
  const multiplier = unitSystem === "imperial" ? 0.892179 : 1;
  const unitLabel = unitSystem === "imperial" ? "lbs/ac" : "kg/ha";

  const hasAnyNutrient =
    plot.nitrogen_kg_ha !== null ||
    plot.phosphorus_kg_ha !== null ||
    plot.potassium_kg_ha !== null;

  const data = [
    {
      name: "Nitrogen (N)",
      value: plot.nitrogen_kg_ha !== null ? Number((Number(plot.nitrogen_kg_ha) * multiplier).toFixed(1)) : 0,
      color: "#047857",
    },
    {
      name: "Phosphorus (P)",
      value:
        plot.phosphorus_kg_ha !== null ? Number((Number(plot.phosphorus_kg_ha) * multiplier).toFixed(1)) : 0,
      color: "#b45309",
    },
    {
      name: "Potassium (K)",
      value: plot.potassium_kg_ha !== null ? Number((Number(plot.potassium_kg_ha) * multiplier).toFixed(1)) : 0,
      color: "#0369a1",
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Soil Nutrient Profile (N-P-K)</h3>
          <p className="text-xs text-slate-500">Values shown in {unitLabel}</p>
        </div>
        <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${phStatus.color}`}>
          <span>pH: {phValue !== null ? phValue.toFixed(1) : "—"}</span>
          <span>({phStatus.label})</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-xl bg-emerald-50/70 p-3">
          <p className="text-xs font-medium text-emerald-900/80">Nitrogen (N)</p>
          <p className="mt-0.5 text-sm font-bold text-emerald-950">
            {formatNutrient(plot.nitrogen_kg_ha, unitSystem)}
          </p>
        </div>
        <div className="rounded-xl bg-amber-50/70 p-3">
          <p className="text-xs font-medium text-amber-900/80">Phosphorus (P)</p>
          <p className="mt-0.5 text-sm font-bold text-amber-950">
            {formatNutrient(plot.phosphorus_kg_ha, unitSystem)}
          </p>
        </div>
        <div className="rounded-xl bg-sky-50/70 p-3">
          <p className="text-xs font-medium text-sky-900/80">Potassium (K)</p>
          <p className="mt-0.5 text-sm font-bold text-sky-950">
            {formatNutrient(plot.potassium_kg_ha, unitSystem)}
          </p>
        </div>
      </div>

      {hasAnyNutrient ? (
        <div className="mt-5 h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#475569" }} />
              <YAxis tick={{ fontSize: 12, fill: "#475569" }} />
              <Tooltip
                formatter={(val: number) => [`${val} ${unitLabel}`, "Level"]}
                contentStyle={{
                  borderRadius: "10px",
                  borderColor: "#cbd5e1",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={68}>
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
          No N-P-K readings recorded yet. Edit this plot to add soil test results for more accurate fertilizer plans.
        </div>
      )}
    </div>
  );
}
