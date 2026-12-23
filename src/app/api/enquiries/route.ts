import { NextResponse } from "next/server";
import { createSupabaseAdminClient, createSupabasePublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { enquirySchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured yet. Please configure Supabase environment variables." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);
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

    const { error } = await client.from("enquiries").insert({
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      legal_problem: parsed.data.legal_problem,
      message: parsed.data.message,
      status: "New",
    });

    if (error) {
      return NextResponse.json(
        { error: "Failed to save your enquiry. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, message: "Enquiry submitted successfully." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unexpected error processing enquiry." },
      { status: 500 }
    );
  }
}
