import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin-api";
import { adminBookingUpdateSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = adminBookingUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid booking update." },
      { status: 400 }
    );
  }

  const { data, error } = await ctx.adminClient
    .from("bookings")
    .update(parsed.data)
    .eq("id", id)
    .select(
      "*, service:services(id, title, slug), service_category:service_categories(id, name, slug), lawyer:lawyers(id, full_name, qualification, specialization)"
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ booking: data });
}
