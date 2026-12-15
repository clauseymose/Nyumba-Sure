export const AMENITIES = [
  { value: "parking",       label: "Parking" },
  { value: "security",      label: "Security" },
  { value: "wifi",          label: "WiFi" },
  { value: "gym",           label: "Gym" },
  { value: "swimming_pool", label: "Swimming Pool" },
  { value: "generator",     label: "Generator" },
  { value: "water",         label: "Borehole Water" },
  { value: "cctv",          label: "CCTV" },
  { value: "lift",          label: "Elevator/Lift" },
  { value: "garden",        label: "Garden" },
  { value: "balcony",       label: "Balcony" },
  { value: "furnished",     label: "Furnished" },
];

/**
 * @deprecated Use map-based radius/bounds search via src/features/maps
 * instead of this hardcoded list. Kept only for the legacy city dropdown
 * in PropertyFiltersBar.tsx until that component is migrated to the map
 * search experience. Do not use this for new features.
 */
export const NAIROBI_ESTATES = [
  "Westlands", "Kilimani", "Lavington", "Karen", "Langata",
  "Kileleshwa", "Upperhill", "Parklands", "South B", "South C",
  "Embakasi", "Kasarani", "Ruaka", "Ruiru", "Thika Road",
  "Kahawa", "Githurai", "Zimmerman", "Roysambu", "Muthaiga",
];

export const BOOKING_TIME_SLOTS = [
  "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM",
  "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM",
  "04:00 PM", "05:00 PM",
];

export const PROPERTY_STATUS = {
  PENDING:  "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;

export const BOOKING_STATUS = {
  PENDING:   "pending",
  CONFIRMED: "confirmed",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
} as const;