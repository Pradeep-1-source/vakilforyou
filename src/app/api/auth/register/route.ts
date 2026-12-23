import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/env";
import { generateReferenceCode } from "@/lib/upgrade-validations";
import { getDashboardPathForRole } from "@/lib/role-routing";

const basePasswordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .max(72, "Password too long");

const clientRegisterSchema = z.object({
  accountType: z.literal("client"),
  full_name: z.string().trim().min(2, "Full name is required").max(120),
  age: z.coerce.number().int().min(18, "Must be at least 18 years old").max(110),
  mobile: z.string().trim().regex(/^[+]?[0-9\s-]{8,18}$/, "Valid mobile number is required"),
  email: z.string().trim().email("Valid email address is required"),
  password: basePasswordSchema,
  district: z.string().trim().min(2, "District is required").max(100),
  taluk: z.string().trim().min(2, "Taluk is required").max(100),
  nearby_landmark: z.string().trim().max(150).optional().nullable(),
  police_station: z.string().trim().max(120).optional().nullable(),
  nearby_court: z.string().trim().max(120).optional().nullable(),
  legal_problem_type: z.string().trim().min(2, "Legal problem type is required").max(160),
  opponent_district: z.string().trim().max(100).optional().nullable(),
  opponent_taluk: z.string().trim().max(100).optional().nullable(),
  problem_description: z.string().trim().min(10, "Please describe your legal problem cleanly").max(4000),
  document_paths: z.array(z.string()).max(8).default([]),
  voice_path: z.string().max(400).optional().nullable(),
});

const advocateRegisterSchema = z.object({
  accountType: z.literal("advocate"),
  full_name: z.string().trim().min(2, "Full name is required").max(120),
  mobile: z.string().trim().regex(/^[+]?[0-9\s-]{8,18}$/, "Valid mobile number is required"),
  email: z.string().trim().email("Valid email address is required"),
  password: basePasswordSchema,
  district: z.string().trim().min(2, "Practising district is required").max(100),
  enrolment_number: z.string().trim().min(2, "Advocate enrolment number is required").max(80),
  enrolment_year: z.coerce.number().int().min(1950).max(new Date().getFullYear()),
  gender: z.enum(["Male", "Female", "Other"]),
  specialization: z.string().trim().min(2, "Area of specialisation is required").max(200),
  years_of_practice: z.coerce.number().int().min(0).max(75),
  photo_path: z.string().max(400).optional().nullable(),
  document_paths: z.array(z.string()).max(6).default([]),
  free_legal_aid_interest: z.boolean().default(false),
});

const juniorAdvocateRegisterSchema = z.object({
  accountType: z.literal("junior_advocate"),
  full_name: z.string().trim().min(2, "Full name is required").max(120),
  age: z.coerce.number().int().min(20).max(90),
  gender: z.enum(["Male", "Female", "Other"]),
  email: z.string().trim().email("Valid email address is required"),
  mobile: z.string().trim().regex(/^[+]?[0-9\s-]{8,18}$/, "Valid mobile number is required"),
  password: basePasswordSchema,
  enrolment_number: z.string().trim().min(2, "Enrolment number is required").max(80),
  enrolment_year: z.coerce.number().int().min(1980).max(new Date().getFullYear()),
  currently_practising_at: z.string().trim().min(2, "Practising place is required").max(160),
  court_name: z.string().trim().min(2, "Court name is required").max(160),
  office_or_individual: z.enum(["Senior Advocate Office", "Law Firm / Chamber", "Individual Practice"]),
  native_place: z.string().trim().min(2, "Native place is required").max(120),
  district: z.string().trim().min(2, "District is required").max(100),
});

const lawStudentRegisterSchema = z.object({
  accountType: z.literal("law_student"),
  full_name: z.string().trim().min(2, "Full name is required").max(120),
  age: z.coerce.number().int().min(16).max(70),
  gender: z.enum(["Male", "Female", "Other"]),
  mobile: z.string().trim().regex(/^[+]?[0-9\s-]{8,18}$/, "Valid mobile number is required"),
  email: z.string().trim().email("Valid email address is required"),
  password: basePasswordSchema,
  college_name: z.string().trim().min(2, "College name is required").max(200),
  current_year: z.string().trim().min(1, "Current year of study is required").max(50),
  course: z.enum(["3-Year LLB", "5-Year LLB", "LLM", "Other"]),
  percentage: z.coerce.number().min(0).max(100).optional().nullable(),
  native_district: z.string().trim().min(2, "Native district is required").max(100),
  internship_interests: z.array(z.string()).min(1, "Select at least one internship interest"),
  preferred_internship_type: z.enum(["Advocate Office", "Senior Advocate Office", "Judge Chamber", "Other"]),
  resume_path: z.string().max(400).optional().nullable(),
  additional_details: z.string().trim().max(1500).optional().nullable(),
});

const registerPayloadSchema = z.discriminatedUnion("accountType", [
  clientRegisterSchema,
  advocateRegisterSchema,
  juniorAdvocateRegisterSchema,
  lawStudentRegisterSchema,
]);

export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "Missing server configuration: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY must be set in .env.local.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = registerPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please review the highlighted fields." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const normalizedEmail = data.email.toLowerCase();
  const admin = createSupabaseAdminClient()!;

  // 1. Check duplicate profile by email before touching auth.users
  const { data: existingProfile } = await admin
    .from("profiles")
    .select("id")
    .ilike("email", normalizedEmail)
    .maybeSingle();

  if (existingProfile) {
    return NextResponse.json(
      { error: "An account with this email already exists. Please use Sign In instead." },
      { status: 409 }
    );
  }

  // 2. Pre-flight check if role table exists for non-client roles (fail cleanly before user creation)
  if (data.accountType !== "client") {
    const tableCheckName =
      data.accountType === "advocate"
        ? "advocate_registrations"
        : data.accountType === "junior_advocate"
        ? "junior_advocate_registrations"
        : "law_student_registrations";

    const { error: tableErr } = await admin
      .from(tableCheckName)
      .select("id", { head: true, count: "exact" });

    if (tableErr) {
      return NextResponse.json(
        {
          error: `Database migration required: table "${tableCheckName}" is missing. Run supabase/upgrade_009_010_all_in_one.sql in your Supabase SQL Editor first.`,
        },
        { status: 503 }
      );
    }
  }

  // 3. Create Supabase Auth user with email_confirm: true so they can log in immediately
  const { data: createdAuth, error: authErr } = await admin.auth.admin.createUser({
    email: normalizedEmail,
    password: data.password,
    email_confirm: true,
    user_metadata: {
      full_name: data.full_name,
      phone: data.mobile,
      account_type: data.accountType,
    },
  });

  if (authErr || !createdAuth.user) {
    const msg = authErr?.message || "Failed to create account.";
    const isDup =
      msg.toLowerCase().includes("already") ||
      msg.toLowerCase().includes("exists") ||
      msg.toLowerCase().includes("registered");
    return NextResponse.json(
      { error: isDup ? "An account with this email already exists. Please sign in." : msg },
      { status: isDup ? 409 : 400 }
    );
  }

  const userId = createdAuth.user.id;

  const rollbackUser = async () => {
    await admin.auth.admin.deleteUser(userId).catch(() => {});
  };

  // 4. Persist role in profiles table (never allow 'admin' here)
  const { error: profileErr } = await admin
    .from("profiles")
    .upsert(
      {
        id: userId,
        full_name: data.full_name,
        email: normalizedEmail,
        phone: data.mobile,
        role: data.accountType,
      },
      { onConflict: "id" }
    );

  if (profileErr) {
    await rollbackUser();
    if (profileErr.message.includes("profiles_role_check") || profileErr.code === "23514") {
      return NextResponse.json(
        {
          error:
            "Database schema update required: please execute supabase/upgrade_009_010_all_in_one.sql (migration 011) in Supabase SQL Editor to enable multi-role profiles.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: profileErr.message }, { status: 400 });
  }

  // 5. Save role-specific record linked by user_id
  let referenceCode = "";

  if (data.accountType === "client") {
    referenceCode = generateReferenceCode("CLI");
    const { error: enqErr } = await admin.from("enquiries").insert({
      user_id: userId,
      enquiry_code: referenceCode,
      name: data.full_name,
      age: data.age,
      phone: data.mobile,
      email: normalizedEmail,
      district: data.district,
      taluk: data.taluk,
      nearby_landmark: data.nearby_landmark || null,
      police_station: data.police_station || null,
      nearby_court: data.nearby_court || null,
      legal_problem: data.legal_problem_type,
      opponent_district: data.opponent_district || null,
      opponent_taluk: data.opponent_taluk || null,
      message: data.problem_description,
      document_paths: data.document_paths,
      voice_path: data.voice_path || null,
      source_type: "client-registration",
      status: "New",
    });

    if (enqErr) {
      // Fallback if 009/011 extended columns on enquiries haven't been run yet
      const packed = [
        `Ref: ${referenceCode}`,
        `District: ${data.district}, Taluk: ${data.taluk}`,
        data.police_station ? `Police Station: ${data.police_station}` : null,
        data.nearby_court ? `Court: ${data.nearby_court}` : null,
        data.opponent_district ? `Opponent: ${data.opponent_district}` : null,
        `\n${data.problem_description}`,
      ]
        .filter(Boolean)
        .join(" | ");

      const { error: fallbackErr } = await admin.from("enquiries").insert({
        name: data.full_name,
        phone: data.mobile,
        email: normalizedEmail,
        legal_problem: data.legal_problem_type,
        message: packed,
        status: "New",
      });

      if (fallbackErr) {
        await rollbackUser();
        return NextResponse.json({ error: fallbackErr.message }, { status: 400 });
      }
    }
  } else if (data.accountType === "advocate") {
    referenceCode = generateReferenceCode("ADV");
    const { error: advErr } = await admin.from("advocate_registrations").insert({
      user_id: userId,
      registration_code: referenceCode,
      full_name: data.full_name,
      mobile: data.mobile,
      email: normalizedEmail,
      gender: data.gender,
      district: data.district,
      practice_location: data.district,
      enrolment_number: data.enrolment_number,
      enrolment_year: data.enrolment_year,
      specialization: data.specialization,
      years_of_practice: data.years_of_practice,
      practising_court: data.district,
      free_legal_aid_interest: data.free_legal_aid_interest,
      photo_path: data.photo_path || null,
      document_paths: data.document_paths,
      status: "Pending",
    });

    if (advErr) {
      await rollbackUser();
      return NextResponse.json(
        {
          error: advErr.message.includes("column")
            ? "Database migration 011 required: run supabase/upgrade_009_010_all_in_one.sql in Supabase SQL Editor."
            : advErr.message,
        },
        { status: advErr.message.includes("column") ? 503 : 400 }
      );
    }
  } else if (data.accountType === "junior_advocate") {
    referenceCode = generateReferenceCode("JNR");
    const { error: jrErr } = await admin.from("junior_advocate_registrations").insert({
      user_id: userId,
      registration_code: referenceCode,
      full_name: data.full_name,
      age: data.age,
      gender: data.gender,
      mobile: data.mobile,
      email: normalizedEmail,
      enrolment_number: data.enrolment_number,
      enrolment_year: data.enrolment_year,
      currently_practising_at: data.currently_practising_at,
      court_name: data.court_name,
      court_location: data.court_name,
      office_or_individual: data.office_or_individual,
      current_practice_details: `${data.office_or_individual} at ${data.currently_practising_at} (${data.court_name})`,
      native_place: data.native_place,
      district: data.district,
      status: "Pending",
    });

    if (jrErr) {
      await rollbackUser();
      return NextResponse.json(
        {
          error: jrErr.message.includes("column")
            ? "Database migration 011 required: run supabase/upgrade_009_010_all_in_one.sql in Supabase SQL Editor."
            : jrErr.message,
        },
        { status: jrErr.message.includes("column") ? 503 : 400 }
      );
    }
  } else if (data.accountType === "law_student") {
    referenceCode = generateReferenceCode("STU");
    const { error: stuErr } = await admin.from("law_student_registrations").insert({
      user_id: userId,
      registration_code: referenceCode,
      full_name: data.full_name,
      age: data.age,
      gender: data.gender,
      mobile: data.mobile,
      email: normalizedEmail,
      college_name: data.college_name,
      current_year: data.current_year,
      course: data.course,
      percentage: data.percentage ?? null,
      native_district: data.native_district,
      internship_interests: data.internship_interests,
      preferred_internship_type: data.preferred_internship_type,
      career_interest: data.preferred_internship_type,
      resume_path: data.resume_path || null,
      additional_details: data.additional_details || null,
      status: "Pending",
    });

    if (stuErr) {
      await rollbackUser();
      return NextResponse.json(
        {
          error: stuErr.message.includes("column")
            ? "Database migration 011 required: run supabase/upgrade_009_010_all_in_one.sql in Supabase SQL Editor."
            : stuErr.message,
        },
        { status: stuErr.message.includes("column") ? 503 : 400 }
      );
    }
  }

  return NextResponse.json(
    {
      success: true,
      role: data.accountType,
      referenceCode,
      redirectTo: getDashboardPathForRole(data.accountType),
    },
    { status: 201 }
  );
}
