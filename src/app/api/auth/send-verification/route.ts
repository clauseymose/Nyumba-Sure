import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createOtp, checkOtpRateLimit } from "@/lib/otp";
import { sendVerificationEmail } from "@/server/services/email.service";

export async function POST(req: NextRequest) {
  try {
    const body  = await req.json();
    const email = body?.email?.toLowerCase()?.trim();
    if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 });

    const allowed = await checkOtpRateLimit(email, "email_verification");
    if (!allowed) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (user.emailVerified) return NextResponse.json({ error: "Email already verified" }, { status: 400 });

    const token = await createOtp(email, "email_verification", user.id);
    await sendVerificationEmail(email, token);

    return NextResponse.json({ success: true, message: "Verification code sent." });
  } catch (err: unknown) {
    console.error("[send-verification]", err);
    return NextResponse.json({ error: "Failed to send verification" }, { status: 500 });
  }
}