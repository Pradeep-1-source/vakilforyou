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

export async function GET(
  _request: Request,
  context: { params: Promise<{ module: string }> }
) {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const { module } = await context.params;
  if (!ALLOWED_MODULES.has(module)) {
    return NextResponse.json({ error: "Invalid module name." }, { status: 400 });
  }

  let query = ctx.adminClient.from(module).select("*");
  if (
    module === "appointment_slots" ||
    module === "associates" ||
    module === "legal_resources" ||
    module === "important_links"
  ) {
    query = query.order("display_order", { ascending: true });
  } else if (module === "appointment_blocked_dates") {
    query = query.order("blocked_date", { ascending: true });
  } else if (module === "founder_profiles" || module === "disclaimers") {
    query = query.order("updated_at", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({
      items: [],
      migrationPending: true,
      error: error.message,
    });
  }

  return NextResponse.json({ items: data ?? [], migrationPending: false });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ module: string }> }
) {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const { module } = await context.params;
  if (!ALLOWED_MODULES.has(module)) {
    return NextResponse.json({ error: "Invalid module name." }, { status: 400 });
  }

  try {
    const body = await request.json();

    // Special action: approve advocate registration and optionally publish to Associates
    if (module === "advocate_registrations" && body?.action === "publish_associate" && body?.registrationId) {
      const { data: reg, error: rErr } = await ctx.adminClient
        .from("advocate_registrations")
        .select("*")
        .eq("id", body.registrationId)
        .single();

      if (rErr || !reg) {
        return NextResponse.json({ error: "Registration not found." }, { status: 404 });
      }

      if (reg.approved_associate_id) {
        await ctx.adminClient
          .from("advocate_registrations")
          .update({ status: "Approved", admin_remarks: body.admin_remarks ?? reg.admin_remarks })
          .eq("id", reg.id);
        revalidatePublicSite();
        return NextResponse.json({ message: "Already linked to Associates directory and approved." });
      }

      const { data: assoc, error: aErr } = await ctx.adminClient
        .from("associates")
        .insert({
          full_name: reg.full_name,
          designation: body.designation || "Empanelled Advocate",
          specialization: reg.specialization,
          practice_location: `${reg.practice_location}, ${reg.district}`,
          experience_years: Number(reg.years_of_practice) || 0,
          profile_info: `Practising at ${reg.practising_court}. Enrolment No: ${reg.enrolment_number} (${reg.enrolment_year}).${
            reg.free_legal_aid_interest ? " Available for Free Legal Aid." : ""
          }`,
          bar_council_id: reg.enrolment_number,
          photo_url: body.photo_url || null,
          is_verified: true,
          is_active: true,
          display_order: 0,
        })
        .select("*")
        .single();

      if (aErr) {
        return NextResponse.json({ error: aErr.message }, { status: 400 });
      }

      await ctx.adminClient
        .from("advocate_registrations")
        .update({
          status: "Approved",
          approved_associate_id: assoc.id,
          admin_remarks: body.admin_remarks ?? reg.admin_remarks,
        })
        .eq("id", reg.id);

      revalidatePublicSite();
      return NextResponse.json({ associate: assoc, status: "Approved" }, { status: 201 });
    }

    const { data, error } = await ctx.adminClient
      .from(module)
      .insert(body)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePublicSite();
    return NextResponse.json({ item: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
}
