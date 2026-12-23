import { NextResponse } from "next/server";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { getDashboardPathForRole } from "@/lib/role-routing";

export async function GET() {
  const { userId, profile } = await getCurrentUserWithProfile();
  if (!userId) {
    return NextResponse.json({ authenticated: false, role: null }, { status: 401 });
  }

  const role = profile?.role ?? "customer";
  return NextResponse.json({
    authenticated: true,
    role,
    redirectTo: getDashboardPathForRole(role),
  });
}
