import { z } from "zod";

export const createPropertySchema = z.object({
  title:       z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  price:       z.number().positive("Price must be positive"),
  bedrooms:    z.number().int().min(1).max(20),
  bathrooms:   z.number().min(0.5).max(20),
  area:        z.number().positive("Area must be positive"),
  address:     z.string().min(5, "Address is required"),
  city:        z.string().min(2, "City is required"),
  state:       z.string().min(2, "State/county is required"),
  zipCode:     z.string().min(3, "Zip/postal code is required"),
  estate:      z.string().optional(),
  amenities: z.array(z.string()),
  images:      z.array(z.string()).min(1, "At least one image is required"),

  // New: coordinates. Optional for now to remain backward compatible with
  // existing properties — tighten to .required() once all landlords have
  // migrated to map-based pinning.
  latitude:    z.number().min(-90).max(90).optional(),
  longitude:   z.number().min(-180).max(180).optional(),
});

export type CreatePropertyInput = z.infer<typeof createPropertySchema>;