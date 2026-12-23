import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin-api";

export async function GET() {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const { data, error } = await ctx.adminClient
    .from("profiles")
    .select("id, full_name, email, phone, role, created_at, updated_at")
    .in("role", ["customer", "client"])
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ clients: data ?? [] });
}
