import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createOtp, checkOtpRateLimit } from "@/lib/otp";
import { sendPasswordResetEmail } from "@/server/services/email.service";

export async function POST(req: NextRequest) {
  try {
    const body  = await req.json();
    const email = body?.email?.toLowerCase()?.trim();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Rate limit: max 5 OTPs per hour per email
    const allowed = await checkOtpRateLimit(email, "password_reset");
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait before trying again." },
        { status: 429 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });

    // Always return 200 to prevent email enumeration attacks
    if (!user) {
      return NextResponse.json({
        success: true,
        message: "If that email exists, a reset code has been sent.",
      });
    }

    // Generate and store OTP
    const token = await createOtp(email, "password_reset", user.id);

    // Send email — failure is logged but does not crash the endpoint
    let emailSent = true;
    try {
      await sendPasswordResetEmail(email, token);
    } catch (emailError: unknown) {
      emailSent = false;
      console.error("[forgot-password] Email delivery failed:", emailError);
    }

    return NextResponse.json({
      success:  true,
      emailSent,
      message:  emailSent
        ? "A reset code has been sent to your email."
        : "Code generated but email delivery failed. Check server logs in development.",
    });
  } catch (err: unknown) {
    console.error("[forgot-password]", err);
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}