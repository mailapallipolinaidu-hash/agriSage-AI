import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import { registerSchema, type RegisterValues } from "../schemas";
import { BrandLogo } from "../components/layout/AppShell";
import { Button, Input } from "../components/ui";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [confirmEmailNotice, setConfirmEmailNotice] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterValues) => {
    setServerError("");
    setConfirmEmailNotice(false);

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: {
          full_name: values.full_name,
          preferred_region: values.preferred_region,
        },
      },
    });

    if (error) {
      setServerError(error.message);
      return;
    }

    if (data.session) {
      navigate("/dashboard", { replace: true });
    } else {
      setConfirmEmailNotice(true);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex justify-center">
          <Link to="/">
            <BrandLogo />
          </Link>
        </div>
        <h1 className="text-center text-2xl font-bold text-slate-900">Create your account</h1>
        <p className="mt-1 text-center text-sm text-slate-600">
          Start generating tailored crop, soil, and pest advisories.
        </p>

        {serverError && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        {confirmEmailNotice ? (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div>
                <p className="font-semibold">Check your email to confirm your account</p>
                <p className="mt-1 text-emerald-900/80">
                  We sent a confirmation link to your inbox. Once verified, you can sign in to AgriSage AI.
                </p>
                <Link
                  to="/login"
                  className="mt-3 inline-block font-semibold text-emerald-800 underline"
                >
                  Go to Login
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <Input
              label="Full Name"
              placeholder="e.g., Asha Verma"
              error={errors.full_name?.message}
              {...register("full_name")}
            />
            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@farm.example"
              error={errors.email?.message}
              {...register("email")}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              error={errors.password?.message}
              {...register("password")}
            />
            <Input
              label="Preferred Region (State / District)"
              placeholder="e.g., Maharashtra / Nashik"
              error={errors.preferred_region?.message}
              {...register("preferred_region")}
            />
            <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
              Create Account
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-emerald-700 hover:text-emerald-800">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
