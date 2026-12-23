import { redirect } from "next/navigation";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { getDashboardPathForRole } from "@/lib/role-routing";

export const dynamic = "force-dynamic";

export default async function DashboardRouterPage() {
  const auth = await getCurrentUserWithProfile();
  if (!auth.userId) {
    redirect("/login?next=/dashboard");
  }

  redirect(getDashboardPathForRole(auth.profile?.role));
}
