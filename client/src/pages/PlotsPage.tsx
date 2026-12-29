import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Droplets, MapPin, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import { CROP_STAGE_LABELS, IRRIGATION_LABELS, SOIL_TYPE_LABELS } from "../lib/format";
import { soilTypes } from "../schemas";
import type { Plot } from "../types";
import { Button, EmptyState, LoadingSpinner, useToast } from "../components/ui";
import { PlotFormModal } from "../components/plots/PlotFormModal";

export default function PlotsPage() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const [plots, setPlots] = useState<Plot[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [soilFilter, setSoilFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlot, setEditingPlot] = useState<Plot | null>(null);

  const loadPlots = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (soilFilter) params.set("soil_type", soilFilter);
      const query = params.toString();
      const res = await apiRequest<{ plots: Plot[] }>(`/plots${query ? `?${query}` : ""}`);
      setPlots(res.plots);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to load farm plots.", "error");
    } finally {
      setLoading(false);
    }
  }, [search, soilFilter, showToast]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadPlots();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [loadPlots]);

  const handleDelete = async (plot: Plot) => {
    const confirmed = window.confirm(
      `Delete "${plot.name}" and all of its advisories and chat history? This cannot be undone.`,
    );
    if (!confirmed) return;

    try {
      await apiRequest(`/plots/${plot.id}`, { method: "DELETE" });
      setPlots((prev) => prev.filter((item) => item.id !== plot.id));
      showToast(`Deleted "${plot.name}".`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete plot.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Farm Plots</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage soil profiles, irrigation setups, and current crop stages across your fields.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingPlot(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add New Plot
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by plot name, region, or crop..."
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>
        <select
          aria-label="Filter by soil type"
          value={soilFilter}
          onChange={(e) => setSoilFilter(e.target.value)}
          className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:w-56"
        >
          <option value="">All Soil Types</option>
          {soilTypes.map((soil) => (
            <option key={soil} value={soil}>
              {SOIL_TYPE_LABELS[soil]}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading farm plots..." />
      ) : plots.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-6 w-6" />}
          title={search || soilFilter ? "No matching plots" : "No farm plots yet"}
          description={
            search || soilFilter
              ? "Try clearing your search or soil type filter."
              : "Register your first plot to unlock tailored crop recommendations, fertilizer plans, and pest diagnostics."
          }
          action={
            <Button
              onClick={() => {
                setEditingPlot(null);
                setModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add First Plot
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {plots.map((plot) => (
            <div
              key={plot.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link
                    to={`/plots/${plot.id}`}
                    className="block truncate text-lg font-semibold text-slate-900 hover:text-emerald-700"
                  >
                    {plot.name}
                  </Link>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{plot.region}</span>
                  </p>
                </div>
                <span className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                  {plot.area_value} {plot.area_unit}
                </span>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
                <div>
                  <dt className="text-slate-500">Soil Type</dt>
                  <dd className="mt-0.5 font-semibold text-slate-800">{SOIL_TYPE_LABELS[plot.soil_type]}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Irrigation</dt>
                  <dd className="mt-0.5 flex items-center gap-1 font-semibold text-slate-800">
                    <Droplets className="h-3 w-3 text-sky-600" />
                    {IRRIGATION_LABELS[plot.irrigation_method]}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Current Crop</dt>
                  <dd className="mt-0.5 font-semibold text-slate-800">{plot.current_crop || "Fallow"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Stage / pH</dt>
                  <dd className="mt-0.5 font-semibold text-slate-800">
                    {CROP_STAGE_LABELS[plot.crop_stage]} · pH {plot.soil_ph ?? "—"}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex items-center justify-between gap-2 pt-2">
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label={`Edit ${plot.name}`}
                    onClick={() => {
                      setEditingPlot(plot);
                      setModalOpen(true);
                    }}
                    className="touch-target flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${plot.name}`}
                    onClick={() => handleDelete(plot)}
                    className="touch-target flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <Link
                  to={`/plots/${plot.id}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 text-sm font-medium text-white hover:bg-emerald-800"
                >
                  Open Workspace <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <PlotFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialPlot={editingPlot}
        defaultRegion={profile?.preferred_region ?? ""}
        onSaved={() => void loadPlots()}
      />
    </div>
  );
}
