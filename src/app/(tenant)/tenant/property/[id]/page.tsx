"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PropertyWithLandlord } from "@/features/properties/types/property.types";
import { fetchPropertyById } from "@/features/properties/services/property.service";
import { PropertyGalleryLazy as PropertyGallery } from "@/features/properties/components/PropertyGalleryLazy";
import { PropertyDetails } from "@/features/properties/components/PropertyDetails";
import { BookingModal } from "@/features/bookings/components/BookingModal";
import { MessageModal } from "@/features/messaging/components/MessageModal";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/Button";
import { CalendarCheck, MessageCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [property,      setProperty]      = useState<PropertyWithLandlord | null>(null);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState<string | null>(null);
  const [bookingOpen,   setBookingOpen]   = useState(false);
  const [messageOpen,   setMessageOpen]   = useState(false);

  useEffect(() => {
    fetchPropertyById(id)
      .then((d) => setProperty(d.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState message="Loading property..." />;
  if (error || !property) return <ErrorState message={error ?? "Property not found"} />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <Link
        href="/tenant"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800
          mb-6 transition-colors"
      >
        <ArrowLeft size={15} />
        Back to listings
      </Link>

      <PropertyGallery images={property.images} title={property.title} />

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <PropertyDetails property={property} />
        </div>

        <aside className="space-y-3">
          <Button
            fullWidth
            size="lg"
            onClick={() => setBookingOpen(true)}
            className="flex items-center gap-2"
          >
            <CalendarCheck size={18} />
            Book site visit
          </Button>
          <Button
            fullWidth
            size="lg"
            variant="outline"
            onClick={() => setMessageOpen(true)}
            className="flex items-center gap-2"
          >
            <MessageCircle size={18} />
            Ask landlord
          </Button>
        </aside>
      </div>

      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        propertyId={property.id}
        landlordId={property.landlordId}
        propertyTitle={property.title}
      />

      <MessageModal
        isOpen={messageOpen}
        onClose={() => setMessageOpen(false)}
        propertyId={property.id}
        landlordId={property.landlordId}
        propertyTitle={property.title}
      />
    </div>
  );
}