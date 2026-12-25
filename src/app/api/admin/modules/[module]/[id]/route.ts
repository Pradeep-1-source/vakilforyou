import { NextResponse } from "next/server";
import { getAdminContext, revalidatePublicSite } from "@/lib/admin-api";

const ALLOWED_MODULES = new Set([
  "appointments",
  "appointment_slots",
  "appointment_blocked_dates",
  "advocate_registrations",
  "junior_advocate_registrations",
  "legal_resources",
  "law_student_registrations",
  "associates",
  "free_legal_aid_requests",
  "legal_notice_requests",
  "legal_opinion_requests",
  "work_from_home_applications",
  "important_links",
  "founder_profiles",
  "disclaimers",
]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ module: string; id: string }> }
) {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const { module, id } = await context.params;
  if (!ALLOWED_MODULES.has(module)) {
    return NextResponse.json({ error: "Invalid module name." }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { data, error } = await ctx.adminClient
      .from(module)
      .update(body)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePublicSite();
    return NextResponse.json({ item: data });
  } catch {
    return NextResponse.json({ error: "Update failed." }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ module: string; id: string }> }
) {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const { module, id } = await context.params;
  if (!ALLOWED_MODULES.has(module)) {
    return NextResponse.json({ error: "Invalid module name." }, { status: 400 });
  }

  const { error } = await ctx.adminClient.from(module).delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePublicSite();
  return NextResponse.json({ deleted: true });
}
