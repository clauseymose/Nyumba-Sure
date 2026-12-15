import { UserRole } from "@prisma/client";

export const Roles = {
  isTenant:     (role: UserRole) => role === UserRole.tenant,
  isLandlord:   (role: UserRole) => role === UserRole.landlord,
  isAdmin:      (role: UserRole) => role === UserRole.admin || role === UserRole.super_admin,
  isSuperAdmin: (role: UserRole) => role === UserRole.super_admin,
};

export const ROLE_REDIRECTS: Record<UserRole, string> = {
  tenant:      "/tenant",
  landlord:    "/landlord",
  admin:       "/admin",
  super_admin: "/admin",
};