"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PropertyForm } from "@/features/properties/components/PropertyForm";
import { fetchPropertyById, updateProperty } from "@/features/properties/services/property.service";
import { CreatePropertyInput } from "@/features/properties/validations/property.schema";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { LoadingState } from "@/components/shared/LoadingState";
import { useToast } from "@/hooks/useToast";

export default function EditPropertyPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast  = useToast();
  const [property, setProperty] = useState<any>(null);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    fetchPropertyById(id)
      .then((d) => setProperty(d.data))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSubmit(data: CreatePropertyInput) {
    try {
      await updateProperty(id, data);
      toast.success("Property updated and resubmitted for review.");
      router.push("/landlord/properties");
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  if (loading) return <LoadingState />;
  if (!property) return <p className="text-gray-500">Property not found.</p>;

  return (
    <div className="max-w-2xl space-y-6">
      <SectionHeader title="Edit property" subtitle="Changes will go back to pending review" />
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <PropertyForm defaultValues={property} onSubmit={handleSubmit} submitLabel="Save changes" />
      </div>
    </div>
  );
}