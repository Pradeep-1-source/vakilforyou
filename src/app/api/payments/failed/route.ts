import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { paymentFailedSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json({ ok: false }, { status: 503 });
    }

    const body = await request.json();
    const parsed = paymentFailedSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const { booking_code, razorpay_order_id, reason } = parsed.data;
    const adminClient = createSupabaseAdminClient()!;

    const { data: booking } = await adminClient
      .from("bookings")
      .select("id, payment_status")
      .eq("booking_code", booking_code)
      .maybeSingle();

    if (!booking || booking.payment_status === "Successful") {
      return NextResponse.json({ ok: true });
    }

    await adminClient
      .from("payments")
      .update({
        status: "Failed",
        gateway_response: reason ? { failure_reason: reason } : null,
      })
      .eq("booking_id", booking.id)
      .eq("razorpay_order_id", razorpay_order_id)
      .eq("status", "Pending");

    await adminClient
      .from("bookings")
      .update({
        payment_status: "Failed",
      })
      .eq("id", booking.id)
      .eq("payment_status", "Pending");

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
