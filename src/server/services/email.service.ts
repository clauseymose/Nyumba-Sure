const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

interface BrevoEmailPayload {
  sender:   { name: string; email: string };
  to:       { email: string; name?: string }[];
  subject:  string;
  htmlContent: string;
}

async function sendBrevoEmail(payload: BrevoEmailPayload): Promise<void> {
  const apiKey      = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName  = process.env.BREVO_SENDER_NAME ?? "Nyumba Sure";

  if (!apiKey || !senderEmail) {
    // Development fallback — never throw, just log
    console.log("════════════════════════════════════");
    console.log("📧 EMAIL (Brevo not configured)");
    console.log(`To:      ${payload.to.map((t) => t.email).join(", ")}`);
    console.log(`Subject: ${payload.subject}`);
    const otpMatch = payload.htmlContent.match(/\b\d{6}\b/);
    if (otpMatch) console.log(`OTP:     ${otpMatch[0]}`);
    console.log("════════════════════════════════════");
    return;
  }

  const body: BrevoEmailPayload = {
    ...payload,
    sender: { name: senderName, email: senderEmail },
  };

  const response = await fetch(BREVO_API_URL, {
    method:  "POST",
    headers: {
      "Accept":       "application/json",
      "Content-Type": "application/json",
      "api-key":      apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Brevo API error ${response.status}: ${error}`);
  }
}

function otpEmailHtml(otp: string, heading: string, body: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif">
      <div style="max-width:520px;margin:40px auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08)">
        <div style="background:#2563eb;padding:28px 32px">
          <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700">Nyumba Sure</h1>
        </div>
        <div style="padding:32px">
          <h2 style="margin:0 0 12px;color:#111827;font-size:20px">${heading}</h2>
          <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.6">${body}</p>
          <div style="background:#f0f9ff;border:2px solid #bfdbfe;border-radius:12px;padding:24px;text-align:center;margin-bottom:24px">
            <p style="margin:0 0 8px;color:#6b7280;font-size:13px;text-transform:uppercase;letter-spacing:1px">Your verification code</p>
            <p style="margin:0;font-size:42px;font-weight:700;letter-spacing:12px;color:#1d4ed8">${otp}</p>
          </div>
          <p style="margin:0;color:#9ca3af;font-size:13px">This code expires in <strong>10 minutes</strong>. Do not share it with anyone.</p>
        </div>
        <div style="background:#f9fafb;padding:16px 32px;border-top:1px solid #e5e7eb">
          <p style="margin:0;color:#9ca3af;font-size:12px">If you did not request this, you can safely ignore this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export async function sendVerificationEmail(to: string, otp: string): Promise<void> {
  await sendBrevoEmail({
    sender:      { name: "", email: "" }, // overwritten in sendBrevoEmail
    to:          [{ email: to }],
    subject:     "Verify your Nyumba Sure account",
    htmlContent: otpEmailHtml(
      otp,
      "Verify your email address",
      "Welcome to Nyumba Sure! Enter the code below to activate your account."
    ),
  });
}

export async function sendPasswordResetEmail(to: string, otp: string): Promise<void> {
  await sendBrevoEmail({
    sender:      { name: "", email: "" },
    to:          [{ email: to }],
    subject:     "Reset your Nyumba Sure password",
    htmlContent: otpEmailHtml(
      otp,
      "Reset your password",
      "We received a request to reset your password. Use the code below to continue."
    ),
  });
}

export async function sendPropertyApprovalEmail(to: string, propertyTitle: string): Promise<void> {
  await sendBrevoEmail({
    sender:      { name: "", email: "" },
    to:          [{ email: to }],
    subject:     "Your property is now live — Nyumba Sure",
    htmlContent: `
      <!DOCTYPE html>
      <html>
      <body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif">
        <div style="max-width:520px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08)">
          <div style="background:#16a34a;padding:28px 32px">
            <h1 style="margin:0;color:#fff;font-size:22px">Nyumba Sure</h1>
          </div>
          <div style="padding:32px">
            <h2 style="color:#111827">Property Approved! 🎉</h2>
            <p style="color:#6b7280;font-size:15px;line-height:1.6">
              Your property <strong>${propertyTitle}</strong> has been reviewed and approved. It is now live and visible to tenants on Nyumba Sure.
            </p>
          </div>
        </div>
      </body>
      </html>
    `,
  });
}

export async function sendBookingNotification(
  to: string,
  details: { tenantName: string; visitDate: string; visitTime: string; propertyTitle: string }
): Promise<void> {
  await sendBrevoEmail({
    sender:      { name: "", email: "" },
    to:          [{ email: to }],
    subject:     `New booking for ${details.propertyTitle}`,
    htmlContent: `
      <!DOCTYPE html>
      <html>
      <body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif">
        <div style="max-width:520px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08)">
          <div style="background:#2563eb;padding:28px 32px">
            <h1 style="margin:0;color:#fff;font-size:22px">Nyumba Sure</h1>
          </div>
          <div style="padding:32px">
            <h2 style="color:#111827">New Booking Request</h2>
            <p style="color:#6b7280;font-size:15px;line-height:1.6">
              <strong>${details.tenantName}</strong> has requested a site visit.
            </p>
            <table style="width:100%;border-collapse:collapse;margin-top:16px">
              <tr><td style="padding:8px 0;color:#6b7280;font-size:14px">Property</td><td style="padding:8px 0;color:#111827;font-size:14px;font-weight:600">${details.propertyTitle}</td></tr>
              <tr><td style="padding:8px 0;color:#6b7280;font-size:14px">Date</td><td style="padding:8px 0;color:#111827;font-size:14px">${details.visitDate}</td></tr>
              <tr><td style="padding:8px 0;color:#6b7280;font-size:14px">Time</td><td style="padding:8px 0;color:#111827;font-size:14px">${details.visitTime}</td></tr>
            </table>
          </div>
        </div>
      </body>
      </html>
    `,
  });
}