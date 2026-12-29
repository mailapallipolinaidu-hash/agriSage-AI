import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Bug, Droplets, FlaskConical, MapPin, Sparkles, Sprout } from "lucide-react";
import { apiRequest } from "../lib/api";
import { CROP_STAGE_LABELS } from "../lib/format";
import {
  affectedParts,
  budgetTiers,
  cropSelectionFormSchema,
  cropStages,
  fertilizerPlanFormSchema,
  irrigationScheduleFormSchema,
  marketPriorities,
  pestDiagnosisFormSchema,
  riskLevels,
  seasons,
  soilMoistureFeels,
  waterAvailabilityLevels,
} from "../schemas";
import type { AdvisoryDetail, AdvisoryType, Plot } from "../types";
import { Button, EmptyState, Input, LoadingSpinner, Select, Textarea, useToast } from "../components/ui";

const ADVISORY_OPTIONS: Array<{
  type: AdvisoryType;
  title: string;
  desc: string;
  icon: typeof Sprout;
}> = [
  {
    type: "crop_selection",
    title: "Crop Selection Advisory",
    desc: "Top 3–5 optimal crops ranked by suitability, yield, and water needs.",
    icon: Sprout,
  },
  {
    type: "fertilizer_plan",
    title: "Soil & Fertilizer (NPK) Plan",
    desc: "Stage-wise organic and chemical nutrition schedule based on soil tests.",
    icon: FlaskConical,
  },
  {
    type: "pest_diagnosis",
    title: "Pest & Disease Diagnostics",
    desc: "Symptom differential diagnosis with IPM controls and safety PHI.",
    icon: Bug,
  },
  {
    type: "irrigation_schedule",
    title: "Irrigation & Weather Planner",
    desc: "7-day watering schedule adapted to crop stage and local forecast.",
    icon: Droplets,
  },
];

export default function NewAdvisoryPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const initialType = searchParams.get("type") as AdvisoryType | null;
  const initialPlotId = searchParams.get("plotId") || "";

  const [plots, setPlots] = useState<Plot[]>([]);
  const [loadingPlots, setLoadingPlots] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [plotId, setPlotId] = useState(initialPlotId);
  const [advisoryType, setAdvisoryType] = useState<AdvisoryType>(
    initialType && ADVISORY_OPTIONS.some((o) => o.type === initialType)
      ? initialType
      : "crop_selection",
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Dynamic form state
  const [season, setSeason] = useState<(typeof seasons)[number]>("kharif");
  const [waterAvailability, setWaterAvailability] =
    useState<(typeof waterAvailabilityLevels)[number]>("moderate");
  const [budgetTier, setBudgetTier] = useState<(typeof budgetTiers)[number]>("medium");
  const [marketPriority, setMarketPriority] = useState<(typeof marketPriorities)[number]>("profit");
  const [notes, setNotes] = useState("");

  const [targetCrop, setTargetCrop] = useState("");
  const [cropStage, setCropStage] = useState<(typeof cropStages)[number]>("vegetative");
  const [targetYieldNote, setTargetYieldNote] = useState("");
  const [organicPreference, setOrganicPreference] = useState(false);
  const [lastFertilizerApplied, setLastFertilizerApplied] = useState("");

  const [affectedPart, setAffectedPart] = useState<(typeof affectedParts)[number]>("leaves");
  const [symptomDescription, setSymptomDescription] = useState("");
  const [severity, setSeverity] = useState<(typeof riskLevels)[number]>("moderate");
  const [recentWeather, setRecentWeather] = useState("");

  const [currentTempC, setCurrentTempC] = useState("29");
  const [humidityPct, setHumidityPct] = useState("65");
  const [expectedRainfall, setExpectedRainfall] = useState("10");
  const [soilMoistureFeel, setSoilMoistureFeel] =
    useState<(typeof soilMoistureFeels)[number]>("slightly_dry");

  useEffect(() => {
    let active = true;
    apiRequest<{ plots: Plot[] }>("/plots")
      .then((res) => {
        if (!active) return;
        setPlots(res.plots);
        if (!plotId && res.plots[0]) {
          setPlotId(res.plots[0].id);
          if (res.plots[0].current_crop) setTargetCrop(res.plots[0].current_crop);
          setCropStage(res.plots[0].crop_stage);
        } else if (plotId) {
          const match = res.plots.find((p) => p.id === plotId);
          if (match) {
            if (match.current_crop) setTargetCrop(match.current_crop);
            setCropStage(match.crop_stage);
          }
        }
      })
      .catch((err) => {
        if (active) {
          showToast(err instanceof Error ? err.message : "Failed to load farm plots.", "error");
        }
      })
      .finally(() => {
        if (active) setLoadingPlots(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePlotChange = (nextId: string) => {
    setPlotId(nextId);
    const match = plots.find((p) => p.id === nextId);
    if (match) {
      if (match.current_crop) setTargetCrop(match.current_crop);
      setCropStage(match.crop_stage);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    let rawPayload: Record<string, unknown>;
    let parsedResult;

    if (advisoryType === "crop_selection") {
      rawPayload = {
        advisory_type: advisoryType,
        plot_id: plotId,
        season,
        water_availability: waterAvailability,
        budget_tier: budgetTier,
        market_priority: marketPriority,
        notes,
      };
      parsedResult = cropSelectionFormSchema.safeParse(rawPayload);
    } else if (advisoryType === "fertilizer_plan") {
      rawPayload = {
        advisory_type: advisoryType,
        plot_id: plotId,
        target_crop: targetCrop,
        crop_stage: cropStage,
        target_yield_note: targetYieldNote,
        organic_preference: organicPreference,
        last_fertilizer_applied: lastFertilizerApplied,
      };
      parsedResult = fertilizerPlanFormSchema.safeParse(rawPayload);
    } else if (advisoryType === "pest_diagnosis") {
      rawPayload = {
        advisory_type: advisoryType,
        plot_id: plotId,
        target_crop: targetCrop,
        affected_part: affectedPart,
        symptom_description: symptomDescription,
        severity,
        recent_weather: recentWeather,
      };
      parsedResult = pestDiagnosisFormSchema.safeParse(rawPayload);
    } else {
      rawPayload = {
        advisory_type: advisoryType,
        plot_id: plotId,
        target_crop: targetCrop,
        crop_stage: cropStage,
        current_temp_c: currentTempC,
        humidity_pct: humidityPct,
        expected_rainfall_mm_7d: expectedRainfall,
        soil_moisture_feel: soilMoistureFeel,
      };
      parsedResult = irrigationScheduleFormSchema.safeParse(rawPayload);
    }

    if (!parsedResult.success) {
      const flat = parsedResult.error.flatten().fieldErrors;
      const nextErrors: Record<string, string> = {};
      for (const [k, v] of Object.entries(flat)) {
        if (v && v[0]) nextErrors[k] = v[0];
      }
      setFieldErrors(nextErrors);
      showToast("Please check the highlighted form fields.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ advisory: AdvisoryDetail }>("/advisories/generate", {
        method: "POST",
        body: parsedResult.data,
      });
      showToast("Advisory report generated and saved.", "success");
      navigate(`/advisories/${res.advisory.id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to generate advisory.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingPlots) {
    return <LoadingSpinner label="Preparing advisory wizard..." />;
  }

  if (plots.length === 0) {
    return (
      <EmptyState
        icon={<MapPin className="h-6 w-6" />}
        title="Register a farm plot first"
        description="AgriSage AI grounds every recommendation in your plot's soil, area, and irrigation metadata."
        action={
          <Link to="/plots">
            <Button>Go to Farm Plots</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Generate AI Advisory</h1>
        <p className="mt-1 text-sm text-slate-600">
          Select a plot, choose your advisory type, and enter current field conditions for a structured report.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Step 1: Select Plot */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">1. Select Farm Plot</h2>
          <div className="mt-3">
            <Select
              label="Target Plot"
              value={plotId}
              error={fieldErrors.plot_id}
              onChange={(e) => handlePlotChange(e.target.value)}
            >
              {plots.map((plot) => (
                <option key={plot.id} value={plot.id}>
                  {plot.name} — {plot.region} ({plot.area_value} {plot.area_unit})
                </option>
              ))}
            </Select>
          </div>
        </section>

        {/* Step 2: Advisory Type */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">2. Choose Advisory Type</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {ADVISORY_OPTIONS.map(({ type, title, desc, icon: Icon }) => {
              const selected = advisoryType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setAdvisoryType(type);
                    setFieldErrors({});
                  }}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                    selected
                      ? "border-emerald-700 bg-emerald-50/70 ring-1 ring-emerald-700"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                      selected ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{title}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 3: Dynamic Inputs */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">3. Enter Current Field Conditions</h2>

          {advisoryType === "crop_selection" && (
            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Select label="Season" value={season} onChange={(e) => setSeason(e.target.value as (typeof seasons)[number])}>
                  <option value="kharif">Kharif (Monsoon)</option>
                  <option value="rabi">Rabi (Winter)</option>
                  <option value="zaid">Zaid (Summer)</option>
                  <option value="perennial">Perennial / Year-Round</option>
                </Select>
                <Select
                  label="Water Availability"
                  value={waterAvailability}
                  onChange={(e) => setWaterAvailability(e.target.value as (typeof waterAvailabilityLevels)[number])}
                >
                  <option value="scarce">Scarce</option>
                  <option value="moderate">Moderate</option>
                  <option value="abundant">Abundant</option>
                </Select>
                <Select
                  label="Budget Tier"
                  value={budgetTier}
                  onChange={(e) => setBudgetTier(e.target.value as (typeof budgetTiers)[number])}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </Select>
                <Select
                  label="Market Priority"
                  value={marketPriority}
                  onChange={(e) => setMarketPriority(e.target.value as (typeof marketPriorities)[number])}
                >
                  <option value="profit">Profitability</option>
                  <option value="yield">Maximum Yield</option>
                  <option value="drought_resilience">Drought Resilience</option>
                  <option value="soil_health">Soil Health / Rotation</option>
                </Select>
              </div>
              <Textarea
                label="Additional Notes (Optional)"
                placeholder="e.g., Previous crop was rice; prefer short-duration legumes."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          )}

          {advisoryType === "fertilizer_plan" && (
            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Target Crop *"
                  placeholder="e.g., Maize, Tomato, Wheat"
                  value={targetCrop}
                  error={fieldErrors.target_crop}
                  onChange={(e) => setTargetCrop(e.target.value)}
                />
                <Select
                  label="Crop Stage"
                  value={cropStage}
                  onChange={(e) => setCropStage(e.target.value as (typeof cropStages)[number])}
                >
                  {cropStages.map((stage) => (
                    <option key={stage} value={stage}>
                      {CROP_STAGE_LABELS[stage]}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Target Yield Note (Optional)"
                  placeholder="e.g., 4.5 tonnes/ha"
                  value={targetYieldNote}
                  onChange={(e) => setTargetYieldNote(e.target.value)}
                />
                <Input
                  label="Last Fertilizer Applied (Optional)"
                  placeholder="e.g., DAP 50 kg/acre at sowing"
                  value={lastFertilizerApplied}
                  onChange={(e) => setLastFertilizerApplied(e.target.value)}
                />
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={organicPreference}
                  onChange={(e) => setOrganicPreference(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                />
                Prioritize organic &amp; bio-fertilizer inputs
              </label>
            </div>
          )}

          {advisoryType === "pest_diagnosis" && (
            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  label="Target Crop *"
                  placeholder="e.g., Cotton, Chilli"
                  value={targetCrop}
                  error={fieldErrors.target_crop}
                  onChange={(e) => setTargetCrop(e.target.value)}
                />
                <Select
                  label="Affected Plant Part"
                  value={affectedPart}
                  onChange={(e) => setAffectedPart(e.target.value as (typeof affectedParts)[number])}
                >
                  <option value="leaves">Leaves</option>
                  <option value="stem">Stem</option>
                  <option value="roots">Roots</option>
                  <option value="fruit_flower">Fruit / Flower</option>
                  <option value="whole_plant">Whole Plant</option>
                </Select>
                <Select
                  label="Observed Severity"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as (typeof riskLevels)[number])}
                >
                  <option value="low">Low</option>
                  <option value="moderate">Moderate</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </Select>
              </div>
              <Textarea
                label="Symptom Description *"
                placeholder="Describe discoloration, spots, wilting, curling, webbing, insects seen, and spread pattern (min 15 characters)..."
                value={symptomDescription}
                error={fieldErrors.symptom_description}
                onChange={(e) => setSymptomDescription(e.target.value)}
              />
              <Input
                label="Recent Weather (Optional)"
                placeholder="e.g., Humid and cloudy with light drizzle for 3 days"
                value={recentWeather}
                onChange={(e) => setRecentWeather(e.target.value)}
              />
            </div>
          )}

          {advisoryType === "irrigation_schedule" && (
            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Target Crop *"
                  placeholder="e.g., Sugarcane, Onion"
                  value={targetCrop}
                  error={fieldErrors.target_crop}
                  onChange={(e) => setTargetCrop(e.target.value)}
                />
                <Select
                  label="Crop Stage"
                  value={cropStage}
                  onChange={(e) => setCropStage(e.target.value as (typeof cropStages)[number])}
                >
                  {cropStages.map((stage) => (
                    <option key={stage} value={stage}>
                      {CROP_STAGE_LABELS[stage]}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Input
                  label="Temp (°C) *"
                  type="number"
                  step="0.5"
                  value={currentTempC}
                  error={fieldErrors.current_temp_c}
                  onChange={(e) => setCurrentTempC(e.target.value)}
                />
                <Input
                  label="Humidity (%) *"
                  type="number"
                  min="0"
                  max="100"
                  value={humidityPct}
                  error={fieldErrors.humidity_pct}
                  onChange={(e) => setHumidityPct(e.target.value)}
                />
                <Input
                  label="Rain Next 7d (mm) *"
                  type="number"
                  min="0"
                  step="1"
                  value={expectedRainfall}
                  error={fieldErrors.expected_rainfall_mm_7d}
                  onChange={(e) => setExpectedRainfall(e.target.value)}
                />
                <Select
                  label="Soil Moisture Feel"
                  value={soilMoistureFeel}
                  onChange={(e) => setSoilMoistureFeel(e.target.value as (typeof soilMoistureFeels)[number])}
                >
                  <option value="dry_cracked">Dry / Cracked</option>
                  <option value="slightly_dry">Slightly Dry</option>
                  <option value="moist">Moist</option>
                  <option value="waterlogged">Waterlogged</option>
                </Select>
              </div>
            </div>
          )}
        </section>

        <div className="flex justify-end">
          <Button type="submit" size="lg" loading={submitting}>
            <Sparkles className="h-5 w-5" />
            {submitting ? "Generating Advisory with Gemini..." : "Generate Structured Advisory"}
          </Button>
        </div>
      </form>
    </div>
  );
}
