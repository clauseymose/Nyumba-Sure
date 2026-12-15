"use server";

import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/bcrypt";

function normalizePhone(phone: string): string {
  let p = phone.replace(/\s+/g, "").replace(/-/g, "");
  if (p.startsWith("07") || p.startsWith("01")) p = "+254" + p.slice(1);
  if (p.startsWith("254") && !p.startsWith("+")) p = "+" + p;
  return p;
}

export async function createLandlordAccount(data: {
  email:             string;
  password:          string;
  fullLegalName:     string;
  phoneNumber:       string;
  nationalId:        string;
  businessName?:     string;
  propertyOwnership: string;
}) {
  const existing = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
  if (existing) throw new Error("Email already registered");

  const normalizedPhone = normalizePhone(data.phoneNumber);

  const phoneExists = await prisma.user.findFirst({
    where: { phoneNumber: normalizedPhone },
  });
  if (phoneExists) throw new Error("Phone number already registered");

  const passwordHash = await hashPassword(data.password);

  return prisma.user.create({
    data: {
      email:              data.email.toLowerCase(),
      passwordHash,
      role:               "landlord",
      fullLegalName:      data.fullLegalName,
      phoneNumber:        normalizedPhone,
      verificationStatus: "pending",
      landlordProfile: {
        create: {
          fullLegalName:     data.fullLegalName,
          phoneNumber:       normalizedPhone,
          nationalId:        data.nationalId,
          businessName:      data.businessName,
          propertyOwnership: data.propertyOwnership,
        },
      },
    },
  });
}