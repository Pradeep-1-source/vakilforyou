import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient, createSupabasePublicClient } from "@/lib/supabase/server";
import { getAppUrl, isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/env";
import { sendPasswordResetLinkEmail } from "@/lib/email";

const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(180),
});

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Authentication service is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid email address." },
        { status: 400 }
      );
    }

    const normalizedEmail = parsed.data.email.toLowerCase();
    const headerOrigin =
      request.headers.get("origin") ||
      (request.headers.get("host")
        ? `${request.headers.get("x-forwarded-proto") || "https"}://${request.headers.get("host")}`
        : getAppUrl());
    const redirectTo = `${headerOrigin.replace(/\/$/, "")}/reset-password`;

    const publicClient = createSupabasePublicClient()!;
    const { error: resetError } = await publicClient.auth.resetPasswordForEmail(
      normalizedEmail,
      { redirectTo }
    );

    if (!resetError) {
      return NextResponse.json({
        success: true,
        message: "If an account exists for that email, a password reset link has been sent.",
      });
    }

    // Handle Supabase built-in mailer rejecting unverified custom domains (e.g. admin@vakilforyou.com)
    const errCode = (resetError as { code?: string }).code || "";
    const isCustomDomainReject =
      errCode === "email_address_invalid" ||
      resetError.message.toLowerCase().includes("invalid");

    if (!isCustomDomainReject || !isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: resetError.message },
        { status: 400 }
      );
    }

    const adminClient = createSupabaseAdminClient()!;
    const { data: linkData, error: linkErr } =
      await adminClient.auth.admin.generateLink({
        type: "recovery",
        email: normalizedEmail,
        options: { redirectTo },
      });

    if (linkErr) {
      const msg = linkErr.message.toLowerCase();
      if (msg.includes("not found") || msg.includes("unable to find user")) {
        return NextResponse.json({
          success: true,
          message: "If an account exists for that email, a password reset link has been sent.",
        });
      }
      return NextResponse.json({ error: linkErr.message }, { status: 400 });
    }

    const actionLink = linkData?.properties?.action_link;
    if (!actionLink) {
      return NextResponse.json(
        { error: "Unable to generate password reset link." },
        { status: 500 }
      );
    }

    const emailResult = await sendPasswordResetLinkEmail({
      toEmail: normalizedEmail,
      resetUrl: actionLink,
    });

    if (!emailResult.configured) {
      return NextResponse.json(
        {
          error:
            "Supabase's default mailer requires custom SMTP for custom domain emails (like admin@vakilforyou.com), and RESEND_API_KEY / SMTP_* is not configured yet in environment variables.",
        },
        { status: 503 }
      );
    }

    if (!emailResult.sent) {
      return NextResponse.json(
        {
          error:
            emailResult.error ||
            "Failed to deliver password reset email via configured mail provider.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Password reset link has been sent to your email address.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process password reset request." },
      { status: 500 }
    );
  }
}
