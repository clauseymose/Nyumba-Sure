import { prisma } from "./prisma";

export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function createOtp(
  email: string,
  type: "password_reset" | "email_verification",
  userId?: string
): Promise<string> {
  await prisma.otpToken.updateMany({
    where: { email, type, used: false },
    data:  { used: true },
  });

  const token     = generateOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.otpToken.create({
    data: {
      email,
      token,
      type,
      expiresAt,
      used:   false,
      userId: userId ?? null,
    },
  });

  return token;
}

export async function verifyOtp(
  email: string,
  token: string,
  type: "password_reset" | "email_verification"
): Promise<boolean> {
  const record = await prisma.otpToken.findFirst({
    where: {
      email,
      token,
      type,
      used:      false,
      expiresAt: { gt: new Date() },
    },
  });

  if (!record) return false;

  await prisma.otpToken.update({
    where: { id: record.id },
    data:  { used: true },
  });

  return true;
}

export async function checkOtpRateLimit(email: string, type: string): Promise<boolean> {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const count = await prisma.otpToken.count({
    where: {
      email,
      type: type as "password_reset" | "email_verification",
      createdAt: { gt: oneHourAgo },
    },
  });
  return count < 5; // max 5 per hour
}