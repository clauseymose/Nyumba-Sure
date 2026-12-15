import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

// Simple in-memory rate limiter for API routes
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now    = Date.now();
  const record = rateLimitMap.get(key);

  if (!record || now > record.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (record.count >= max) return false;
  record.count++;
  return true;
}

const AUTH_RATE_LIMIT_ROUTES = [
  "/api/auth/forgot-password",
  "/api/auth/verify-otp",
  "/api/auth/reset-password",
  "/api/auth/resend-otp",
  "/api/landlords/register",
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  // Rate limit sensitive auth endpoints: 10 requests per minute per IP
  if (AUTH_RATE_LIMIT_ROUTES.some((r) => pathname.startsWith(r))) {
    const allowed = rateLimit(`${ip}:${pathname}`, 10, 60_000);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  // Admin routes
  if (pathname.startsWith("/admin")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    const role = token.role as string;
    if (role !== "admin" && role !== "super_admin") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  // Landlord routes
  if (pathname.startsWith("/landlord")) {
    if (!token) {
      const url = new URL("/login", req.url);
      url.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(url);
    }
    if (token.role !== "landlord") {
      return NextResponse.redirect(new URL("/", req.url));
    }
    if (token.verificationStatus !== "verified" && pathname !== "/onboarding") {
      return NextResponse.redirect(new URL("/onboarding", req.url));
    }
  }

  // Onboarding
  if (pathname.startsWith("/onboarding")) {
    if (!token || token.role !== "landlord") {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  // Redirect logged-in users away from auth pages
  if ((pathname === "/login" || pathname === "/register") && token) {
    const role = token.role as string;
    if (role === "admin" || role === "super_admin") return NextResponse.redirect(new URL("/admin", req.url));
    if (role === "landlord") return NextResponse.redirect(new URL("/landlord", req.url));
  }

  const response = NextResponse.next();

  // Add security headers to every response
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  return response;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/landlord/:path*",
    "/onboarding/:path*",
    "/login",
    "/register",
    "/api/auth/forgot-password",
    "/api/auth/verify-otp",
    "/api/auth/reset-password",
    "/api/auth/resend-otp",
    "/api/landlords/register",
  ],
};