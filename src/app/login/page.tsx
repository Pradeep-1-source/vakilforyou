import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { getDashboardPathForRole, type PublicAccountType } from "@/lib/role-routing";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Login & Create Account",
  description:
    "Sign in or create a Client, Advocate, Junior Advocate, or Law Student account on VakilforYou.",
};

const VALID_TYPES = new Set<PublicAccountType>([
  "client",
  "advocate",
  "junior_advocate",
  "law_student",
]);

export default async function LoginPage(props: {
  searchParams: Promise<{ next?: string; mode?: string; type?: string; role?: string }>;
}) {
  const { next, mode, type, role } = await props.searchParams;
  const auth = await getCurrentUserWithProfile();

  if (auth.userId) {
    const dest = next && !next.startsWith("/admin")
      ? next
      : getDashboardPathForRole(auth.profile?.role);
    redirect(dest);
  }

  const initialAccountType =
    type && VALID_TYPES.has(type as PublicAccountType)
      ? (type as PublicAccountType)
      : null;

  const initialLoginRole =
    role && VALID_TYPES.has(role as PublicAccountType)
      ? (role as PublicAccountType)
      : null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F8F8] px-4 py-12">
      <AuthForm
        configured={isSupabaseConfigured()}
        nextPath={next}
        initialMode={mode === "create" ? "create" : "signin"}
        initialAccountType={initialAccountType}
        initialLoginRole={initialLoginRole}
      />
    </div>
  );
}
