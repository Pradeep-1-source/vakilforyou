import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { legalNoticeSchema, generateReferenceCode } from "@/lib/upgrade-validations";

export async function POST(request: Request) {
  try {
    const admin = createSupabaseAdminClient();
    if (!admin) return NextResponse.json({ error: "Service unavailable." }, { status: 503 });

    const body = await request.json();
    const parsed = legalNoticeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid legal notice details." },
        { status: 400 }
      );
    }

    const referenceCode = generateReferenceCode("LNT");
    const { data, error } = await admin
      .from("legal_notice_requests")
      .insert({
        ...parsed.data,
        reference_code: referenceCode,
        status: "Pending",
      })
      .select("id, reference_code, status")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ request: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit Legal Notice request." }, { status: 500 });
  }
}
