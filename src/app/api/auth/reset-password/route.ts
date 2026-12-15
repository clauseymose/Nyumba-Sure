import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/bcrypt";
import { verifyOtp } from "@/lib/otp";

export async function POST(req: NextRequest) {
  try {
    const body     = await req.json();
    const email    = body?.email?.toLowerCase()?.trim();
    const token    = body?.token?.trim();
    const password = body?.password;

    if (!email || !token || !password) {
      return NextResponse.json({ error: "email, token and password are required" }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    const valid = await verifyOtp(email, token, "password_reset");
    if (!valid) {
      return NextResponse.json({ error: "Invalid or expired code." }, { status: 400 });
    }

    const passwordHash = await hashPassword(password);
    await prisma.user.update({
      where: { email },
      data:  { passwordHash },
    });

    return NextResponse.json({ success: true, message: "Password updated successfully" });
  } catch (err: unknown) {
    console.error("[reset-password]", err);
    return NextResponse.json({ error: "Password reset failed" }, { status: 500 });
  }
}