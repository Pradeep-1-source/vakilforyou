import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reset Password | VakilforYou",
  description: "Set a new password for your VakilforYou account.",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F8F8] px-4 py-12">
      <ResetPasswordForm configured={isSupabaseConfigured()} />
    </div>
  );
}
