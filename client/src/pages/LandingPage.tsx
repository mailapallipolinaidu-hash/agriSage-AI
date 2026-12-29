import { Link } from "react-router-dom";
import {
  Sprout,
  FlaskConical,
  Bug,
  Droplets,
  MessageSquareText,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { BrandLogo } from "../components/layout/AppShell";
import { useAuth } from "../context/AuthContext";

const FEATURES = [
  {
    icon: Sprout,
    title: "Crop Selection Advisory",
    desc: "Get the top 3–5 optimal crops ranked by suitability score, water needs, sowing window, and yield outlook.",
  },
  {
    icon: FlaskConical,
    title: "Soil & NPK Fertilizer Plans",
    desc: "Stage-wise nutrient schedules built around your soil pH and N-P-K readings, with organic alternatives.",
  },
  {
    icon: Bug,
    title: "Pest & Disease Diagnostics",
    desc: "Differential diagnoses with confidence levels, IPM organic controls first, and safe pre-harvest intervals.",
  },
  {
    icon: Droplets,
    title: "7-Day Irrigation Planner",
    desc: "Weather-aware daily watering schedules calibrated to your crop stage, soil moisture, and forecast rainfall.",
  },
  {
    icon: MessageSquareText,
    title: "Contextual Plot Copilot",
    desc: "Ask follow-up questions in a persistent per-plot chat grounded in your exact soil and advisory history.",
  },
  {
    icon: ShieldCheck,
    title: "Private & Field-Ready",
    desc: "Row-level tenant isolation, mobile-first touch targets, printable reports, and JSON/CSV export.",
  },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Open Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex min-h-[42px] items-center rounded-lg px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Get Started <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-200">
              AI-Powered Agritech Decision Support
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Precision crop advice built for your exact soil and season.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-emerald-100/90">
              AgriSage AI turns plot-level NPK readings, irrigation setup, and field symptoms into
              structured, explainable action plans powered by Google Gemini.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={user ? "/dashboard" : "/register"}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-emerald-500 px-6 text-base font-semibold text-emerald-950 shadow-lg hover:bg-emerald-400"
              >
                {user ? "Go to Dashboard" : "Create Free Account"}
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/login"
                className="inline-flex min-h-[48px] items-center rounded-xl border border-white/25 bg-white/10 px-6 text-base font-semibold text-white hover:bg-white/20"
              >
                Sign In to Your Farm
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-emerald-200/90">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> IPM-first guidance
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Structured JSON reports
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Full plot history
              </span>
            </div>
          </div>

          {/* Illustrative preview card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    Sample Advisory Format
                  </p>
                  <p className="mt-0.5 text-base font-bold text-white">
                    Kharif Crop Suitability Report
                  </p>
                </div>
                <span className="rounded-full bg-emerald-400/20 px-2.5 py-1 text-xs font-semibold text-emerald-200">
                  Low Risk
                </span>
              </div>
              <div className="mt-4 space-y-3 text-sm">
                <div className="rounded-xl bg-slate-950/40 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">1. Soybean (JS-335)</span>
                    <span className="font-bold text-emerald-300">94 / 100</span>
                  </div>
                  <p className="mt-1 text-xs text-emerald-100/80">
                    Optimal for black cotton soil, moderate rainfall, nitrogen-fixing rotation benefit.
                  </p>
                </div>
                <div className="rounded-xl bg-slate-950/40 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">2. Pigeon Pea (Tur)</span>
                    <span className="font-bold text-emerald-300">88 / 100</span>
                  </div>
                  <p className="mt-1 text-xs text-emerald-100/80">
                    Strong drought resilience; ideal intercrop pairing with balanced P₂O₅ basal dose.
                  </p>
                </div>
                <div className="rounded-xl bg-slate-950/40 p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    Safety & Soil Note
                  </p>
                  <p className="mt-1 text-xs text-slate-200">
                    Every report flags missing pH/NPK values and recommends soil testing before heavy chemical inputs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Everything an agronomist checks — in one field-friendly platform
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Manage multiple plots, run hyper-local AI advisories, and keep a searchable record of every season&apos;s decisions.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <BrandLogo />
          <p>AgriSage AI — Powered by Supabase &amp; Google Gemini. Always verify inputs with local extension guidelines.</p>
        </div>
      </footer>
    </div>
  );
}
