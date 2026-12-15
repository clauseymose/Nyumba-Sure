import { NextRequest, NextResponse } from "next/server";
import { verifyOtp } from "@/lib/otp";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body  = await req.json();
    const email = body?.email?.toLowerCase()?.trim();
    const token = body?.token?.trim();
    const type  = body?.type as "password_reset" | "email_verification" | undefined;

    if (!email || !token || !type) {
      return NextResponse.json(
        { error: "email, token, and type are all required" },
        { status: 400 }
      );
    }

    if (type !== "email_verification" && type !== "password_reset") {
      return NextResponse.json({ error: "Invalid OTP type" }, { status: 400 });
    }

    // Verify the OTP. This also marks the token as used.
    const valid = await verifyOtp(email, token, type);

    if (!valid) {
      return NextResponse.json(
        { error: "Invalid or expired code. Please request a new one." },
        { status: 400 }
      );
    }

    // For email verification: permanently mark the user as verified.
    // This is the one and only place this flag is set to true.
    if (type === "email_verification") {
      const user = await prisma.user.findUnique({ where: { email } });

      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      if (!user.emailVerified) {
        await prisma.user.update({
          where: { email },
          data:  { emailVerified: true },
        });
        console.log(`[verify-otp] Email verified for ${email}`);
      }
      // If already verified, that's fine — still return success.
    }

    // For password_reset: we do NOT change any user fields here.
    // The actual password change happens in /api/auth/reset-password
    // after this OTP is verified.

    return NextResponse.json({
      success: true,
      message: type === "email_verification"
        ? "Email verified successfully. You can now sign in."
        : "Code verified. You may now set a new password.",
    });
  } catch (err: unknown) {
    console.error("[verify-otp]", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}