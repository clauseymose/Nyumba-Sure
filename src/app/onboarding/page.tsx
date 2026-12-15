"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { PropertyForm } from "@/features/properties/components/PropertyForm";
import { createProperty } from "@/features/properties/services/property.service";
import { CreatePropertyInput } from "@/features/properties/validations/property.schema";
import { useToast } from "@/hooks/useToast";
import { Building2 } from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const toast  = useToast();
  const { data: session } = useSession();

  async function handleSubmit(data: CreatePropertyInput) {
    try {
      await createProperty(data);
      toast.success("Property submitted for review!");
      router.push("/landlord");
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <Building2 size={36} className="text-blue-600 mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-gray-900">Add your first property</h1>
          <p className="text-sm text-gray-500 mt-1">
            It will be reviewed by an admin before going live
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <PropertyForm onSubmit={handleSubmit} submitLabel="Submit for review" />
        </div>
      </div>
    </div>
  );
}