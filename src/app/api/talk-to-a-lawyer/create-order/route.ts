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
import {
  FIXED_CONSULTATION_FEE_INR,
  FIXED_CONSULTATION_FEE_PAISE,
  TALK_TO_LAWYER_CATEGORIES,
} from "@/lib/talk-to-lawyer-constants";

const talkToLawyerOrderSchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your full name").max(120),
  mobile_number: z
    .string()
    .trim()
    .regex(/^[+]?[0-9\s-]{8,18}$/, "Please enter a valid 10-digit mobile number"),
  legal_category: z.enum(TALK_TO_LAWYER_CATEGORIES),
  preferred_language: z.string().trim().min(2, "Please select preferred language").max(60),
  whatsapp_consent: z.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Database service is not configured. Please check Supabase environment variables." },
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
    const adminClient = createSupabaseAdminClient()!;
    const serverClient = await createSupabaseServerClient();
    const authUser = serverClient ? (await serverClient.auth.getUser()).data.user : null;

    const cleanDigits = input.mobile_number.replace(/\D/g, "").slice(-10) || "0000000000";
    const resolvedEmail =
      authUser?.email || `consultation-${cleanDigits}@vakilforyou.in`;
    const enquiryCode = generateReferenceCode("TTL");

    // 1. Save consultation enquiry record in Supabase (graceful fallback if 009 columns aren't applied yet)
    const enquiryMessage = `Talk to a Lawyer (₹${FIXED_CONSULTATION_FEE_INR} Fixed Consultation) | Language: ${input.preferred_language} | WhatsApp Updates: ${
      input.whatsapp_consent ? "Yes" : "No"
    } | Ref: ${enquiryCode}`;

    const { error: enqErr } = await adminClient.from("enquiries").insert({
      name: input.full_name,
      phone: input.mobile_number,
      email: resolvedEmail,
      legal_problem: input.legal_category,
      message: enquiryMessage,
      status: "New",
      enquiry_code: enquiryCode,
      source_type: "talk-to-lawyer",
    });

    if (enqErr) {
      // Fallback insert using core 001 columns only
      await adminClient.from("enquiries").insert({
        name: input.full_name,
        phone: input.mobile_number,
        email: resolvedEmail,
        legal_problem: input.legal_category,
        message: enquiryMessage,
        status: "New",
      });
    }

    // 2. Verify Razorpay configuration before order creation (never fake payment success)
    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        {
          enquiry_saved: true,
          enquiry_code: enquiryCode,
          error:
            "Your consultation request was saved (Ref: " +
            enquiryCode +
            "), however Razorpay payment keys (NEXT_PUBLIC_RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured yet to complete the ₹99 online payment.",
        },
        { status: 503 }
      );
    }

    // Optionally resolve matching service_category_id from Supabase
    const { data: matchedCat } = await adminClient
      .from("service_categories")
      .select("id")
      .ilike("name", `%${input.legal_category.split(" ")[0]}%`)
      .eq("is_active", true)
      .limit(1)
      .maybeSingle();

    const bookingCode = generateBookingCode();

    // 3. Create authoritative ₹99 booking row in Pending state
    const { data: booking, error: bookingError } = await adminClient
      .from("bookings")
      .insert({
        booking_code: bookingCode,
        user_id: authUser?.id ?? null,
        service_category_id: matchedCat?.id ?? null,
        legal_problem_title: `${input.legal_category} (Online Consultation)`,
        customer_name: input.full_name,
        customer_phone: input.mobile_number,
        customer_email: resolvedEmail,
        state: "India",
        city: "Online Consultation",
        preferred_language: input.preferred_language,
        problem_description: enquiryMessage,
        consultation_mode: "Phone / Video Call",
        consultation_fee: FIXED_CONSULTATION_FEE_INR,
        payment_status: "Pending",
        booking_status: "Pending Payment",
        admin_notes: `Talk-to-Lawyer ₹99 flow • Enquiry Ref: ${enquiryCode} • WhatsApp Consent: ${
          input.whatsapp_consent ? "Yes" : "No"
        }`,
      })
      .select("id, booking_code")
      .single();

    if (bookingError || !booking) {
      return NextResponse.json(
        { error: "Unable to initialize consultation booking. Please try again." },
        { status: 500 }
      );
    }

    // 4. Create fixed ₹99 (9900 paise) Razorpay order on server
    const razorpay = getRazorpayInstance();
    let order: { id: string; amount: number; currency: string };
    try {
      const rzpOrder = await razorpay.orders.create({
        amount: FIXED_CONSULTATION_FEE_PAISE,
        currency: "INR",
        receipt: bookingCode,
        notes: {
          booking_id: booking.id,
          booking_code: bookingCode,
          enquiry_code: enquiryCode,
          category: input.legal_category,
          consultation_fee: String(FIXED_CONSULTATION_FEE_INR),
        },
      });
      order = {
        id: rzpOrder.id,
        amount: Number(rzpOrder.amount),
        currency: rzpOrder.currency,
      };
    } catch {
      await adminClient.from("bookings").delete().eq("id", booking.id);
      return NextResponse.json(
        { error: "Failed to initiate Razorpay ₹99 order. Please check Razorpay keys." },
        { status: 502 }
      );
    }

    // 5. Store pending payment row
    const { error: paymentErr } = await adminClient.from("payments").insert({
      booking_id: booking.id,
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

    const confirmationToken = createBookingConfirmationToken(bookingCode);

    return NextResponse.json(
      {
        enquiry_code: enquiryCode,
        booking_id: booking.id,
        booking_code: bookingCode,
        confirmation_token: confirmationToken,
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
      { error: "Unexpected error creating consultation payment order." },
      { status: 500 }
    );
  }
}
