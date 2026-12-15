import { PropertyStatus } from "@prisma/client";

export function getStatusVariant(status: PropertyStatus) {
  switch (status) {
    case "approved": return "success" as const;
    case "rejected": return "danger"  as const;
    default:         return "warning" as const;
  }
}

export function getStatusLabel(status: PropertyStatus) {
  switch (status) {
    case "approved": return "Approved";
    case "rejected": return "Rejected";
    default:         return "Pending review";
  }
}

export function formatAmenity(amenity: string): string {
  return amenity.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}