-- Extend audit actions so admin operations (landlord verification, user
-- updates/deletes) are recorded in the AuditLog table.
ALTER TYPE "AuditAction" ADD VALUE IF NOT EXISTS 'USER_UPDATED';
ALTER TYPE "AuditAction" ADD VALUE IF NOT EXISTS 'USER_DELETED';
ALTER TYPE "AuditAction" ADD VALUE IF NOT EXISTS 'LANDLORD_VERIFIED';
ALTER TYPE "AuditAction" ADD VALUE IF NOT EXISTS 'LANDLORD_REJECTED';
