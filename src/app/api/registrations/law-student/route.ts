import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { lawStudentSchema, generateReferenceCode } from "@/lib/upgrade-validations";

export async function POST(request: Request) {
  try {
    const admin = createSupabaseAdminClient();
    if (!admin) return NextResponse.json({ error: "Service unavailable." }, { status: 503 });

    const body = await request.json();
    const parsed = lawStudentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid law student application." },
        { status: 400 }
      );
    }

    const registrationCode = generateReferenceCode("STU");
    const { data, error } = await admin
      .from("law_student_registrations")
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
    return NextResponse.json({ error: "Failed to submit law student registration." }, { status: 500 });
  }
}
