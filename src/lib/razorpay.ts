import crypto from "node:crypto";
import Razorpay from "razorpay";
import { getBookingTokenSecret, isRazorpayConfigured } from "@/lib/env";

export function getRazorpayInstance(): Razorpay {
  if (!isRazorpayConfigured()) {
    throw new Error(
      "Razorpay keys are not configured. Set NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
    );
  }

  return new Razorpay({
    key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });
}

function timingSafeHexEqual(expectedHex: string, actualHex: string): boolean {
  if (!expectedHex || !actualHex || expectedHex.length !== actualHex.length) {
    return false;
  }
  const expectedBuf = Buffer.from(expectedHex, "utf8");
  const actualBuf = Buffer.from(actualHex, "utf8");
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyRazorpayPaymentSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");

  return timingSafeHexEqual(expected, params.signature);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  receivedSignature: string | null
): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret || !receivedSignature) return false;

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  return timingSafeHexEqual(expected, receivedSignature);
}

export function createBookingConfirmationToken(bookingCode: string): string {
  const secret = getBookingTokenSecret();
  return crypto
    .createHmac("sha256", secret)
    .update(`booking:${bookingCode}`)
    .digest("hex");
}

export function verifyBookingConfirmationToken(
  bookingCode: string,
  token: string | null | undefined
): boolean {
  if (!token) return false;
  const expected = createBookingConfirmationToken(bookingCode);
  return timingSafeHexEqual(expected, token);
}

export function generateBookingCode(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `VFY-${datePart}-${randomPart}`;
}
