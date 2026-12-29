import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  Droplets,
  MapPin,
  Pencil,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import {
  CROP_STAGE_LABELS,
  IRRIGATION_LABELS,
  SOIL_TYPE_LABELS,
  downloadAdvisoriesCsv,
  downloadJsonFile,
  formatShortDate,
} from "../lib/format";
import type { AdvisorySummary, AdvisoryType, Plot } from "../types";
import { Button, EmptyState, LoadingSpinner, useToast } from "../components/ui";
import { PlotFormModal } from "../components/plots/PlotFormModal";
import { PlotSoilMetricsChart } from "../components/plots/PlotSoilMetricsChart";
import { AdvisoryTypeBadge, RiskBadge } from "../components/advisories/RiskBadge";
import { PlotCopilotChat } from "../components/chat/PlotCopilotChat";

type TabKey =
  | "overview"
  | "crop_selection"
  | "fertilizer_plan"
  | "pest_diagnosis"
  | "irrigation_schedule"
  | "history"
  | "copilot";

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "overview", label: "Overview & Soil" },
  { key: "crop_selection", label: "Crop Plans" },
  { key: "fertilizer_plan", label: "Fertilizer" },
  { key: "pest_diagnosis", label: "Pest Diagnostics" },
  { key: "irrigation_schedule", label: "Irrigation" },
  { key: "history", label: "History" },
  { key: "copilot", label: "Plot Copilot" },
];

export default function PlotDetailPage() {
  const { plotId } = useParams<{ plotId: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [plot, setPlot] = useState<Plot | null>(null);
  const [advisories, setAdvisories] = useState<AdvisorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [editOpen, setEditOpen] = useState(false);

  const loadWorkspace = useCallback(async () => {
    if (!plotId) return;
    setLoading(true);
    try {
      const [plotRes, advRes] = await Promise.all([
        apiRequest<{ plot: Plot }>(`/plots/${plotId}`),
        apiRequest<{ advisories: AdvisorySummary[] }>(`/advisories?plot_id=${plotId}`),
      ]);
      setPlot(plotRes.plot);
      setAdvisories(advRes.advisories);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Plot not found.", "error");
      navigate("/plots", { replace: true });
    } finally {
      setLoading(false);
    }
  }, [plotId, navigate, showToast]);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  const handleDeletePlot = async () => {
    if (!plot) return;
    if (!window.confirm(`Delete "${plot.name}" and all its advisories and chat history?`)) return;
    try {
      await apiRequest(`/plots/${plot.id}`, { method: "DELETE" });
      showToast(`Deleted "${plot.name}".`, "success");
      navigate("/plots");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete plot.", "error");
    }
  };

  if (loading || !plot) {
    return <LoadingSpinner label="Loading plot workspace..." />;
  }

  const unitSystem = profile?.unit_system ?? "metric";

  const renderAdvisoryList = (filterType?: AdvisoryType) => {
    const items = filterType
      ? advisories.filter((a) => a.advisory_type === filterType)
      : advisories;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-600">
            {items.length} report{items.length === 1 ? "" : "s"} recorded
          </p>
          <div className="flex flex-wrap gap-2">
            {activeTab === "history" && items.length > 0 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => downloadAdvisoriesCsv(`${plot.name.replace(/\s+/g, "_")}_advisories.csv`, items)}
                >
                  <Download className="h-4 w-4" />
                  Export CSV
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => downloadJsonFile(`${plot.name.replace(/\s+/g, "_")}_advisories.json`, { plot, advisories: items })}
                >
                  <Download className="h-4 w-4" />
                  Export JSON
                </Button>
              </>
            )}
            <Link to={`/advisory/new?plotId=${plot.id}${filterType ? `&type=${filterType}` : ""}`}>
              <Button size="sm">
                <Sparkles className="h-4 w-4" />
                Generate Advisory
              </Button>
            </Link>
          </div>
        </div>

        {items.length === 0 ? (
          <EmptyState
            icon={<Sparkles className="h-6 w-6" />}
            title="No advisories here yet"
            description="Generate a structured AI advisory tailored to this plot's soil and crop profile."
            action={
              <Link to={`/advisory/new?plotId=${plot.id}${filterType ? `&type=${filterType}` : ""}`}>
                <Button>Generate Now</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <Link
                key={item.id}
                to={`/advisories/${item.id}`}
                className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-300"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <AdvisoryTypeBadge type={item.advisory_type} />
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700">
                      {item.status}
                    </span>
                    <RiskBadge level={item.risk_level} />
                  </div>
                </div>
                <h3 className="mt-2 font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{item.summary}</p>
                <p className="mt-2 text-xs text-slate-500">Created {formatShortDate(item.created_at)}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Link
        to="/plots"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Farm Plots
      </Link>

      {/* Plot Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{plot.name}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4 text-emerald-700" /> {plot.region}
            </span>
            <span>
              {plot.area_value} {plot.area_unit}
            </span>
            <span>{SOIL_TYPE_LABELS[plot.soil_type]}</span>
            <span className="inline-flex items-center gap-1">
              <Droplets className="h-4 w-4 text-sky-600" /> {IRRIGATION_LABELS[plot.irrigation_method]}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
            <Pencil className="h-4 w-4" /> Edit
          </Button>
          <Button variant="outline" size="sm" onClick={handleDeletePlot} className="text-red-600 hover:bg-red-50">
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
          <Link to={`/advisory/new?plotId=${plot.id}`}>
            <Button size="sm">
              <Sparkles className="h-4 w-4" /> New Advisory
            </Button>
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-full gap-1 rounded-xl border border-slate-200 bg-white p-1">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`min-h-[40px] whitespace-nowrap rounded-lg px-3.5 text-sm font-medium transition ${
                activeTab === tab.key
                  ? "bg-emerald-700 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <PlotSoilMetricsChart plot={plot} unitSystem={unitSystem} />
          </div>
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-slate-900">Current Field Status</h3>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Active Crop</dt>
                  <dd className="font-semibold text-slate-900">{plot.current_crop || "None / Fallow"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Growth Stage</dt>
                  <dd className="font-semibold text-slate-900">{CROP_STAGE_LABELS[plot.crop_stage]}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Total Advisories</dt>
                  <dd className="font-semibold text-slate-900">{advisories.length}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Last Updated</dt>
                  <dd className="font-semibold text-slate-900">{formatShortDate(plot.updated_at)}</dd>
                </div>
              </dl>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
              <h3 className="text-sm font-semibold text-emerald-950">Have a quick question?</h3>
              <p className="mt-1 text-xs text-emerald-900/80">
                Open Plot Copilot to chat directly with AgriSage AI using this plot&apos;s soil readings and recent advisories.
              </p>
              <Button className="mt-3" size="sm" onClick={() => setActiveTab("copilot")}>
                Open Plot Copilot
              </Button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "crop_selection" && renderAdvisoryList("crop_selection")}
      {activeTab === "fertilizer_plan" && renderAdvisoryList("fertilizer_plan")}
      {activeTab === "pest_diagnosis" && renderAdvisoryList("pest_diagnosis")}
      {activeTab === "irrigation_schedule" && renderAdvisoryList("irrigation_schedule")}
      {activeTab === "history" && renderAdvisoryList()}
      {activeTab === "copilot" && <PlotCopilotChat plotId={plot.id} plotName={plot.name} />}

      <PlotFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        initialPlot={plot}
        onSaved={(updated) => setPlot(updated)}
      />
    </div>
  );
}
