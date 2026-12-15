import { NextRequest, NextResponse } from "next/server";
import { createLandlordAccount } from "@/server/actions/auth.actions";
import { registerSchema } from "@/features/auth/validations/auth.schema";
import { createOtp } from "@/lib/otp";
import { sendVerificationEmail } from "@/server/services/email.service";

export async function POST(req: NextRequest) {
  try {
    const body   = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    // Step 1: Create the user account.
    // This throws if the email or phone is already registered.
    const user = await createLandlordAccount(parsed.data);

    // Step 2: Generate and store OTP.
    // This always succeeds as long as the DB is reachable.
    const token = await createOtp(user.email, "email_verification", user.id);

    // Step 3: Send verification email.
    // Wrapped in its own try/catch — a delivery failure must NOT crash registration.
    let emailSent = true;
    try {
      await sendVerificationEmail(user.email, token);
    } catch (emailError: unknown) {
      emailSent = false;
      // Log the error for debugging but do not surface it to the user as a crash.
      console.error("[register] Email delivery failed:", emailError);
    }

    return NextResponse.json(
      {
        success: true,
        data:    { id: user.id, email: user.email },
        message: emailSent
          ? "Account created. Please check your email for a verification code."
          : "Account created. Email delivery failed — use 'Resend code' to try again.",
        requiresEmailVerification: true,
        emailSent,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Registration failed";

    // Return 409 for duplicate email/phone, 500 for anything else
    const isDuplicate =
      message.includes("already registered") ||
      message.includes("already in use") ||
      message.includes("Unique constraint");

    console.error("[register] Error:", message);
    return NextResponse.json(
      { error: message },
      { status: isDuplicate ? 409 : 500 }
    );
  }
}