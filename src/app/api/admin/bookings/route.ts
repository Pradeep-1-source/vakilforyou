import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin-api";

export async function GET() {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const { data, error } = await ctx.adminClient
    .from("bookings")
    .select(
      "*, service:services(id, title, slug), service_category:service_categories(id, name, slug), lawyer:lawyers(id, full_name, qualification, specialization)"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ bookings: data ?? [] });
}
