import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin-api";

export async function GET() {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const { data, error } = await ctx.adminClient
    .from("payments")
    .select(
      "*, booking:bookings(id, booking_code, customer_name, customer_phone, customer_email, legal_problem_title)"
    )
    .order("transaction_timestamp", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ payments: data ?? [] });
}
