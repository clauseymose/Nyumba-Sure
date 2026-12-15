import { z } from "zod";

export const createPropertySchema = z.object({
  title:       z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  price:       z.number().positive("Price must be positive"),
  bedrooms:    z.number().int().min(1).max(20),
  bathrooms:   z.number().min(0.5).max(20),
  // Area is no longer collected from landlords. Kept optional for backward
  // compatibility with existing listings; new properties store 0.
  area:        z.number().nonnegative().optional(),
  // Location details are auto-filled from the map pin (or geocoded from
  // manually entered details), so only address/city/county must be present.
  address:     z.string().trim().min(2, "Pick a location on the map"),
  city:        z.string().trim().min(2, "City is required"),
  state:       z.string().trim().min(2, "County is required"),
  zipCode:     z.string().trim().optional(),
  estate:      z.string().trim().optional(),
  amenities: z.array(z.string()),
  images:      z.array(z.string()).min(1, "At least one image is required"),

  // Coordinates from the map pin. Optional at the schema level for backward
  // compatibility with existing records; the form requires a pin before submit.
  latitude:    z.number().min(-90).max(90).optional(),
  longitude:   z.number().min(-180).max(180).optional(),
});

export type CreatePropertyInput = z.infer<typeof createPropertySchema>;
