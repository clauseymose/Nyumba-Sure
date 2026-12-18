import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "./prisma";
import { comparePassword } from "./bcrypt";
import { logAudit } from "@/server/services/audit.service";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error:  "/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email:    { label: "Email",    type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase().trim() },
        });

        if (!user || !user.passwordHash) {
          throw new Error("Invalid email or password");
        }

        if (!user.isActive) {
          throw new Error("Your account has been suspended. Contact support.");
        }

        // Only block login for unverified landlords/tenants.
        // Admins and super_admins are seeded and bypass email verification.
        const requiresVerification = user.role === "landlord" || user.role === "tenant";
        if (requiresVerification && !user.emailVerified) {
          // Encode the email so the frontend can redirect to the verify page
          throw new Error(`UNVERIFIED_EMAIL:${user.email}`);
        }

        const isValid = await comparePassword(credentials.password, user.passwordHash);
        if (!isValid) {
          throw new Error("Invalid email or password");
        }

        // Return the user object — this is cached in JWT.
        // No OTP is triggered here. OTP only happens in registration and forgot-password flows.
        return {
  id: user.id,
  email: user.email,
  name: user.fullLegalName,
  role: user.role,
  verificationStatus: user.verificationStatus,
  isActive: user.isActive,
  emailVerified: user.emailVerified,
} as any;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id                 = user.id;
        token.role               = user.role;
        token.verificationStatus = user.verificationStatus;
        token.isActive           = user.isActive;
        token.emailVerified      = (user as any).emailVerified;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id                 = token.id as string;
        session.user.role               = token.role as any;
        session.user.verificationStatus = token.verificationStatus as string;
        session.user.isActive           = token.isActive as boolean;
        (session.user as any).emailVerified = token.emailVerified;
      }
      return session;
    },
  },
  events: {
    async signIn({ user }) {
      // Record admin logins in the audit trail so the Audit Logs page shows
      // recent admin activity even before any moderation action is taken.
      const role = (user as { role?: string }).role;
      if (role === "admin" || role === "super_admin") {
        await logAudit({
          action:      "LOGIN",
          performedBy: user.id,
          targetType:  "User",
          targetId:    user.id,
          details:     `Signed in: ${user.email ?? "unknown"}`,
        });
      }
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};