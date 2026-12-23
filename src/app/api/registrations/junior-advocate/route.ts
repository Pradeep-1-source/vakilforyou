import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { juniorAdvocateSchema, generateReferenceCode } from "@/lib/upgrade-validations";

export async function POST(request: Request) {
  try {
    const admin = createSupabaseAdminClient();
    if (!admin) return NextResponse.json({ error: "Service unavailable." }, { status: 503 });

    const body = await request.json();
    const parsed = juniorAdvocateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid junior advocate details." },
        { status: 400 }
      );
    }

    const registrationCode = generateReferenceCode("JNR");
    const d = parsed.data;

    let { data, error } = await admin
      .from("junior_advocate_registrations")
      .insert({
        ...d,
        registration_code: registrationCode,
        status: "Pending",
      })
      .select("id, registration_code, status")
      .single();

    if (error && (error.code === "PGRST204" || error.message.includes("column"))) {
      const retry = await admin
        .from("junior_advocate_registrations")
        .insert({
          registration_code: registrationCode,
          full_name: d.full_name,
          mobile: d.mobile,
          email: d.email,
          district: d.district,
          enrolment_number: d.enrolment_number || d.qualification,
          court_location: `${d.current_practice_details}${
            d.experience_details ? ` | Exp: ${d.experience_details}` : ""
          }`,
          senior_advocate_name: d.college_university || d.senior_advocate_name || null,
          resource_interests: d.resource_interests,
          document_paths: d.document_paths,
          status: "Pending",
        })
        .select("id, registration_code, status")
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ registration: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit junior advocate registration." }, { status: 500 });
  }
}
