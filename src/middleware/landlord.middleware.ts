import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function withLandlord(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (token.role !== "landlord") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (token.verificationStatus !== "verified") {
    return NextResponse.redirect(new URL("/onboarding", req.url));
  }

  return null;
}