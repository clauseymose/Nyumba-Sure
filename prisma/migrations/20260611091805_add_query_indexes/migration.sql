-- CreateIndex
CREATE INDEX "AdminAction_adminId_performedAt_idx" ON "AdminAction"("adminId", "performedAt");

-- CreateIndex
CREATE INDEX "Booking_landlordId_status_idx" ON "Booking"("landlordId", "status");

-- CreateIndex
CREATE INDEX "Booking_propertyId_idx" ON "Booking"("propertyId");

-- CreateIndex
CREATE INDEX "Message_landlordId_read_idx" ON "Message"("landlordId", "read");

-- CreateIndex
CREATE INDEX "Message_propertyId_idx" ON "Message"("propertyId");

-- CreateIndex
CREATE INDEX "Property_landlordId_idx" ON "Property"("landlordId");

-- CreateIndex
CREATE INDEX "Property_status_idx" ON "Property"("status");

-- CreateIndex
CREATE INDEX "Property_city_status_idx" ON "Property"("city", "status");

-- CreateIndex
CREATE INDEX "Property_status_createdAt_idx" ON "Property"("status", "createdAt");

-- CreateIndex
CREATE INDEX "SupportTicket_landlordId_status_idx" ON "SupportTicket"("landlordId", "status");

-- CreateIndex
CREATE INDEX "SupportTicket_assignedAdminId_status_idx" ON "SupportTicket"("assignedAdminId", "status");
