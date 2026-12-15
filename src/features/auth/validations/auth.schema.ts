import { z } from "zod";

export const loginSchema = z.object({
  email:    z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z
  .object({
    email:             z.string().email("Invalid email address"),
    password:          z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword:   z.string(),
    fullLegalName:     z.string().min(3, "Full legal name is required"),
    phoneNumber:       z.string().min(10, "Valid phone number required"),
    nationalId:        z.string().min(6, "National ID is required"),
    businessName:      z.string().optional(),
    propertyOwnership: z.string().min(1, "Please select ownership type"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path:    ["confirmPassword"],
  });

export type LoginInput    = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;