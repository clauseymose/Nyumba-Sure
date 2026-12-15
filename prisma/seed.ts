import { PrismaClient, UserRole, VerificationStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  const superAdminPassword = await bcrypt.hash("mwaura@moses", 12);

const superAdmin = await prisma.user.upsert({
  where: { email: "mwauramoses331@gmail.com" },
  update: {
    passwordHash: superAdminPassword,
    role: UserRole.super_admin,
    fullLegalName: "Mwaura Moses Kihiu",
    phoneNumber: "0757203541",
    verificationStatus: VerificationStatus.verified,
    isActive: true,
  },
  create: {
    email: "mwauramoses331@gmail.com",
    passwordHash: superAdminPassword,
    role: UserRole.super_admin,
    fullLegalName: "Mwaura Moses Kihiu",
    phoneNumber: "0757203541",
    verificationStatus: VerificationStatus.verified,
    isActive: true,
  },
});

console.log("✅ Super Admin created:", superAdmin.email);

  const adminPassword = await bcrypt.hash("Admin@123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@nyumbasure.com" },
    update: {},
    create: {
      email: "admin@nyumbasure.com",
      passwordHash: adminPassword,
      role: UserRole.admin,
      fullLegalName: "Platform Admin",
      verificationStatus: VerificationStatus.verified,
      isActive: true,
    },
  });
  console.log("✅ Admin created:", admin.email);

  const landlordPassword = await bcrypt.hash("Landlord@123", 12);
  const landlord = await prisma.user.upsert({
    where: { email: "landlord@nyumbasure.com" },
    update: {},
    create: {
      email: "landlord@nyumbasure.com",
      passwordHash: landlordPassword,
      role: UserRole.landlord,
      fullLegalName: "Test Landlord",
      phoneNumber: "+254712345678",
      verificationStatus: VerificationStatus.verified,
      isActive: true,
      landlordProfile: {
        create: {
          fullLegalName: "Test Landlord",
          phoneNumber: "+254712345678",
          nationalId: "12345678",
          propertyOwnership: "direct_owner",
          verifiedAt: new Date(),
        },
      },
    },
  });
  console.log("✅ Test landlord created:", landlord.email);

  await prisma.property.upsert({
    where: { id: "seed-property-001" },
    update: {},
    create: {
      id: "seed-property-001",
      landlordId: landlord.id,
      title: "Modern 2BR Apartment in Westlands",
      description:
        "A beautifully furnished 2-bedroom apartment located in the heart of Westlands. Features modern finishes, ample parking, and 24/7 security.",
      price: 65000,
      bedrooms: 2,
      bathrooms: 2,
      area: 95,
      address: "14 Westlands Road",
      city: "Nairobi",
      state: "Nairobi County",
      zipCode: "00800",
      estate: "Westlands",
      amenities: ["parking", "security", "wifi", "gym", "swimming_pool"],
      images: [
        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
      ],
      status: "approved",
    },
  });
  console.log("✅ Sample property created");

  console.log("🎉 Seeding complete!");
  console.log("\n📋 Login credentials:");
  console.log("   Super Admin → mwauramoses331@gmail.com / mwaura@moses");
  console.log("   Admin       → admin@nyumbasure.com / Admin@123");
  console.log("   Landlord    → landlord@nyumbasure.com / Landlord@123");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });