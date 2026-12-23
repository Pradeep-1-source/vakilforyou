import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { advocateRegistrationSchema, generateReferenceCode } from "@/lib/upgrade-validations";

export async function POST(request: Request) {
  try {
    const admin = createSupabaseAdminClient();
    if (!admin) return NextResponse.json({ error: "Service unavailable." }, { status: 503 });

    const body = await request.json();
    const parsed = advocateRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid registration details." },
        { status: 400 }
      );
    }

    const registrationCode = generateReferenceCode("ADV");
    const { data, error } = await admin
      .from("advocate_registrations")
      .insert({
        ...parsed.data,
        registration_code: registrationCode,
        status: "Pending",
      })
      .select("id, registration_code, status")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ registration: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit advocate registration." }, { status: 500 });
  }
}
