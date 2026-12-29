import { useState } from "react";
import {
  AlertTriangle,
  CheckSquare,
  CloudRain,
  Droplets,
  Leaf,
  ShieldAlert,
  Square,
} from "lucide-react";
import type {
  AdvisoryDetail,
  CropSelectionOutput,
  FertilizerPlanOutput,
  IrrigationScheduleOutput,
  PestDiagnosisOutput,
} from "../../types";

function ActionChecklist({ title, items }: { title: string; items: string[] }) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  if (!items.length) return null;

  return (
    <section className="print-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <ul className="mt-3 space-y-2.5">
        {items.map((step, idx) => {
          const isDone = Boolean(checked[idx]);
          return (
            <li key={idx}>
              <button
                type="button"
                onClick={() => setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                className="flex w-full items-start gap-3 rounded-xl px-2 py-1.5 text-left text-sm transition hover:bg-slate-50"
              >
                {isDone ? (
                  <CheckSquare className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-700" />
                ) : (
                  <Square className="mt-0.5 h-4.5 w-4.5 shrink-0 text-slate-400" />
                )}
                <span className={isDone ? "text-slate-400 line-through" : "text-slate-800"}>
                  {step}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function WarningsBox({ warnings }: { warnings: string[] }) {
  if (!warnings.length) return null;
  return (
    <section className="print-card rounded-2xl border border-amber-200 bg-amber-50 p-5">
      <div className="flex items-center gap-2 text-amber-900">
        <AlertTriangle className="h-5 w-5 shrink-0" />
        <h3 className="text-sm font-semibold uppercase tracking-wide">Warnings & Precautions</h3>
      </div>
      <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-amber-950">
        {warnings.map((w, idx) => (
          <li key={idx}>{w}</li>
        ))}
      </ul>
    </section>
  );
}

export function AdvisoryReportView({ advisory }: { advisory: AdvisoryDetail }) {
  if (advisory.advisory_type === "crop_selection") {
    const out = advisory.ai_output as CropSelectionOutput;
    return (
      <div className="space-y-5">
        <WarningsBox warnings={out.warnings} />

        <section className="print-card overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="text-base font-semibold text-slate-900">Ranked Crop Recommendations</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-5 py-3">Crop & Variety</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Sowing Window</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Est. Yield</th>
                  <th className="px-4 py-3">Water / Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {out.recommendations.map((rec, idx) => (
                  <tr key={idx} className="align-top">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {idx + 1}. {rec.crop_name}
                      </p>
                      <p className="text-xs text-slate-500">Variety hint: {rec.variety_hint}</p>
                      <p className="mt-1.5 text-xs text-slate-700">{rec.rationale}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-lg bg-emerald-50 px-2.5 py-1 text-sm font-bold text-emerald-800">
                        {Math.round(rec.suitability_score)}/100
                      </span>
                    </td>
                    <td className="px-4 py-4 text-slate-700">{rec.sowing_window}</td>
                    <td className="px-4 py-4 text-slate-700">{rec.duration_days}</td>
                    <td className="px-4 py-4 text-slate-700">{rec.estimated_yield_range}</td>
                    <td className="px-4 py-4 text-xs capitalize text-slate-700">
                      <div>Water: {rec.water_requirement}</div>
                      <div>Profit: {rec.profitability_outlook}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <ActionChecklist title="Actionable Sowing & Prep Checklist" items={out.action_steps} />

        {out.assumptions.length > 0 && (
          <section className="print-card rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <h3 className="text-sm font-semibold text-slate-800">Key Assumptions</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
              {out.assumptions.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    );
  }

  if (advisory.advisory_type === "fertilizer_plan") {
    const out = advisory.ai_output as FertilizerPlanOutput;
    return (
      <div className="space-y-5">
        <WarningsBox warnings={out.warnings} />

        <section className="print-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900">Soil Nutrient Assessment</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs font-medium text-slate-500">pH Status</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">{out.soil_assessment.ph_status}</p>
            </div>
            <div className="rounded-xl bg-emerald-50/70 p-3">
              <p className="text-xs font-medium text-emerald-800">Nitrogen (N)</p>
              <p className="mt-0.5 text-sm font-semibold text-emerald-950">{out.soil_assessment.n_status}</p>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-3">
              <p className="text-xs font-medium text-amber-800">Phosphorus (P)</p>
              <p className="mt-0.5 text-sm font-semibold text-amber-950">{out.soil_assessment.p_status}</p>
            </div>
            <div className="rounded-xl bg-sky-50/70 p-3">
              <p className="text-xs font-medium text-sky-800">Potassium (K)</p>
              <p className="mt-0.5 text-sm font-semibold text-sky-950">{out.soil_assessment.k_status}</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-700">{out.soil_assessment.notes}</p>
        </section>

        <section className="print-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900">Stage-Wise Fertilization Timeline</h3>
          <div className="mt-4 space-y-4">
            {out.stage_schedule.map((item, idx) => (
              <div key={idx} className="relative rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-emerald-900">{item.stage}</span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 border border-slate-200">
                    {item.timing}
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-slate-900">{item.recommended_inputs}</p>
                <p className="mt-1 text-xs text-slate-600">
                  <span className="font-semibold">Method:</span> {item.application_method}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  <span className="font-semibold">Purpose:</span> {item.purpose}
                </p>
              </div>
            ))}
          </div>
        </section>

        {out.organic_alternatives.length > 0 && (
          <section className="print-card rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
            <div className="flex items-center gap-2 text-emerald-900">
              <Leaf className="h-4.5 w-4.5" />
              <h3 className="text-base font-semibold">Organic & Bio-Fertilizer Alternatives</h3>
            </div>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-emerald-950">
              {out.organic_alternatives.map((alt, idx) => (
                <li key={idx}>{alt}</li>
              ))}
            </ul>
          </section>
        )}

        <ActionChecklist title="Execution Checklist" items={out.action_steps} />
      </div>
    );
  }

  if (advisory.advisory_type === "pest_diagnosis") {
    const out = advisory.ai_output as PestDiagnosisOutput;
    return (
      <div className="space-y-5">
        <WarningsBox warnings={out.warnings} />

        <section className="print-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900">Differential Diagnosis</h3>
          <div className="mt-4 space-y-3">
            {out.likely_causes.map((cause, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-slate-900">{cause.name}</span>
                    <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-700">
                      {cause.category}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-emerald-800">
                    {Math.round(cause.confidence_pct)}% confidence
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-600"
                    style={{ width: `${Math.min(100, Math.max(0, cause.confidence_pct))}%` }}
                  />
                </div>
                <p className="mt-2 text-sm text-slate-700">{cause.reasoning}</p>
              </div>
            ))}
          </div>
        </section>

        <ActionChecklist title="Immediate Field Actions" items={out.immediate_actions} />

        {out.organic_controls.length > 0 && (
          <section className="print-card rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
            <div className="flex items-center gap-2 text-emerald-900">
              <Leaf className="h-4.5 w-4.5" />
              <h3 className="text-base font-semibold">Organic & Biological Controls (Recommended First)</h3>
            </div>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-emerald-950">
              {out.organic_controls.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {out.chemical_controls.length > 0 && (
          <section className="print-card rounded-2xl border border-rose-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-rose-900">
              <ShieldAlert className="h-5 w-5" />
              <h3 className="text-base font-semibold">Chemical Controls (Last Resort — Follow Safety PHI)</h3>
            </div>
            <div className="mt-3 space-y-3">
              {out.chemical_controls.map((chem, idx) => (
                <div key={idx} className="rounded-xl border border-rose-100 bg-rose-50/50 p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-rose-950">{chem.active_ingredient}</span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-rose-800 border border-rose-200">
                      PHI: {chem.pre_harvest_interval_days}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-800">
                    <span className="font-medium">Target:</span> {chem.target}
                  </p>
                  <p className="mt-1 text-slate-700">{chem.application_note}</p>
                  <p className="mt-1.5 text-xs font-medium text-rose-900">
                    Safety: {chem.safety_precaution}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        <ActionChecklist title="Prevention Plan" items={out.prevention_plan} />
      </div>
    );
  }

  // irrigation_schedule
  const out = advisory.ai_output as IrrigationScheduleOutput;
  return (
    <div className="space-y-5">
      <WarningsBox warnings={out.warnings} />

      <section className="print-card rounded-2xl border border-sky-200 bg-sky-50/70 p-5">
        <div className="flex items-center gap-2 text-sky-900">
          <Droplets className="h-5 w-5" />
          <h3 className="text-base font-semibold">Water Stress Outlook</h3>
        </div>
        <p className="mt-1.5 text-sm text-sky-950">{out.water_stress_outlook}</p>
      </section>

      <section className="print-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-base font-semibold text-slate-900">7-Day Irrigation Calendar</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {out.seven_day_plan.map((day, idx) => (
            <div
              key={idx}
              className={`rounded-xl border p-4 ${
                day.irrigate
                  ? "border-sky-200 bg-sky-50/60"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">{day.day_label}</span>
                {day.irrigate ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                    <Droplets className="h-3 w-3" /> Irrigate
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                    <CloudRain className="h-3 w-3" /> Hold
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs font-semibold text-slate-800">{day.timing}</p>
              <p className="mt-0.5 text-xs text-slate-600">{day.estimated_duration_or_depth}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">{day.rationale}</p>
            </div>
          ))}
        </div>
      </section>

      {out.conservation_tips.length > 0 && (
        <section className="print-card rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
          <h3 className="text-base font-semibold text-emerald-900">Water Conservation Tips</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-emerald-950">
            {out.conservation_tips.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </section>
      )}

      <ActionChecklist title="Action Steps" items={out.action_steps} />
    </div>
  );
}
