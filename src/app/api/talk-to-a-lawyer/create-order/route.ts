import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { isRazorpayConfigured, isSupabaseAdminConfigured } from "@/lib/env";
import {
  createBookingConfirmationToken,
  generateBookingCode,
  getRazorpayInstance,
} from "@/lib/razorpay";
import { generateReferenceCode } from "@/lib/upgrade-validations";
import { sendEnquiryNotificationEmails } from "@/lib/email";
import {
  FIXED_CONSULTATION_FEE_INR,
  FIXED_CONSULTATION_FEE_PAISE,
  normalizeIndianMobile,
  TALK_TO_LAWYER_CATEGORIES,
} from "@/lib/talk-to-lawyer-constants";

const talkToLawyerOrderSchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your full name").max(120),
  mobile_number: z
    .string()
    .trim()
    .refine((v) => normalizeIndianMobile(v) !== null, {
      message: "Please enter a valid 10-digit Indian mobile number",
    }),
  email: z.string().trim().email("Please enter a valid email address").max(180),
  legal_category: z.enum(TALK_TO_LAWYER_CATEGORIES),
  other_problem_details: z.string().trim().max(300).optional().default(""),
  problem_description: z
    .string()
    .trim()
    .min(10, "Please describe your legal issue in at least 10 characters")
    .max(4000),
  preferred_language: z.string().trim().min(2, "Please select preferred language").max(60),
  whatsapp_consent: z.boolean().default(true),
  evidence_paths: z.array(z.string()).max(8).optional().default([]),
  voice_path: z.string().max(400).nullable().optional(),
  existing_booking_code: z.string().trim().max(64).optional(),
  action: z.enum(["prepare", "razorpay"]).optional().default("prepare"),
});

export async function POST(request: Request) {
  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        {
          error:
            "Database service is not configured. Please check Supabase environment variables.",
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = talkToLawyerOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid consultation details." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    if (
      input.legal_category === "Other Legal Problems" &&
      input.other_problem_details.trim().length < 3
    ) {
      return NextResponse.json(
        { error: "Please specify your legal problem category or topic." },
        { status: 400 }
      );
    }

    const adminClient = createSupabaseAdminClient()!;
    const serverClient = await createSupabaseServerClient();
    const authUser = serverClient ? (await serverClient.auth.getUser()).data.user : null;

    const normalizedMobile = normalizeIndianMobile(input.mobile_number)!;
    const categoryDisplay =
      input.legal_category === "Other Legal Problems" && input.other_problem_details.trim()
        ? `${input.legal_category}: ${input.other_problem_details.trim()}`
        : input.legal_category;

    const nowIso = new Date().toISOString();
    let bookingId: string | null = null;
    let bookingCode = input.existing_booking_code?.trim() || "";
    let enquiryCode = "";

    // Reuse existing pending booking if user retries payment/summary to prevent duplicates
    if (bookingCode) {
      const { data: existing } = await adminClient
        .from("bookings")
        .select("id, booking_code, payment_status, admin_notes")
        .eq("booking_code", bookingCode)
        .maybeSingle();

      if (existing) {
        if (existing.payment_status === "Successful") {
          return NextResponse.json(
            { error: "This consultation booking has already been paid and confirmed." },
            { status: 400 }
          );
        }
        bookingId = existing.id;
        const match = existing.admin_notes?.match(/Enquiry Ref:\s*(TTL-[A-Z0-9-]+)/i);
        if (match) enquiryCode = match[1];
      } else {
        bookingCode = "";
      }
    }

    if (!bookingId) {
      enquiryCode = generateReferenceCode("TTL");
      bookingCode = generateBookingCode();

      const enquiryMessage = `${input.problem_description}\n\n[Talk to a Lawyer ₹${FIXED_CONSULTATION_FEE_INR} | Category: ${categoryDisplay} | Language: ${input.preferred_language} | WhatsApp Updates: ${
        input.whatsapp_consent ? "Yes" : "No"
      } | Ref: ${enquiryCode}]`;

      // 1. Save consultation enquiry record once
      const { error: enqErr } = await adminClient.from("enquiries").insert({
        name: input.full_name,
        phone: normalizedMobile,
        email: input.email,
        legal_problem: categoryDisplay,
        message: enquiryMessage,
        status: "New",
        enquiry_code: enquiryCode,
        document_paths: input.evidence_paths,
        voice_path: input.voice_path ?? null,
        source_type: "talk-to-lawyer",
      });

      if (enqErr) {
        await adminClient.from("enquiries").insert({
          name: input.full_name,
          phone: normalizedMobile,
          email: input.email,
          legal_problem: categoryDisplay,
          message: enquiryMessage,
          status: "New",
        });
      }

      // Send enquiry email notifications asynchronously without failing booking flow
      const { data: ws } = await adminClient
        .from("website_settings")
        .select("contact_email")
        .eq("site_key", "main")
        .maybeSingle();

      await sendEnquiryNotificationEmails({
        enquiryId: enquiryCode,
        userName: input.full_name,
        userEmail: input.email,
        mobileNumber: normalizedMobile,
        category: categoryDisplay,
        description: input.problem_description,
        submittedAtIso: nowIso,
        adminEmailFallback: ws?.contact_email ?? null,
      }).catch(() => {});

      // Resolve optional service_category_id from Supabase
      const { data: matchedCat } = await adminClient
        .from("service_categories")
        .select("id")
        .ilike("name", `%${input.legal_category.split(" ")[0]}%`)
        .eq("is_active", true)
        .limit(1)
        .maybeSingle();

      // 2. Create authoritative ₹99 booking row in Pending Payment state
      const baseBookingInsert = {
        booking_code: bookingCode,
        user_id: authUser?.id ?? null,
        service_category_id: matchedCat?.id ?? null,
        legal_problem_title: `${categoryDisplay} (₹${FIXED_CONSULTATION_FEE_INR} Consultation)`,
        customer_name: input.full_name,
        customer_phone: normalizedMobile,
        customer_email: input.email,
        state: "India",
        city: "Online Consultation",
        preferred_language: input.preferred_language,
        problem_description: input.problem_description,
        consultation_mode: "Phone / Video Call",
        consultation_fee: FIXED_CONSULTATION_FEE_INR,
        payment_status: "Pending",
        booking_status: "Pending Payment",
        admin_notes: `Talk-to-Lawyer ₹${FIXED_CONSULTATION_FEE_INR} flow • Enquiry Ref: ${enquiryCode} • WhatsApp Consent: ${
          input.whatsapp_consent ? "Yes" : "No"
        }`,
      };

      let { data: booking, error: bookingError } = await adminClient
        .from("bookings")
        .insert({
          ...baseBookingInsert,
          evidence_paths: input.evidence_paths,
          voice_path: input.voice_path ?? null,
        })
        .select("id, booking_code")
        .single();

      if (
        bookingError &&
        bookingError.message.toLowerCase().includes("column") &&
        (bookingError.message.includes("evidence_paths") ||
          bookingError.message.includes("voice_path"))
      ) {
        const retry = await adminClient
          .from("bookings")
          .insert(baseBookingInsert)
          .select("id, booking_code")
          .single();
        booking = retry.data;
        bookingError = retry.error;
      }

      if (bookingError || !booking) {
        return NextResponse.json(
          { error: "Unable to initialize consultation booking. Please try again." },
          { status: 500 }
        );
      }

      bookingId = booking.id;
    }

    const confirmationToken = createBookingConfirmationToken(bookingCode);
    const razorpayAvailable = isRazorpayConfigured();

    // If only preparing the ₹99 payment summary (or Razorpay keys aren't set yet), return summary cleanly
    if (input.action === "prepare" || !razorpayAvailable) {
      return NextResponse.json(
        {
          enquiry_code: enquiryCode,
          booking_id: bookingId,
          booking_code: bookingCode,
          confirmation_token: confirmationToken,
          amount_paise: FIXED_CONSULTATION_FEE_PAISE,
          amount_inr: FIXED_CONSULTATION_FEE_INR,
          currency: "INR",
          razorpay_configured: razorpayAvailable,
        },
        { status: 201 }
      );
    }

    // 3. Create fixed ₹99 (9900 paise) Razorpay order on server
    const razorpay = getRazorpayInstance();
    let order: { id: string; amount: number; currency: string };
    try {
      const rzpOrder = await razorpay.orders.create({
        amount: FIXED_CONSULTATION_FEE_PAISE,
        currency: "INR",
        receipt: bookingCode,
        notes: {
          booking_id: bookingId,
          booking_code: bookingCode,
          enquiry_code: enquiryCode,
          category: categoryDisplay,
          consultation_fee: String(FIXED_CONSULTATION_FEE_INR),
        },
      });
      order = {
        id: rzpOrder.id,
        amount: Number(rzpOrder.amount),
        currency: rzpOrder.currency,
      };
    } catch {
      return NextResponse.json(
        {
          booking_code: bookingCode,
          razorpay_configured: false,
          error:
            "Unable to initialize online Razorpay order with current credentials. You can still submit a Payment Indication below or notify Admin on WhatsApp.",
        },
        { status: 502 }
      );
    }

    // 4. Record pending payment attempt
    const { error: paymentErr } = await adminClient.from("payments").insert({
      booking_id: bookingId,
      razorpay_order_id: order.id,
      amount: FIXED_CONSULTATION_FEE_INR,
      amount_paise: order.amount,
      currency: order.currency,
      status: "Pending",
    });

    if (paymentErr) {
      return NextResponse.json(
        { error: "Failed to initialize payment record." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        enquiry_code: enquiryCode,
        booking_id: bookingId,
        booking_code: bookingCode,
        confirmation_token: confirmationToken,
        razorpay_configured: true,
        order_id: order.id,
        amount_paise: FIXED_CONSULTATION_FEE_PAISE,
        amount_inr: FIXED_CONSULTATION_FEE_INR,
        currency: order.currency,
        key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unexpected error preparing consultation booking." },
      { status: 500 }
    );
  }
}
