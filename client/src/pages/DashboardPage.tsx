import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Bug,
  Droplets,
  FlaskConical,
  MapPin,
  Plus,
  Sparkles,
  Sprout,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import { CROP_STAGE_LABELS, SOIL_TYPE_LABELS, formatShortDate } from "../lib/format";
import type { DashboardSummary } from "../types";
import { Button, EmptyState, LoadingSpinner, useToast } from "../components/ui";
import { AdvisoryTypeBadge, RiskBadge } from "../components/advisories/RiskBadge";

const QUICK_ACTIONS = [
  {
    type: "crop_selection",
    title: "Crop Selection",
    desc: "Find top 3–5 optimal crops for the season.",
    icon: Sprout,
    color: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70",
  },
  {
    type: "fertilizer_plan",
    title: "Fertilizer Plan",
    desc: "Build a stage-wise NPK nutrient schedule.",
    icon: FlaskConical,
    color: "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100/70",
  },
  {
    type: "pest_diagnosis",
    title: "Pest Diagnostics",
    desc: "Diagnose symptoms with IPM-first actions.",
    icon: Bug,
    color: "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/70",
  },
  {
    type: "irrigation_schedule",
    title: "Irrigation Planner",
    desc: "Create a 7-day weather-aware schedule.",
    icon: Droplets,
    color: "bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100/70",
  },
];

export default function DashboardPage() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest<DashboardSummary>("/dashboard/summary")
      .then((res) => {
        if (active) setSummary(res);
      })
      .catch((err) => {
        if (active) {
          showToast(err instanceof Error ? err.message : "Failed to load dashboard.", "error");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [showToast]);

  if (loading) {
    return <LoadingSpinner label="Loading your farm dashboard..." />;
  }

  const counts = summary?.counts ?? {
    total_plots: 0,
    total_advisories: 0,
    active_advisories: 0,
    open_pest_alerts: 0,
    by_type: { crop_selection: 0, fertilizer_plan: 0, pest_diagnosis: 0, irrigation_schedule: 0 },
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back{profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Overview of your registered farm plots, active advisories, and field alerts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/plots">
            <Button variant="outline">
              <Plus className="h-4 w-4" />
              Manage Plots
            </Button>
          </Link>
          <Link to="/advisory/new">
            <Button>
              <Sparkles className="h-4 w-4" />
              New Advisory
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-600">Active Plots</p>
            <MapPin className="h-5 w-5 text-emerald-700" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{counts.total_plots}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-600">Total Advisories</p>
            <Sparkles className="h-5 w-5 text-emerald-700" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{counts.total_advisories}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-600">Active Plans</p>
            <Sprout className="h-5 w-5 text-sky-700" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{counts.active_advisories}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-600">Open Pest Alerts</p>
            <AlertTriangle
              className={`h-5 w-5 ${counts.open_pest_alerts > 0 ? "text-red-600" : "text-slate-400"}`}
            />
          </div>
          <p className={`mt-2 text-3xl font-bold ${counts.open_pest_alerts > 0 ? "text-red-600" : "text-slate-900"}`}>
            {counts.open_pest_alerts}
          </p>
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-3 text-base font-semibold text-slate-900">Quick-Launch AI Advisory</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_ACTIONS.map(({ type, title, desc, icon: Icon, color }) => (
            <Link
              key={type}
              to={`/advisory/new?type=${type}`}
              className={`group rounded-2xl border p-4 transition ${color}`}
            >
              <Icon className="h-5 w-5" />
              <p className="mt-3 text-sm font-semibold text-slate-900">{title}</p>
              <p className="mt-0.5 text-xs text-slate-600">{desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Advisories */}
        <section className="lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Advisories</h2>
            <Link to="/advisory/new" className="text-sm font-medium text-emerald-700 hover:underline">
              Generate new
            </Link>
          </div>
          {!summary || summary.recent_advisories.length === 0 ? (
            <EmptyState
              icon={<Sparkles className="h-6 w-6" />}
              title="No advisories generated yet"
              description="Register a farm plot and launch your first crop, fertilizer, pest, or irrigation advisory."
              action={
                <Link to="/advisory/new">
                  <Button>Launch First Advisory</Button>
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {summary.recent_advisories.map((item) => (
                <Link
                  key={item.id}
                  to={`/advisories/${item.id}`}
                  className="block p-4 transition hover:bg-slate-50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <AdvisoryTypeBadge type={item.advisory_type} />
                    <RiskBadge level={item.risk_level} />
                  </div>
                  <p className="mt-2 font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{item.summary}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                    <span>{item.plots?.name ?? "Farm Plot"}</span>
                    <span>{formatShortDate(item.created_at)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Active Plots Summary */}
        <section className="lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Your Farm Plots</h2>
            <Link to="/plots" className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:underline">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {!summary || summary.plots.length === 0 ? (
            <EmptyState
              icon={<MapPin className="h-6 w-6" />}
              title="No plots registered"
              description="Add your first field plot with soil type and irrigation details."
              action={
                <Link to="/plots">
                  <Button>Add Farm Plot</Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {summary.plots.map((plot) => (
                <Link
                  key={plot.id}
                  to={`/plots/${plot.id}`}
                  className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-300"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900">{plot.name}</p>
                      <p className="text-xs text-slate-500">{plot.region}</p>
                    </div>
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {plot.area_value} {plot.area_unit}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-800">
                      {SOIL_TYPE_LABELS[plot.soil_type]}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5">
                      {plot.current_crop || "Fallow"} · {CROP_STAGE_LABELS[plot.crop_stage]}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
