import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { generateBookingCode } from "@/lib/razorpay";
import { FIXED_CONSULTATION_FEE_INR } from "@/lib/talk-to-lawyer-constants";

const indicatePaymentSchema = z.object({
  booking_code: z.string().trim().min(4).max(64).optional(),
  full_name: z.string().trim().min(2).max(120).optional(),
  mobile_number: z.string().trim().min(8).max(20).optional(),
  email: z.string().trim().email().optional(),
  legal_category: z.string().trim().min(2).max(160).optional(),
  preferred_language: z.string().trim().max(60).optional(),
  state: z.string().trim().max(100).optional(),
  city: z.string().trim().max(100).optional(),
  problem_description: z.string().trim().max(4000).optional(),
  evidence_paths: z.array(z.string()).max(8).optional().default([]),
  voice_path: z.string().max(400).nullable().optional(),
  indication_note: z.string().trim().max(500).optional(),
});

export async function POST(request: Request) {
  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Database service is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = indicatePaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid payment indication data." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const adminClient = createSupabaseAdminClient()!;
    const serverClient = await createSupabaseServerClient();
    const authUser = serverClient ? (await serverClient.auth.getUser()).data.user : null;

    // Fetch configured Admin WhatsApp number from website_settings
    const { data: settingsRow } = await adminClient
      .from("website_settings")
      .select("whatsapp_number, contact_phone")
      .eq("site_key", "main")
      .maybeSingle();

    const rawWa = (
      settingsRow?.whatsapp_number ||
      settingsRow?.contact_phone ||
      ""
    ).replace(/\D/g, "");

    if (!rawWa) {
      return NextResponse.json(
        { error: "Admin WhatsApp number is not configured in Website Settings." },
        { status: 503 }
      );
    }

    const whatsappDigits = rawWa.length === 10 ? `91${rawWa}` : rawWa;
    let finalBookingCode = input.booking_code;
    const nowIso = new Date().toISOString();

    if (finalBookingCode) {
      const { data: existing } = await adminClient
        .from("bookings")
        .select("id, booking_code, payment_status")
        .eq("booking_code", finalBookingCode)
        .maybeSingle();

      if (!existing) {
        return NextResponse.json({ error: "Booking not found." }, { status: 404 });
      }

      if (existing.payment_status === "Successful") {
        return NextResponse.json(
          { error: "This booking payment is already verified." },
          { status: 400 }
        );
      }

      const { error: updErr } = await adminClient
        .from("bookings")
        .update({
          payment_status: "Payment Pending Verification",
          payment_indication_submitted_at: nowIso,
          payment_indication_note:
            input.indication_note || "User indicated ₹99 payment completed via website",
        })
        .eq("id", existing.id);

      if (updErr) {
        // Fallback if migration 012 hasn't updated CHECK constraint yet
        return NextResponse.json(
          {
            error: updErr.message.includes("bookings_payment_status_check") || updErr.message.includes("column")
              ? "Database migration 012 required: run supabase/migrations/012_complete_improvements.sql in Supabase SQL Editor."
              : updErr.message,
          },
          { status: updErr.message.includes("check") ? 503 : 400 }
        );
      }
    } else {
      if (!input.full_name || !input.mobile_number || !input.legal_category) {
        return NextResponse.json(
          { error: "Full name, mobile number, and legal category are required." },
          { status: 400 }
        );
      }

      finalBookingCode = generateBookingCode();
      const digits = input.mobile_number.replace(/\D/g, "").slice(-10) || "0000000000";
      const resolvedEmail =
        input.email || authUser?.email || `consultation-${digits}@vakilforyou.in`;

      const { error: insErr } = await adminClient.from("bookings").insert({
        booking_code: finalBookingCode,
        user_id: authUser?.id ?? null,
        legal_problem_title: `${input.legal_category} (Online Consultation)`,
        customer_name: input.full_name,
        customer_phone: input.mobile_number,
        customer_email: resolvedEmail,
        state: input.state || "India",
        city: input.city || "Online Consultation",
        preferred_language: input.preferred_language || "English",
        problem_description:
          input.problem_description ||
          `Online ₹99 Consultation Indication | Category: ${input.legal_category}${
            input.indication_note ? ` | Ref: ${input.indication_note}` : ""
          }`,
        evidence_paths: input.evidence_paths,
        voice_path: input.voice_path ?? null,
        consultation_mode: "Phone / Video Call",
        consultation_fee: FIXED_CONSULTATION_FEE_INR,
        payment_status: "Payment Pending Verification",
        booking_status: "Pending Payment",
        payment_indication_submitted_at: nowIso,
        payment_indication_note:
          input.indication_note || "User indicated ₹99 payment completed via website",
      });

      if (insErr) {
        return NextResponse.json(
          {
            error:
              insErr.message.includes("bookings_payment_status_check") ||
              insErr.message.includes("column")
                ? "Database migration 012 required: run supabase/migrations/012_complete_improvements.sql in Supabase SQL Editor."
                : insErr.message,
          },
          { status: 503 }
        );
      }
    }

    const waText = `Hello, I have booked a consultation on Vakil For You. I have completed the payment of ₹${FIXED_CONSULTATION_FEE_INR}. Please verify my payment and confirm my booking. My booking details: ${finalBookingCode}.`;
    const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(waText)}`;

    return NextResponse.json(
      {
        success: true,
        booking_code: finalBookingCode,
        payment_status: "Payment Pending Verification",
        whatsapp_url: whatsappUrl,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to record payment indication." },
      { status: 500 }
    );
  }
}
