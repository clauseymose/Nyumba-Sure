"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { fetchPropertyById, deleteProperty } from "@/features/properties/services/property.service";
import { PropertyWithLandlord } from "@/features/properties/types/property.types";
import { LoadingState } from "@/components/shared/LoadingState";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { useToast } from "@/hooks/useToast";
import { getStatusVariant, getStatusLabel, formatAmenity } from "@/features/properties/utils/property.helpers";
import { formatPrice } from "@/utils/formatCurrency";
import { ArrowLeft, Edit, Trash2, Bed, Bath, Square, MapPin, CheckCircle2 } from "lucide-react";

export default function LandlordPropertyViewPage() {
  const { id }   = useParams<{ id: string }>();
  const router   = useRouter();
  const toast    = useToast();
  const [property, setProperty]       = useState<PropertyWithLandlord | null>(null);
  const [loading,  setLoading]        = useState(true);
  const [deleting, setDeleting]       = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    fetchPropertyById(id)
      .then((d) => setProperty(d.data))
      .catch(() => toast.error("Failed to load property"))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    setDeleting(true);
    try {
      await deleteProperty(id);
      toast.success("Property deleted.");
      router.push("/landlord/properties");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <LoadingState />;
  if (!property) return (
    <div className="text-center py-16 text-gray-500">
      Property not found.
      <Link href="/landlord/properties" className="block mt-2 text-blue-600 hover:underline text-sm">
        Back to properties
      </Link>
    </div>
  );

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/landlord/properties" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500">
          <ArrowLeft size={18} />
        </Link>
        <SectionHeader
          title={property.title}
          subtitle={`${property.city}${property.estate ? `, ${property.estate}` : ""}`}
          action={
            <div className="flex gap-2">
              <Link href={`/landlord/properties/${id}/edit`}>
                <Button size="sm" variant="outline">
                  <Edit size={14} /> Edit
                </Button>
              </Link>
              <Button
                size="sm"
                variant="danger"
                loading={deleting}
                onClick={handleDelete}
              >
                <Trash2 size={14} />
                {confirmDelete ? "Confirm delete" : "Delete"}
              </Button>
              {confirmDelete && (
                <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
                  Cancel
                </Button>
              )}
            </div>
          }
        />
      </div>

      <div className="flex items-center gap-3">
        <Badge label={getStatusLabel(property.status)} variant={getStatusVariant(property.status)} />
        <span className="text-lg font-bold text-blue-600">{formatPrice(property.price)}/mo</span>
      </div>

      {property.images.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {property.images.map((img, i) => (
            <div key={i} className="relative aspect-video rounded-xl overflow-hidden">
              <Image src={img} alt={`Image ${i + 1}`} fill className="object-cover" sizes="200px" />
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
        <div className="flex gap-6 text-sm text-gray-600">
          <span className="flex items-center gap-1.5"><Bed    size={15} className="text-blue-500" />{property.bedrooms} bed{property.bedrooms !== 1 ? "s" : ""}</span>
          <span className="flex items-center gap-1.5"><Bath   size={15} className="text-blue-500" />{property.bathrooms} bath</span>
          {property.area > 0 && (
            <span className="flex items-center gap-1.5"><Square size={15} className="text-blue-500" />{property.area}m²</span>
          )}
        </div>
        <p className="flex items-center gap-1.5 text-sm text-gray-500">
          <MapPin size={14} />{property.address}, {property.city}, {property.state}
        </p>
        <p className="text-sm text-gray-700 leading-relaxed">{property.description}</p>
        {property.amenities.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-gray-800 mb-2">Amenities</p>
            <div className="flex flex-wrap gap-2">
              {property.amenities.map((a) => (
                <span key={a} className="flex items-center gap-1 text-xs bg-green-50 text-green-700 px-2.5 py-1 rounded-full">
                  <CheckCircle2 size={11} />
                  {formatAmenity(a)}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {property.status === "rejected" && property.rejectionReason && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          <p className="font-semibold mb-1">Rejection reason:</p>
          <p>{property.rejectionReason}</p>
        </div>
      )}
    </div>
  );
}