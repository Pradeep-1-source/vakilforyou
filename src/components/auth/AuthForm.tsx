"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Plus,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useToast } from "@/components/ui/ToastProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { AccountTypeSelector } from "@/components/auth/AccountTypeSelector";
import { RoleRegistrationForms } from "@/components/auth/RoleRegistrationForms";
import type { PublicAccountType } from "@/lib/role-routing";

type AuthMode = "signin" | "forgot" | "select_type" | "register";

export function AuthForm({
  configured,
  nextPath,
  initialMode = "signin",
  initialAccountType = null,
  initialLoginRole = null,
}: {
  configured: boolean;
  nextPath?: string;
  initialMode?: "signin" | "create" | "signup";
  initialAccountType?: PublicAccountType | null;
  initialLoginRole?: PublicAccountType | null;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const { t } = useLanguage();

  const resolvedInitialMode: AuthMode =
    initialMode === "create" || initialMode === "signup"
      ? initialAccountType
        ? "register"
        : "select_type"
      : "signin";

  const [mode, setMode] = useState<AuthMode>(resolvedInitialMode);
  const [selectedType, setSelectedType] = useState<PublicAccountType | null>(
    initialAccountType
  );
  const loginRoleLabel =
    initialLoginRole === "client"
      ? "Client"
      : initialLoginRole === "advocate"
      ? "Advocate"
      : initialLoginRole === "junior_advocate"
      ? "Junior Advocate"
      : initialLoginRole === "law_student"
      ? "Law Student"
      : null;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  async function handleSignInOrReset(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) {
      setErrorMsg(
        "Authentication service is not configured yet. Please check environment settings."
      );
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const supabase = createSupabaseBrowserClient();

      if (mode === "forgot") {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        });
        const json = await res.json();
        if (!res.ok) {
          setErrorMsg(json.error || "Unable to send password reset link.");
          setLoading(false);
          return;
        }
        setResetSent(true);
        showToast({
          title: "Reset Link Sent",
          description: "Check your email inbox for password reset instructions.",
          type: "success",
        });
        setLoading(false);
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }

      // Server-verified role lookup & redirect
      const roleRes = await fetch("/api/auth/role", { cache: "no-store" });
      const roleData = await roleRes.json();

      const fallbackRedirect = roleData.redirectTo || "/dashboard";
      const destination =
        roleData.role === "admin"
          ? "/admin"
          : nextPath && !nextPath.startsWith("/admin")
          ? nextPath
          : fallbackRedirect;

      showToast({
        title: "Welcome Back",
        description: "Signed in successfully.",
        type: "success",
      });

      router.push(destination);
      router.refresh();
    } catch {
      setErrorMsg("Unable to complete authentication request.");
    } finally {
      setLoading(false);
    }
  }

  if (mode === "select_type") {
    return (
      <AccountTypeSelector
        onSelect={(type) => {
          setSelectedType(type);
          setErrorMsg(null);
          setMode("register");
        }}
        onBackToLogin={() => {
          setErrorMsg(null);
          setMode("signin");
        }}
      />
    );
  }

  if (mode === "register" && selectedType) {
    return (
      <RoleRegistrationForms
        accountType={selectedType}
        configured={configured}
        onBackToSelection={() => setMode("select_type")}
        onGoToLogin={() => {
          setErrorMsg(null);
          setMode("signin");
        }}
      />
    );
  }

  return (
    <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#F5BD36]/35 bg-white shadow-2xl">
      <div className="bg-[#050505] px-8 py-7 text-center text-white">
        <div className="flex justify-center">
          <BrandLogo size="md" variant="dark" />
        </div>
        <h1 className="mt-4 font-serif text-3xl font-bold">
          {mode === "signin"
            ? loginRoleLabel
              ? `${t.auth.signInBtn} — ${loginRoleLabel}`
              : t.auth.welcomeBack
            : t.auth.resetPasswordTitle}
        </h1>
        <p className="mt-1 text-xs text-neutral-400">
          {mode === "signin"
            ? loginRoleLabel
              ? `${t.auth.signInSubtitle} (${loginRoleLabel})`
              : t.auth.signInSubtitle
            : "Enter your email address to receive a reset link"}
        </p>
      </div>

      <div className="p-8">
        {!configured && (
          <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
            <strong>Setup Required:</strong> Configure Supabase environment
            variables in <code>.env.local</code> to enable sign-in.
          </div>
        )}

        {errorMsg && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        {mode === "forgot" && resetSent ? (
          <div className="space-y-4 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <p className="text-sm font-semibold text-[#050505]">
              Password reset email sent
            </p>
            <p className="text-xs text-neutral-600">
              If an account exists for <strong>{email}</strong>, you will
              receive a password reset link shortly.
            </p>
            <button
              type="button"
              onClick={() => {
                setResetSent(false);
                setMode("signin");
              }}
              className="w-full rounded-xl bg-[#050505] py-3 text-xs font-bold text-[#F5BD36]"
            >
              Return to Sign In
            </button>
          </div>
        ) : (
          <form onSubmit={handleSignInOrReset} className="space-y-4">
            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
              >
                {t.auth.emailAddress}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-neutral-300 py-2.5 pl-10 pr-4 text-sm focus:border-[#050505] focus:outline-none"
                />
              </div>
            </div>

            {mode !== "forgot" && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-bold uppercase tracking-wider text-neutral-700"
                  >
                    {t.auth.password}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setMode("forgot");
                    }}
                    className="text-xs font-semibold text-[#092B50] hover:underline"
                  >
                    {t.auth.forgotPassword}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-neutral-300 py-2.5 pl-10 pr-11 text-sm focus:border-[#050505] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-[#050505]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#050505] px-6 py-3 text-sm font-bold text-[#F5BD36] transition-colors hover:bg-[#1a1a1a] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Please wait...
                </>
              ) : (
                <>
                  {mode === "signin" ? t.auth.signInBtn : t.auth.sendResetLink}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Prominent Create Account CTA with Plus (+) Icon */}
        <div className="mt-6 border-t border-neutral-200 pt-5 space-y-3">
          {mode === "signin" ? (
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setMode("select_type");
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#092B50] bg-[#F7FAFF] px-5 py-3 text-sm font-bold text-[#092B50] transition hover:bg-[#092B50] hover:text-[#F5BD36]"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              {t.auth.createAccountBtn}
            </button>
          ) : (
            <p className="text-center text-xs text-neutral-600">
              Remembered your password?{" "}
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setMode("signin");
                }}
                className="font-bold text-[#092B50] underline"
              >
                Sign In
              </button>
            </p>
          )}

          <p className="text-center text-xs text-neutral-500">
            Need instant consultation?{" "}
            <Link href="/talk-to-a-lawyer" className="font-bold text-[#092B50] underline">
              Talk to a Lawyer
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
