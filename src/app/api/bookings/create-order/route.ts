import { NextResponse } from "next/server";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { isRazorpayConfigured, isSupabaseAdminConfigured } from "@/lib/env";
import {
  createBookingConfirmationToken,
  generateBookingCode,
  getRazorpayInstance,
} from "@/lib/razorpay";
import { createBookingOrderSchema } from "@/lib/validations";
import { FIXED_CONSULTATION_FEE_INR } from "@/lib/talk-to-lawyer-constants";

export async function POST(request: Request) {
  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase server credentials are not configured. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY.",
        },
        { status: 503 }
      );
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        {
          error:
            "Razorpay keys are not configured. Set NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in your environment variables.",
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = createBookingOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid booking payload.",
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const adminClient = createSupabaseAdminClient()!;
    const serverClient = await createSupabaseServerClient();
    const authUser = serverClient ? (await serverClient.auth.getUser()).data.user : null;

    // 1. Validate category exists and is active
    const { data: category, error: catError } = await adminClient
      .from("service_categories")
      .select("id, name, is_active")
      .eq("id", input.service_category_id)
      .eq("is_active", true)
      .maybeSingle();

    if (catError || !category) {
      return NextResponse.json(
        { error: "Selected legal category is unavailable." },
        { status: 400 }
      );
    }

    // 2. Enforce fixed consultation fee (₹99) on the server for all categories
    const authoritativeFee = FIXED_CONSULTATION_FEE_INR;
    let resolvedServiceId: string | null = null;
    let resolvedProblemTitle = input.legal_problem_title;

    if (input.service_id) {
      const { data: service } = await adminClient
        .from("services")
        .select("id, title, is_active")
        .eq("id", input.service_id)
        .eq("is_active", true)
        .maybeSingle();

      if (!service) {
        return NextResponse.json(
          { error: "Selected legal service is unavailable." },
          { status: 400 }
        );
      }

      resolvedServiceId = service.id;
      resolvedProblemTitle = service.title;
    }

    let resolvedLawyerId: string | null = null;
    if (input.lawyer_id) {
      const { data: lawyer } = await adminClient
        .from("lawyers")
        .select("id, full_name, is_active, availability_status")
        .eq("id", input.lawyer_id)
        .eq("is_active", true)
        .maybeSingle();

      if (!lawyer) {
        return NextResponse.json(
          { error: "Selected lawyer profile is currently unavailable." },
          { status: 400 }
        );
      }

      if (lawyer.availability_status === "Unavailable") {
        return NextResponse.json(
          { error: `${lawyer.full_name} is currently unavailable for new bookings.` },
          { status: 400 }
        );
      }

      resolvedLawyerId = lawyer.id;
    }

    const finalFee = authoritativeFee;
    if (!Number.isFinite(finalFee) || finalFee <= 0) {
      return NextResponse.json(
        { error: "Consultation fee must be greater than zero for online payment." },
        { status: 400 }
      );
    }

    const bookingCode = generateBookingCode();
    const amountPaise = Math.round(finalFee * 100);

    // 3. Create booking in Pending state
    const baseInsert = {
      booking_code: bookingCode,
      user_id: authUser?.id ?? null,
      service_category_id: category.id,
      service_id: resolvedServiceId,
      lawyer_id: resolvedLawyerId,
      legal_problem_title: resolvedProblemTitle,
      customer_name: input.customer_name,
      customer_phone: input.customer_phone,
      customer_email: input.customer_email,
      country: input.country || "India",
      state: input.state,
      city: input.city,
      preferred_language: input.preferred_language,
      problem_description: input.problem_description,
      preferred_date: input.preferred_date || null,
      preferred_slot: input.preferred_slot || null,
      consultation_mode: input.consultation_mode || "Phone / Video Call",
      consultation_fee: finalFee,
      payment_status: "Pending",
      booking_status: "Pending Payment",
    };

    let { data: booking, error: bookingError } = await adminClient
      .from("bookings")
      .insert({
        ...baseInsert,
        evidence_paths: input.evidence_paths ?? [],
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
        .insert(baseInsert)
        .select("id, booking_code")
        .single();
      booking = retry.data;
      bookingError = retry.error;
    }

    if (bookingError || !booking) {
      return NextResponse.json(
        { error: "Unable to create booking record. Please try again." },
        { status: 500 }
      );
    }

    // 4. Create Razorpay Order securely on server
    const razorpay = getRazorpayInstance();
    let order: { id: string; amount: number; currency: string };
    try {
      const rzpOrder = await razorpay.orders.create({
        amount: amountPaise,
        currency: "INR",
        receipt: bookingCode,
        notes: {
          booking_id: booking.id,
          booking_code: bookingCode,
          service: resolvedProblemTitle,
        },
      });
      order = {
        id: rzpOrder.id,
        amount: Number(rzpOrder.amount),
        currency: rzpOrder.currency,
      };
    } catch {
      // Clean up orphaned pending booking if order creation fails
      await adminClient.from("bookings").delete().eq("id", booking.id);
      return NextResponse.json(
        { error: "Failed to initiate Razorpay payment order. Please check Razorpay credentials." },
        { status: 502 }
      );
    }

    // 5. Store pending payment row
    const { error: paymentInsertError } = await adminClient.from("payments").insert({
      booking_id: booking.id,
      razorpay_order_id: order.id,
      amount: authoritativeFee,
      amount_paise: order.amount,
      currency: order.currency,
      status: "Pending",
    });

    if (paymentInsertError) {
      return NextResponse.json(
        { error: "Failed to record payment initialization." },
        { status: 500 }
      );
    }

    const confirmationToken = createBookingConfirmationToken(bookingCode);

    return NextResponse.json(
      {
        booking_id: booking.id,
        booking_code: bookingCode,
        confirmation_token: confirmationToken,
        order_id: order.id,
        amount_paise: order.amount,
        amount_inr: authoritativeFee,
        currency: order.currency,
        key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unexpected error creating consultation order." },
      { status: 500 }
    );
  }
}
