import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code")?.trim().toUpperCase();
    const contact = searchParams.get("contact")?.trim();

    if (!code || !contact) {
      return NextResponse.json(
        { error: "Provide both Registration Reference ID and Mobile/Email." },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    if (!admin) return NextResponse.json({ error: "Service unavailable." }, { status: 503 });

    const { data, error } = await admin
      .from("advocate_registrations")
      .select("registration_code, full_name, status, enrolment_number, created_at, admin_remarks, email, mobile")
      .eq("registration_code", code)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ error: "No matching registration found." }, { status: 404 });
    }

    const contactLower = contact.toLowerCase();
    if (
      data.email.toLowerCase() !== contactLower &&
      data.mobile.replace(/\s+/g, "") !== contact.replace(/\s+/g, "")
    ) {
      return NextResponse.json({ error: "Verification mismatch. Check mobile/email." }, { status: 403 });
    }

    return NextResponse.json({
      registration: {
        registration_code: data.registration_code,
        full_name: data.full_name,
        status: data.status,
        enrolment_number: data.enrolment_number,
        created_at: data.created_at,
        admin_remarks: data.admin_remarks,
      },
    });
  } catch {
    return NextResponse.json({ error: "Unable to check status." }, { status: 500 });
  }
}
