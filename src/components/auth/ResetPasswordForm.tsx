"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useToast } from "@/components/ui/ToastProvider";

export function ResetPasswordForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const { showToast } = useToast();

  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionReady, setSessionReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!configured) {
      setTimeout(() => {
        setCheckingSession(false);
        setSessionReady(false);
      }, 0);
      return;
    }

    let active = true;
    const supabase = createSupabaseBrowserClient();

    async function resolveRecoverySession() {
      try {
        const searchParams = new URLSearchParams(window.location.search);
        const code = searchParams.get("code");
        const tokenHash = searchParams.get("token_hash");
        const type = searchParams.get("type");

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (!error && active) {
            setSessionReady(true);
            return;
          }
        }

        if (tokenHash && type === "recovery") {
          const { error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: "recovery",
          });
          if (!error && active) {
            setSessionReady(true);
            return;
          }
        }

        const hash = window.location.hash.replace(/^#/, "");
        if (hash) {
          const hashParams = new URLSearchParams(hash);
          const accessToken = hashParams.get("access_token");
          const refreshToken = hashParams.get("refresh_token");
          if (accessToken && refreshToken) {
            const { error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            if (!error && active) {
              setSessionReady(true);
              return;
            }
          }
        }

        const { data } = await supabase.auth.getSession();
        if (active) {
          setSessionReady(Boolean(data.session));
        }
      } catch {
        if (active) {
          setErrorMsg("Unable to validate password reset session. Request a fresh reset link.");
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    resolveRecoverySession();
    return () => {
      active = false;
    };
  }, [configured]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match. Please re-enter both fields.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }

      setCompleted(true);
      showToast({
        title: "Password Updated",
        description: "You can now sign in with your new password.",
        type: "success",
      });
      setTimeout(() => {
        router.push("/login");
      }, 1800);
    } catch {
      setErrorMsg("Unable to update password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#F5BD36]/35 bg-white shadow-2xl">
      <div className="bg-[#050505] px-8 py-7 text-center text-white">
        <div className="flex justify-center">
          <BrandLogo size="md" variant="dark" />
        </div>
        <h1 className="mt-4 font-serif text-3xl font-bold">Set New Password</h1>
        <p className="mt-1 text-xs text-neutral-400">
          Update your VakilforYou account password securely
        </p>
      </div>

      <div className="p-8">
        {checkingSession ? (
          <div className="flex flex-col items-center gap-3 py-8 text-xs text-neutral-600">
            <Loader2 className="h-7 w-7 animate-spin text-[#092B50]" />
            <span>Verifying recovery link...</span>
          </div>
        ) : completed ? (
          <div className="space-y-4 text-center">
            <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
            <p className="text-base font-bold text-[#050505]">
              Password Reset Successful
            </p>
            <p className="text-xs text-neutral-600">
              Redirecting you to the Sign In page...
            </p>
            <Link
              href="/login"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#050505] py-3 text-xs font-bold text-[#F5BD36]"
            >
              Continue to Login
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : !sessionReady ? (
          <div className="space-y-4 text-center">
            <p className="text-sm font-bold text-red-700">
              Recovery Link Expired or Missing
            </p>
            <p className="text-xs text-neutral-600">
              Please open this page from a fresh password reset email or request a new link from the login page.
            </p>
            <Link
              href="/login"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#050505] py-3 text-xs font-bold text-[#F5BD36]"
            >
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                {errorMsg}
              </div>
            )}

            <div>
              <label
                htmlFor="reset-password"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
              >
                New Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  id="reset-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-neutral-300 py-2.5 pl-10 pr-11 text-sm focus:border-[#050505] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-[#050505]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="reset-confirm-password"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
              >
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  id="reset-confirm-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  className="w-full rounded-xl border border-neutral-300 py-2.5 pl-10 pr-4 text-sm focus:border-[#050505] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#050505] px-6 py-3 text-sm font-bold text-[#F5BD36] transition-colors hover:bg-[#1a1a1a] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating Password...
                </>
              ) : (
                <>
                  Update Password
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
