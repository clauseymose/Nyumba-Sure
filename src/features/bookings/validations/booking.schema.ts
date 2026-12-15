import { z } from "zod";
import { getTodayISO, isValidISODate } from "../utils/date.utils";

export const CONTACT_METHODS = ["email", "phone", "whatsapp"] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number];

export const CONTACT_METHOD_LABELS: Record<ContactMethod, string> = {
  email: "Email",
  phone: "Phone call",
  whatsapp: "WhatsApp",
};

export const createBookingSchema = z
  .object({
    tenantName: z
      .string()
      .trim()
      .min(2, "Your name is required"),
    tenantPhone: z
      .string()
      .trim()
      .min(10, "Valid phone number is required")
      .regex(/^[+\d][\d\s-]{8,}$/, "Enter a valid phone number"),
    tenantEmail: z
      .string()
      .trim()
      .email("Enter a valid email address")
      .optional()
      .or(z.literal("")),
    contactMethod: z.enum(CONTACT_METHODS, {
      errorMap: () => ({ message: "Choose how you want to be contacted" }),
    }),
    visitDate: z
      .string()
      .min(1, "Please pick a date")
      .refine(isValidISODate, "Please pick a valid date")
      .refine((value) => value >= getTodayISO(), "Past dates cannot be booked"),
    visitTime: z.string().min(1, "Please pick a time"),
    message: z
      .string()
      .max(1000, "Message must be 1000 characters or fewer")
      .optional(),
    termsAccepted: z
      .boolean()
      .refine((value) => value === true, {
        message: "You must agree to the Terms and Conditions to book a visit",
      }),
  })
  .superRefine((data, ctx) => {
    if (data.contactMethod === "email" && !data.tenantEmail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["tenantEmail"],
        message: "Email is required when you choose to be contacted by email",
      });
    }
  });

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
