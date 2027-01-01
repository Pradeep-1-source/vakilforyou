import nodemailer from "nodemailer";

export interface EnquiryEmailPayload {
  enquiryId: string;
  userName: string;
  userEmail: string;
  mobileNumber: string;
  category: string;
  description: string;
  submittedAtIso: string;
  adminEmailFallback?: string | null;
}

export interface EmailDispatchResult {
  configured: boolean;
  userEmailSent: boolean;
  adminEmailSent: boolean;
  error?: string;
}

function formatISTDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "medium",
    }) + " IST";
  } catch {
    return iso;
  }
}

async function sendViaResend(params: {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: params.from,
      to: [params.to],
      subject: params.subject,
      text: params.text,
      html: params.html,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend API error (${res.status}): ${body.slice(0, 180)}`);
  }
}

export async function sendEnquiryNotificationEmails(
  payload: EnquiryEmailPayload
): Promise<EmailDispatchResult> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpPort = Number(process.env.SMTP_PORT || "587");
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const fromEmail =
    process.env.SMTP_FROM?.trim() || smtpUser || "VakilforYou <noreply@vakilforyou.com>";
  const adminEmail =
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() ||
    payload.adminEmailFallback?.trim() ||
    "";

  const hasResend = Boolean(resendKey);
  const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass);

  if (!hasResend && !hasSmtp) {
    return {
      configured: false,
      userEmailSent: false,
      adminEmailSent: false,
      error:
        "Email service is not configured. Set RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS and ADMIN_NOTIFICATION_EMAIL in environment variables.",
    };
  }

  const submittedIST = formatISTDateTime(payload.submittedAtIso);

  const userSubject = "Your Enquiry Has Been Received – Vakil For You";
  const userText = [
    `Dear ${payload.userName},`,
    "",
    "Thank you for contacting Vakil For You. Your enquiry has been successfully submitted. Our team will review your request and contact you shortly.",
    "",
    `Enquiry ID: ${payload.enquiryId}`,
    `Category: ${payload.category}`,
    `Submitted At: ${submittedIST}`,
    "",
    "Regards,",
    "Vakil For You Team",
  ].join("\n");

  const userHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:12px;">
      <h2 style="color:#092B50;margin-top:0;">Vakil For You</h2>
      <p>Dear <strong>${escapeHtml(payload.userName)}</strong>,</p>
      <p>Thank you for contacting Vakil For You. Your enquiry has been successfully submitted. Our team will review your request and contact you shortly.</p>
      <div style="background:#F7FAFF;padding:12px 16px;border-radius:8px;margin:16px 0;font-size:13px;">
        <p style="margin:4px 0;"><strong>Enquiry ID:</strong> ${escapeHtml(payload.enquiryId)}</p>
        <p style="margin:4px 0;"><strong>Category:</strong> ${escapeHtml(payload.category)}</p>
        <p style="margin:4px 0;"><strong>Submitted:</strong> ${escapeHtml(submittedIST)}</p>
      </div>
      <p style="font-size:12px;color:#6b7280;">Confidentiality Notice: Your details are handled securely.</p>
    </div>
  `;

  const adminSubject = "New Enquiry Received – Vakil For You";
  const adminText = [
    "New Enquiry Received on Vakil For You",
    "----------------------------------------",
    `Enquiry ID: ${payload.enquiryId}`,
    `User Name: ${payload.userName}`,
    `Email: ${payload.userEmail}`,
    `Mobile Number: ${payload.mobileNumber}`,
    `Enquiry Category: ${payload.category}`,
    `Submission Date & Time: ${submittedIST}`,
    "",
    "Enquiry Description:",
    payload.description,
  ].join("\n");

  const adminHtml = `
    <div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:12px;">
      <h2 style="color:#092B50;margin-top:0;">New Enquiry Received – Vakil For You</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:6px 0;font-weight:bold;">Enquiry ID:</td><td>${escapeHtml(payload.enquiryId)}</td></tr>
        <tr><td style="padding:6px 0;font-weight:bold;">User Name:</td><td>${escapeHtml(payload.userName)}</td></tr>
        <tr><td style="padding:6px 0;font-weight:bold;">Email:</td><td>${escapeHtml(payload.userEmail)}</td></tr>
        <tr><td style="padding:6px 0;font-weight:bold;">Mobile Number:</td><td>${escapeHtml(payload.mobileNumber)}</td></tr>
        <tr><td style="padding:6px 0;font-weight:bold;">Enquiry Category:</td><td>${escapeHtml(payload.category)}</td></tr>
        <tr><td style="padding:6px 0;font-weight:bold;">Date &amp; Time:</td><td>${escapeHtml(submittedIST)}</td></tr>
      </table>
      <div style="margin-top:16px;padding:12px;background:#F8F8F8;border-radius:8px;">
        <strong>Enquiry Description:</strong>
        <p style="white-space:pre-wrap;margin:6px 0 0 0;">${escapeHtml(payload.description)}</p>
      </div>
    </div>
  `;

  let userEmailSent = false;
  let adminEmailSent = false;
  const errors: string[] = [];

  try {
    if (hasResend && resendKey) {
      await sendViaResend({
        apiKey: resendKey,
        from: fromEmail,
        to: payload.userEmail,
        subject: userSubject,
        text: userText,
        html: userHtml,
      });
      userEmailSent = true;

      if (adminEmail) {
        await sendViaResend({
          apiKey: resendKey,
          from: fromEmail,
          to: adminEmail,
          subject: adminSubject,
          text: adminText,
          html: adminHtml,
        });
        adminEmailSent = true;
      } else {
        errors.push("Admin notification email address is not configured.");
      }
    } else if (hasSmtp) {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });

      await transporter.sendMail({
        from: fromEmail,
        to: payload.userEmail,
        subject: userSubject,
        text: userText,
        html: userHtml,
      });
      userEmailSent = true;

      if (adminEmail) {
        await transporter.sendMail({
          from: fromEmail,
          to: adminEmail,
          subject: adminSubject,
          text: adminText,
          html: adminHtml,
        });
        adminEmailSent = true;
      } else {
        errors.push("Admin notification email address is not configured.");
      }
    }
  } catch (err) {
    errors.push(err instanceof Error ? err.message : "Email delivery failed.");
  }

  return {
    configured: true,
    userEmailSent,
    adminEmailSent,
    error: errors.length > 0 ? errors.join(" ") : undefined,
  };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendPasswordResetLinkEmail(params: {
  toEmail: string;
  resetUrl: string;
}): Promise<{ configured: boolean; sent: boolean; error?: string }> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpPort = Number(process.env.SMTP_PORT || "587");
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const fromEmail =
    process.env.SMTP_FROM?.trim() || smtpUser || "VakilforYou <noreply@vakilforyou.com>";

  const hasResend = Boolean(resendKey);
  const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass);

  if (!hasResend && !hasSmtp) {
    return {
      configured: false,
      sent: false,
      error: "Email provider is not configured.",
    };
  }

  const subject = "Reset Your Password – VakilforYou";
  const text = `We received a request to reset your VakilforYou password.\n\nClick the secure link below to choose a new password:\n${params.resetUrl}\n\nIf you did not request this, you can safely ignore this email.`;
  const html = `<div style="font-family:sans-serif;max-width:560px;line-height:1.6;color:#111827">
    <h2 style="color:#082D4A;margin-bottom:8px;">Reset Your VakilforYou Password</h2>
    <p>We received a request to reset the password for your account (${escapeHtml(params.toEmail)}).</p>
    <p style="margin:20px 0;">
      <a href="${escapeHtml(params.resetUrl)}" style="background:#082D4A;color:#F5BD36;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block;">
        Reset Password
      </a>
    </p>
    <p style="font-size:12px;color:#6b7280;">If the button does not open, copy this URL into your browser:<br/>${escapeHtml(params.resetUrl)}</p>
  </div>`;

  try {
    if (hasResend && resendKey) {
      await sendViaResend({
        apiKey: resendKey,
        from: fromEmail,
        to: params.toEmail,
        subject,
        text,
        html,
      });
      return { configured: true, sent: true };
    }

    if (hasSmtp) {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });
      await transporter.sendMail({
        from: fromEmail,
        to: params.toEmail,
        subject,
        text,
        html,
      });
      return { configured: true, sent: true };
    }
  } catch (err) {
    return {
      configured: true,
      sent: false,
      error: err instanceof Error ? err.message : "Password reset delivery failed.",
    };
  }

  return { configured: false, sent: false };
}
