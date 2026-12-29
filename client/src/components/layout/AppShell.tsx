import React, { useState } from "react";
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  MapPin,
  Sparkles,
  Settings,
  LogOut,
  Menu,
  X,
  Sprout,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { LoadingSpinner } from "../ui";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/plots", label: "Farm Plots", icon: MapPin },
  { to: "/advisory/new", label: "New Advisory", icon: Sparkles },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function ProtectedRoute({ children }: { children?: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <LoadingSpinner label="Checking your session..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}

export function BrandLogo({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
        <Sprout className="h-5 w-5" />
      </div>
      <div className="leading-tight">
        <p className={`text-base font-bold tracking-tight ${dark ? "text-white" : "text-slate-900"}`}>
          AgriSage <span className={dark ? "text-emerald-300" : "text-emerald-700"}>AI</span>
        </p>
        <p className={`text-[11px] font-medium ${dark ? "text-emerald-200/80" : "text-slate-500"}`}>
          Crop Advisory
        </p>
      </div>
    </div>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { profile, user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      <div className="flex h-16 items-center border-b border-slate-800 px-5">
        <NavLink to="/dashboard" onClick={onNavigate}>
          <BrandLogo dark />
        </NavLink>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Primary navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition ${
                isActive
                  ? "bg-emerald-700 text-white shadow-sm"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <Icon className="h-4.5 w-4.5 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-800 p-4">
        <div className="mb-3 rounded-xl bg-slate-800/80 p-3">
          <p className="truncate text-sm font-semibold text-white">
            {profile?.full_name || user?.email?.split("@")[0] || "Farmer"}
          </p>
          <p className="truncate text-xs text-slate-400">
            {profile?.preferred_region || user?.email || "Account active"}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-slate-700 text-sm font-medium text-slate-200 transition hover:bg-slate-800 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}

export function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col">
        <Sidebar />
      </aside>

      {/* Mobile Nav Drawer */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[82vw] flex-col">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="touch-target absolute right-3 top-3 z-20 flex items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <Sidebar onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:hidden">
          <NavLink to="/dashboard">
            <BrandLogo />
          </NavLink>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="touch-target flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100"
          >
            <Menu className="h-6 w-6" />
          </button>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
