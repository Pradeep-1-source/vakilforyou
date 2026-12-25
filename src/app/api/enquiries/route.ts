import { NextResponse } from "next/server";
import { createSupabaseAdminClient, createSupabasePublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { enquirySchema } from "@/lib/validations";
import { generateReferenceCode } from "@/lib/upgrade-validations";
import { sendEnquiryNotificationEmails } from "@/lib/email";
import { z } from "zod";

const extendedHomeEnquirySchema = enquirySchema.extend({
  document_paths: z.array(z.string()).max(8).optional().default([]),
  voice_path: z.string().max(400).nullable().optional(),
});

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured yet. Please configure Supabase environment variables." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = extendedHomeEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid enquiry details.",
        },
        { status: 400 }
      );
    }

    const client = createSupabaseAdminClient() ?? createSupabasePublicClient();
    if (!client) {
      return NextResponse.json(
        { error: "Supabase client unavailable." },
        { status: 503 }
      );
    }

    const enquiryCode = generateReferenceCode("ENQ");
    const createdAtIso = new Date().toISOString();

    const { error } = await client.from("enquiries").insert({
      enquiry_code: enquiryCode,
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      legal_problem: parsed.data.legal_problem,
      message: parsed.data.message,
      document_paths: parsed.data.document_paths,
      voice_path: parsed.data.voice_path ?? null,
      source_type: "contact",
      status: "New",
    });

    if (error) {
      return NextResponse.json(
        { error: "Failed to save your enquiry. Please try again." },
        { status: 500 }
      );
    }

    // Lookup configured admin email fallback from website_settings
    const { data: ws } = await client
      .from("website_settings")
      .select("contact_email")
      .eq("site_key", "main")
      .maybeSingle();

    const emailStatus = await sendEnquiryNotificationEmails({
      enquiryId: enquiryCode,
      userName: parsed.data.name,
      userEmail: parsed.data.email,
      mobileNumber: parsed.data.phone,
      category: parsed.data.legal_problem,
      description: parsed.data.message,
      submittedAtIso: createdAtIso,
      adminEmailFallback: ws?.contact_email ?? null,
    });

    return NextResponse.json(
      {
        success: true,
        enquiryCode,
        emailStatus,
        message: "Enquiry submitted successfully.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unexpected error processing enquiry." },
      { status: 500 }
    );
  }
}
