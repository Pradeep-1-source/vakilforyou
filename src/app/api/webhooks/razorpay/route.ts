import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";

interface RazorpayWebhookBody {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        method?: string;
        status?: string;
      };
    };
    refund?: {
      entity?: {
        payment_id?: string;
        amount?: number;
      };
    };
  };
}

export async function POST(request: Request) {
  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Supabase admin client not configured." },
        { status: 503 }
      );
    }

    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 400 }
      );
    }

    const eventData = JSON.parse(rawBody) as RazorpayWebhookBody;
    const eventName = eventData.event;
    const adminClient = createSupabaseAdminClient()!;

    if (eventName === "payment.captured" || eventName === "order.paid") {
      const entity = eventData.payload?.payment?.entity;
      const orderId = entity?.order_id;
      const paymentId = entity?.id;

      if (!orderId || !paymentId) {
        return NextResponse.json({ received: true });
      }

      const { data: payment } = await adminClient
        .from("payments")
        .select("id, booking_id, status, amount_paise")
        .eq("razorpay_order_id", orderId)
        .maybeSingle();

      if (!payment || payment.status === "Successful") {
        // Idempotent: already processed
        return NextResponse.json({ received: true });
      }

      if (entity.amount && Number(entity.amount) !== payment.amount_paise) {
        return NextResponse.json({ error: "Amount mismatch." }, { status: 400 });
      }

      const nowIso = new Date().toISOString();

      await adminClient
        .from("payments")
        .update({
          razorpay_payment_id: paymentId,
          payment_method: entity.method ?? null,
          status: "Successful",
          gateway_response: eventData as unknown as Record<string, unknown>,
          verified_at: nowIso,
          transaction_timestamp: nowIso,
        })
        .eq("id", payment.id)
        .neq("status", "Successful");

      await adminClient
        .from("bookings")
        .update({
          payment_status: "Successful",
          booking_status: "Confirmed",
        })
        .eq("id", payment.booking_id)
        .eq("booking_status", "Pending Payment");
    } else if (eventName === "payment.failed") {
      const entity = eventData.payload?.payment?.entity;
      const orderId = entity?.order_id;
      if (orderId) {
        const { data: payment } = await adminClient
          .from("payments")
          .select("id, booking_id, status")
          .eq("razorpay_order_id", orderId)
          .maybeSingle();

        if (payment && payment.status === "Pending") {
          await adminClient
            .from("payments")
            .update({
              status: "Failed",
              gateway_response: eventData as unknown as Record<string, unknown>,
            })
            .eq("id", payment.id)
            .eq("status", "Pending");

          await adminClient
            .from("bookings")
            .update({ payment_status: "Failed" })
            .eq("id", payment.booking_id)
            .eq("payment_status", "Pending");
        }
      }
    } else if (
      eventName === "refund.processed" ||
      eventName === "refund.created"
    ) {
      const refundPaymentId = eventData.payload?.refund?.entity?.payment_id;
      if (refundPaymentId) {
        const { data: payment } = await adminClient
          .from("payments")
          .select("id, booking_id")
          .eq("razorpay_payment_id", refundPaymentId)
          .maybeSingle();

        if (payment) {
          await adminClient
            .from("payments")
            .update({
              status: "Refunded",
              gateway_response: eventData as unknown as Record<string, unknown>,
            })
            .eq("id", payment.id);

          await adminClient
            .from("bookings")
            .update({
              payment_status: "Refunded",
              booking_status: "Cancelled",
            })
            .eq("id", payment.booking_id);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json(
      { error: "Webhook processing error." },
      { status: 500 }
    );
  }
}
