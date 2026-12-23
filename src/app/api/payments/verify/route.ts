import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { isRazorpayConfigured, isSupabaseAdminConfigured } from "@/lib/env";
import {
  createBookingConfirmationToken,
  getRazorpayInstance,
  verifyRazorpayPaymentSignature,
} from "@/lib/razorpay";
import { verifyPaymentSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    if (!isSupabaseAdminConfigured() || !isRazorpayConfigured()) {
      return NextResponse.json(
        { error: "Payment verification environment is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = verifyPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid payment payload." },
        { status: 400 }
      );
    }

    const { booking_code, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      parsed.data;

    // 1. Cryptographic signature verification (never trust frontend success blindly)
    const isSignatureValid = verifyRazorpayPaymentSignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!isSignatureValid) {
      return NextResponse.json(
        { error: "Invalid payment signature. Payment could not be verified." },
        { status: 400 }
      );
    }

    const adminClient = createSupabaseAdminClient()!;

    // 2. Look up booking & matching payment order
    const { data: booking } = await adminClient
      .from("bookings")
      .select("id, booking_code, payment_status, booking_status, consultation_fee")
      .eq("booking_code", booking_code)
      .maybeSingle();

    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const { data: existingPayment } = await adminClient
      .from("payments")
      .select("id, status, amount_paise, razorpay_payment_id")
      .eq("booking_id", booking.id)
      .eq("razorpay_order_id", razorpay_order_id)
      .maybeSingle();

    if (!existingPayment) {
      return NextResponse.json(
        { error: "Matching Razorpay order record not found for this booking." },
        { status: 404 }
      );
    }

    // 3. Prevent duplicate payment processing (idempotent response)
    if (existingPayment.status === "Successful") {
      return NextResponse.json({
        success: true,
        already_verified: true,
        booking_code: booking.booking_code,
        confirmation_token: createBookingConfirmationToken(booking.booking_code),
      });
    }

    // Check if razorpay_payment_id was already used elsewhere
    const { data: duplicatePaymentId } = await adminClient
      .from("payments")
      .select("id")
      .eq("razorpay_payment_id", razorpay_payment_id)
      .neq("id", existingPayment.id)
      .maybeSingle();

    if (duplicatePaymentId) {
      return NextResponse.json(
        { error: "Duplicate payment transaction detected." },
        { status: 409 }
      );
    }

    // 4. Fetch payment from Razorpay API to verify captured/authorized status and exact amount
    let paymentMethod: string | null = null;
    let gatewayPayload: Record<string, unknown> | null = null;
    try {
      const razorpay = getRazorpayInstance();
      const rzpPayment = await razorpay.payments.fetch(razorpay_payment_id);

      if (rzpPayment.order_id !== razorpay_order_id) {
        return NextResponse.json(
          { error: "Payment order mismatch." },
          { status: 400 }
        );
      }

      if (Number(rzpPayment.amount) !== existingPayment.amount_paise) {
        return NextResponse.json(
          { error: "Paid amount does not match booking consultation fee." },
          { status: 400 }
        );
      }

      if (rzpPayment.status !== "captured" && rzpPayment.status !== "authorized") {
        return NextResponse.json(
          { error: `Payment status is ${rzpPayment.status}, not completed.` },
          { status: 400 }
        );
      }

      paymentMethod = rzpPayment.method ?? null;
      gatewayPayload = rzpPayment as unknown as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { error: "Unable to confirm payment status with Razorpay gateway." },
        { status: 502 }
      );
    }

    const nowIso = new Date().toISOString();

    // 5. Mark payment Successful and booking Confirmed atomically
    const { error: paymentUpdateError } = await adminClient
      .from("payments")
      .update({
        razorpay_payment_id,
        razorpay_signature,
        payment_method: paymentMethod,
        status: "Successful",
        gateway_response: gatewayPayload,
        verified_at: nowIso,
        transaction_timestamp: nowIso,
      })
      .eq("id", existingPayment.id)
      .eq("status", "Pending");

    if (paymentUpdateError) {
      return NextResponse.json(
        { error: "Failed to record verified payment." },
        { status: 500 }
      );
    }

    const { error: bookingUpdateError } = await adminClient
      .from("bookings")
      .update({
        payment_status: "Successful",
        booking_status:
          booking.booking_status === "Pending Payment"
            ? "Confirmed"
            : booking.booking_status,
      })
      .eq("id", booking.id);

    if (bookingUpdateError) {
      return NextResponse.json(
        { error: "Payment verified, but booking status update failed." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      booking_code: booking.booking_code,
      confirmation_token: createBookingConfirmationToken(booking.booking_code),
    });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error verifying payment." },
      { status: 500 }
    );
  }
}
