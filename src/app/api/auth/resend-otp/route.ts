import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createOtp, checkOtpRateLimit } from "@/lib/otp";
import { sendPasswordResetEmail, sendVerificationEmail } from "@/server/services/email.service";

export async function POST(req: NextRequest) {
  try {
    const body  = await req.json();
    const email = body?.email?.toLowerCase()?.trim();
    const type  = body?.type as "password_reset" | "email_verification" | undefined;

    if (!email || !type) {
      return NextResponse.json({ error: "email and type are required" }, { status: 400 });
    }

    const allowed = await checkOtpRateLimit(email, type);
    if (!allowed) {
      return NextResponse.json({ error: "Too many requests. Please wait 1 hour." }, { status: 429 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ success: true, message: "Code sent if email exists." });
    }

    const token = await createOtp(email, type, user.id);

    if (type === "password_reset") await sendPasswordResetEmail(email, token);
    else                           await sendVerificationEmail(email, token);

    return NextResponse.json({ success: true, message: "New code sent." });
  } catch (err: unknown) {
    console.error("[resend-otp]", err);
    return NextResponse.json({ error: "Failed to resend code" }, { status: 500 });
  }
}