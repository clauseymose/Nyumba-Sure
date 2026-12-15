"use client";

import { useRouter } from "next/navigation";
import { PropertyFormLazy as PropertyForm } from "@/features/properties/components/PropertyFormLazy";import { createProperty } from "@/features/properties/services/property.service";
import { CreatePropertyInput } from "@/features/properties/validations/property.schema";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { useToast } from "@/hooks/useToast";

export default function CreatePropertyPage() {
  const router = useRouter();
  const toast  = useToast();

  async function handleSubmit(data: CreatePropertyInput) {
    try {
      await createProperty(data);
      toast.success("Property submitted for review!");
      router.push("/landlord/properties");
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <SectionHeader title="Add new property" subtitle="Submit for admin review before it goes live" />
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <PropertyForm onSubmit={handleSubmit} submitLabel="Submit for review" />
      </div>
    </div>
  );
}