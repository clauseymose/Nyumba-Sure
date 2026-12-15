-- DropIndex
DROP INDEX "SupportTicket_assignedAdminId_status_idx";

-- DropIndex
DROP INDEX "SupportTicket_landlordId_status_idx";

-- CreateIndex
CREATE INDEX "Booking_landlordId_idx" ON "Booking"("landlordId");

-- CreateIndex
CREATE INDEX "Property_price_idx" ON "Property"("price");

-- CreateIndex
CREATE INDEX "SupportTicket_landlordId_idx" ON "SupportTicket"("landlordId");

-- CreateIndex
CREATE INDEX "SupportTicket_assignedAdminId_idx" ON "SupportTicket"("assignedAdminId");

-- CreateIndex
CREATE INDEX "SupportTicket_status_idx" ON "SupportTicket"("status");

-- CreateIndex
CREATE INDEX "User_role_verificationStatus_idx" ON "User"("role", "verificationStatus");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_phoneNumber_idx" ON "User"("phoneNumber");
