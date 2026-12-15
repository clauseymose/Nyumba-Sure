"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, RegisterInput } from "../validations/auth.schema";
import { registerLandlord } from "../services/auth.service";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/hooks/useToast";

const OWNERSHIP_OPTIONS = [
  { value: "direct_owner",   label: "Direct Owner" },
  { value: "property_agent", label: "Property Agent" },
  { value: "caretaker",      label: "Caretaker / Manager" },
];

export function RegisterForm() {
  const router = useRouter();
  const toast  = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(data: RegisterInput) {
    try {
      const result = await registerLandlord(data);

      if (result.requiresEmailVerification) {
        toast.success("Account created! Please verify your email.");
        router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
      } else {
        toast.success("Registration submitted! Await admin verification.");
        router.push("/login");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Full legal name"
          placeholder="As on your ID"
          error={errors.fullLegalName?.message}
          required
          {...register("fullLegalName")}
        />
        <Input
          label="Phone number"
          type="tel"
          placeholder="+254 7XX XXX XXX"
          error={errors.phoneNumber?.message}
          required
          {...register("phoneNumber")}
        />
      </div>

      <Input
        label="Email address"
        type="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        required
        {...register("email")}
      />

      <Input
        label="National ID number"
        placeholder="e.g. 12345678"
        error={errors.nationalId?.message}
        required
        {...register("nationalId")}
      />

      <Input
        label="Business / Company name"
        placeholder="Optional"
        error={errors.businessName?.message}
        {...register("businessName")}
      />

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">
          Property ownership type <span className="text-red-500">*</span>
        </label>
        <select
          {...register("propertyOwnership")}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
            focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select type...</option>
          {OWNERSHIP_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        {errors.propertyOwnership && (
          <p className="text-xs text-red-500">{errors.propertyOwnership.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Password"
          type="password"
          placeholder="Min 8 characters"
          error={errors.password?.message}
          required
          {...register("password")}
        />
        <Input
          label="Confirm password"
          type="password"
          placeholder="Re-enter password"
          error={errors.confirmPassword?.message}
          required
          {...register("confirmPassword")}
        />
      </div>

      <Button type="submit" loading={isSubmitting} fullWidth size="lg">
        Create account
      </Button>
    </form>
  );
}