"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createBookingSchema,
  CreateBookingInput,
  CONTACT_METHODS,
  CONTACT_METHOD_LABELS,
} from "../validations/booking.schema";
import { createBooking } from "../services/booking.service";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/hooks/useToast";
import { BOOKING_TIME_SLOTS } from "@/lib/constants";
import { BookingCalendar } from "./BookingCalendar";
import { CalendarCheck, Mail, Phone, MessageCircle } from "lucide-react";

interface BookingModalProps {
  isOpen:        boolean;
  onClose:       () => void;
  propertyId:    string;
  landlordId:    string;
  propertyTitle: string;
}

const CONTACT_OPTIONS = [
  { value: "phone",    label: CONTACT_METHOD_LABELS.phone,    description: "Landlord calls you", icon: Phone },
  { value: "whatsapp", label: CONTACT_METHOD_LABELS.whatsapp, description: "Chat on WhatsApp",   icon: MessageCircle },
  { value: "email",    label: CONTACT_METHOD_LABELS.email,    description: "Landlord emails you", icon: Mail },
] as const;

export function BookingModal({
  isOpen, onClose, propertyId, landlordId, propertyTitle,
}: BookingModalProps) {
  const toast = useToast();

  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors, isSubmitting, isValid },
  } = useForm<CreateBookingInput>({
    resolver: zodResolver(createBookingSchema),
    mode: "onChange",
    defaultValues: {
      tenantName:    "",
      tenantPhone:   "",
      tenantEmail:   "",
      visitDate:     "",
      visitTime:     "",
      message:       "",
      termsAccepted: false,
    },
  });

  const contactMethod = watch("contactMethod");
  const termsAccepted = watch("termsAccepted");

  async function onSubmit(data: CreateBookingInput) {
    try {
      await createBooking({
        ...data,
        tenantEmail: data.tenantEmail || undefined,
        propertyId,
        landlordId,
      });
      toast.success("Site visit booked! The landlord will contact you.");
      reset();
      onClose();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Book a site visit" size="lg">
      <div className="mb-4 flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40
        px-3 py-2 rounded-lg">
        <CalendarCheck size={16} />
        <span className="font-medium line-clamp-1">{propertyTitle}</span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Input
          label="Your full name"
          placeholder="Jane Doe"
          error={errors.tenantName?.message}
          {...register("tenantName")}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Phone number"
            type="tel"
            placeholder="+254 7XX XXX XXX"
            error={errors.tenantPhone?.message}
            hint="Required for phone call or WhatsApp contact."
            {...register("tenantPhone")}
          />
          <Input
            label={`Email${contactMethod === "email" ? "" : " (optional)"}`}
            type="email"
            placeholder="you@example.com"
            error={errors.tenantEmail?.message}
            {...register("tenantEmail")}
          />
        </div>

        <fieldset>
          <legend className="text-sm font-medium text-gray-700 dark:text-gray-300">
            How should the landlord contact you? <span className="text-red-500">*</span>
          </legend>
          <div className="grid grid-cols-3 gap-2 mt-1.5">
            {CONTACT_OPTIONS.map((option) => {
              const Icon = option.icon;
              const checked = contactMethod === option.value;
              return (
                <label
                  key={option.value}
                  className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-center
                    cursor-pointer transition-colors ${
                      checked
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40 dark:border-blue-500"
                        : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                    }`}
                >
                  <input
                    type="radio"
                    value={option.value}
                    {...register("contactMethod")}
                    className="sr-only"
                  />
                  <Icon
                    size={18}
                    className={checked ? "text-blue-600 dark:text-blue-400" : "text-gray-400"}
                  />
                  <span
                    className={`text-xs font-semibold ${
                      checked ? "text-blue-700 dark:text-blue-300" : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {option.label}
                  </span>
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 leading-tight">
                    {option.description}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.contactMethod && (
            <p className="text-xs text-red-500 dark:text-red-400 mt-1">
              {errors.contactMethod.message}
            </p>
          )}
        </fieldset>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Controller
            name="visitDate"
            control={control}
            render={({ field }) => (
              <BookingCalendar
                value={field.value}
                onChange={field.onChange}
                error={errors.visitDate?.message}
              />
            )}
          />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Time <span className="text-red-500">*</span>
            </label>
            <select
              {...register("visitTime")}
              className={`border rounded-xl px-3 py-2 text-sm bg-white dark:bg-gray-800
                text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2
                focus:ring-blue-500 focus:border-transparent ${
                  errors.visitTime
                    ? "border-red-400 dark:border-red-800"
                    : "border-gray-300 dark:border-gray-700"
                }`}
            >
              <option value="">Select time...</option>
              {BOOKING_TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            {errors.visitTime && (
              <p className="text-xs text-red-500 dark:text-red-400">{errors.visitTime.message}</p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Message (optional)
          </label>
          <textarea
            {...register("message")}
            rows={2}
            placeholder="Any questions or special requests..."
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-xl text-sm
              bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
              focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-3">
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              {...register("termsAccepted")}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
              I agree to the{" "}
              <a
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 underline hover:no-underline"
              >
                Terms and Conditions
              </a>{" "}
              and consent to being contacted by the landlord through my selected method.
            </span>
          </label>
          {errors.termsAccepted && (
            <p className="text-xs text-red-500 dark:text-red-400 mt-1">
              {errors.termsAccepted.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          loading={isSubmitting}
          disabled={!isValid || !termsAccepted || isSubmitting}
          fullWidth
          size="lg"
        >
          Confirm booking request
        </Button>
        {(!isValid || !termsAccepted) && (
          <p className="text-[11px] text-center text-gray-400 dark:text-gray-500">
            Complete all required fields, choose a future visit date, and accept the Terms and Conditions to submit.
          </p>
        )}
      </form>
    </Modal>
  );
}
