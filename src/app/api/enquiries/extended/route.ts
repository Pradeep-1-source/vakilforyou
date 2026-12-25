import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { clientEnquiryExtendedSchema, generateReferenceCode } from "@/lib/upgrade-validations";
import { sendEnquiryNotificationEmails } from "@/lib/email";

export async function POST(request: Request) {
  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json({ error: "Database service unavailable." }, { status: 503 });
    }

    const body = await request.json();
    const parsed = clientEnquiryExtendedSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid enquiry details." },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json({ error: "Database client unavailable." }, { status: 503 });
    }

    const referenceCode = generateReferenceCode("ENQ");
    const d = parsed.data;

    const { error } = await admin.from("enquiries").insert({
      name: d.name,
      phone: d.phone,
      email: d.email,
      legal_problem: d.legal_problem,
      message: d.message,
      status: "New",
      enquiry_code: referenceCode,
      age: d.age ?? null,
      district: d.district,
      taluk: d.taluk ?? null,
      police_station: d.police_station ?? null,
      nearby_court: d.nearby_court ?? null,
      nearby_landmark: d.nearby_landmark ?? null,
      opponent_district: d.opponent_district ?? null,
      opponent_taluk: d.opponent_taluk ?? null,
      document_paths: d.document_paths,
      photo_paths: d.photo_paths,
      voice_path: d.voice_path ?? null,
      source_type: d.source_type,
    });

    if (error) {
      // Fallback if 009 columns haven't been run in SQL Editor yet: persist full details in enquiries.message
      const packedSummary = [
        `Ref: ${referenceCode}`,
        `District: ${d.district}${d.taluk ? `, Taluk: ${d.taluk}` : ""}`,
        d.police_station ? `Police Station: ${d.police_station}` : null,
        d.nearby_court ? `Nearby Court: ${d.nearby_court}` : null,
        d.opponent_district ? `Opponent District: ${d.opponent_district}` : null,
        `\nProblem Details:\n${d.message}`,
      ]
        .filter(Boolean)
        .join(" | ");

      const { error: fallbackErr } = await admin.from("enquiries").insert({
        name: d.name,
        phone: d.phone,
        email: d.email,
        legal_problem: d.legal_problem,
        message: packedSummary,
        status: "New",
      });

      if (fallbackErr) {
        return NextResponse.json(
          { error: "Unable to save client enquiry. Please try again." },
          { status: 500 }
        );
      }
    }

    const { data: ws } = await admin
      .from("website_settings")
      .select("contact_email")
      .eq("site_key", "main")
      .maybeSingle();

    const emailStatus = await sendEnquiryNotificationEmails({
      enquiryId: referenceCode,
      userName: d.name,
      userEmail: d.email,
      mobileNumber: d.phone,
      category: d.legal_problem,
      description: d.message,
      submittedAtIso: new Date().toISOString(),
      adminEmailFallback: ws?.contact_email ?? null,
    });

    return NextResponse.json(
      {
        success: true,
        referenceCode,
        emailStatus,
        message: "Your confidential enquiry has been submitted.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Unexpected error processing enquiry." }, { status: 500 });
  }
}
