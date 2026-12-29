import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogOut, Save } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import { profileUpdateSchema, type ProfileUpdateValues } from "../schemas";
import type { Profile } from "../types";
import { Button, Input, Select, useToast } from "../components/ui";

export default function SettingsPage() {
  const { profile, user, setProfile, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileUpdateValues>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      full_name: profile?.full_name ?? "",
      preferred_region: profile?.preferred_region ?? "",
      unit_system: profile?.unit_system ?? "metric",
    },
  });

  useEffect(() => {
    if (profile) {
      reset({
        full_name: profile.full_name,
        preferred_region: profile.preferred_region,
        unit_system: profile.unit_system,
      });
    }
  }, [profile, reset]);

  const onSubmit = async (values: ProfileUpdateValues) => {
    try {
      const res = await apiRequest<{ profile: Profile }>("/profile", {
        method: "PATCH",
        body: values,
      });
      setProfile(res.profile);
      reset({
        full_name: res.profile.full_name,
        preferred_region: res.profile.preferred_region,
        unit_system: res.profile.unit_system,
      });
      showToast("Profile preferences saved.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save settings.", "error");
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Account Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your profile, preferred region, and measurement units.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <Input
          label="Email Address"
          value={user?.email ?? ""}
          disabled
          hint="Managed by Supabase Auth."
        />
        <Input
          label="Full Name"
          error={errors.full_name?.message}
          {...register("full_name")}
        />
        <Input
          label="Default Region (State / District)"
          placeholder="e.g., Punjab / Ludhiana"
          error={errors.preferred_region?.message}
          {...register("preferred_region")}
        />
        <Select
          label="Preferred Unit System"
          error={errors.unit_system?.message}
          hint="Controls how nutrients (kg/ha vs lbs/ac) are displayed across plots."
          {...register("unit_system")}
        >
          <option value="metric">Metric (hectares, kg/ha, °C, mm)</option>
          <option value="imperial">Imperial (acres, lbs/acre, °F, in)</option>
        </Select>

        <div className="flex justify-end pt-2">
          <Button type="submit" loading={isSubmitting} disabled={!isDirty && !isSubmitting}>
            <Save className="h-4 w-4" />
            Save Preferences
          </Button>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Session</h2>
        <p className="mt-1 text-sm text-slate-600">
          Sign out from AgriSage AI on this device.
        </p>
        <Button variant="outline" className="mt-4" onClick={handleSignOut}>
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
