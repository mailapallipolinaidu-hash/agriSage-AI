import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Download, Printer, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import { SOIL_TYPE_LABELS, downloadJsonFile, formatShortDate } from "../lib/format";
import type { AdvisoryDetail, AdvisoryStatus, Plot } from "../types";
import { Button, LoadingSpinner, useToast } from "../components/ui";
import {
  AdvisoryStatusSelect,
  AdvisoryTypeBadge,
  RiskBadge,
} from "../components/advisories/RiskBadge";
import { AdvisoryReportView } from "../components/advisories/AdvisoryReportView";
import { PlotSoilMetricsChart } from "../components/plots/PlotSoilMetricsChart";

export default function AdvisoryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [advisory, setAdvisory] = useState<AdvisoryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    apiRequest<{ advisory: AdvisoryDetail }>(`/advisories/${id}`)
      .then((res) => {
        if (active) setAdvisory(res.advisory);
      })
      .catch((err) => {
        if (active) {
          showToast(err instanceof Error ? err.message : "Advisory not found.", "error");
          navigate("/dashboard", { replace: true });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, navigate, showToast]);

  const handleStatusChange = async (nextStatus: AdvisoryStatus) => {
    if (!advisory) return;
    setUpdatingStatus(true);
    try {
      await apiRequest(`/advisories/${advisory.id}`, {
        method: "PATCH",
        body: { status: nextStatus },
      });
      setAdvisory({ ...advisory, status: nextStatus });
      showToast(`Advisory marked as ${nextStatus}.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update status.", "error");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!advisory) return;
    if (!window.confirm("Delete this advisory report permanently?")) return;
    try {
      await apiRequest(`/advisories/${advisory.id}`, { method: "DELETE" });
      showToast("Advisory deleted.", "success");
      navigate(`/plots/${advisory.plot_id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete advisory.", "error");
    }
  };

  if (loading || !advisory) {
    return <LoadingSpinner label="Loading advisory report..." />;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/plots/${advisory.plot_id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {advisory.plots?.name ?? "Plot"}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <AdvisoryStatusSelect
            value={advisory.status}
            onChange={handleStatusChange}
            disabled={updatingStatus}
          />
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => downloadJsonFile(`advisory_${advisory.id.slice(0, 8)}.json`, advisory)}
          >
            <Download className="h-4 w-4" /> JSON
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDelete}
            className="text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Report Header */}
      <header className="print-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <AdvisoryTypeBadge type={advisory.advisory_type} />
          <RiskBadge level={advisory.risk_level} />
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700">
            {advisory.status}
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">{advisory.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">{advisory.summary}</p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
          {advisory.plots && (
            <span>
              <strong className="text-slate-700">Plot:</strong> {advisory.plots.name} ({advisory.plots.region},{" "}
              {SOIL_TYPE_LABELS[advisory.plots.soil_type]})
            </span>
          )}
          <span>
            <strong className="text-slate-700">Generated:</strong> {formatShortDate(advisory.created_at)}
          </span>
          {advisory.model_used && (
            <span>
              <strong className="text-slate-700">Model:</strong> {advisory.model_used}
            </span>
          )}
        </div>
      </header>

      <AdvisoryReportView advisory={advisory} />

      {advisory.advisory_type === "fertilizer_plan" && advisory.plots && (
        <PlotSoilMetricsChart
          plot={{
            id: advisory.plot_id,
            user_id: advisory.user_id ?? "",
            name: advisory.plots.name,
            region: advisory.plots.region,
            area_value: advisory.plots.area_value,
            area_unit: advisory.plots.area_unit,
            soil_type: advisory.plots.soil_type,
            soil_ph: advisory.plots.soil_ph,
            nitrogen_kg_ha: advisory.plots.nitrogen_kg_ha,
            phosphorus_kg_ha: advisory.plots.phosphorus_kg_ha,
            potassium_kg_ha: advisory.plots.potassium_kg_ha,
            irrigation_method: advisory.plots.irrigation_method,
            current_crop: advisory.plots.current_crop,
            crop_stage: advisory.plots.crop_stage,
            created_at: advisory.created_at,
            updated_at: advisory.updated_at ?? advisory.created_at,
          } satisfies Plot}
          unitSystem={profile?.unit_system ?? "metric"}
        />
      )}
    </div>
  );
}
