import { BookingWithProperty } from "../types/booking.types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Phone, Mail, Calendar, Clock, MessageCircle } from "lucide-react";
import { updateBookingStatus } from "../services/booking.service";
import { useToast } from "@/hooks/useToast";
import { CONTACT_METHOD_LABELS } from "../validations/booking.schema";

interface BookingCardProps {
  booking:    BookingWithProperty;
  onUpdate?:  () => void;
}

const STATUS_VARIANTS: Record<string, any> = {
  pending:   "warning",
  confirmed: "success",
  cancelled: "danger",
  completed: "info",
};

const CONTACT_VARIANTS: Record<string, any> = {
  phone:    "info",
  whatsapp: "success",
  email:    "default",
};

function toWhatsAppNumber(phone: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "254" + digits.slice(1);
  return digits;
}

export function BookingCard({ booking, onUpdate }: BookingCardProps) {
  const toast = useToast();

  async function handleAction(action: "accept" | "reject") {
    try {
      await updateBookingStatus(booking.id, action);
      toast.success(action === "accept" ? "Booking confirmed!" : "Booking declined.");
      onUpdate?.();
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-5 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-gray-900 dark:text-gray-100">{booking.tenantName}</p>
          <p className="text-xs text-gray-500 line-clamp-1">{booking.property.title}</p>
        </div>
        <Badge label={booking.status} variant={STATUS_VARIANTS[booking.status]} />
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 dark:text-gray-300">
        <span className="flex items-center gap-1.5"><Calendar size={13} /> {booking.visitDate}</span>
        <span className="flex items-center gap-1.5"><Clock    size={13} /> {booking.visitTime}</span>
        <span className="flex items-center gap-1.5"><Phone    size={13} />
          <a href={`tel:${booking.tenantPhone}`} className="hover:text-blue-600">{booking.tenantPhone}</a>
        </span>
        {booking.tenantEmail && (
          <span className="flex items-center gap-1.5"><Mail size={13} />
            <a href={`mailto:${booking.tenantEmail}`} className="hover:text-blue-600">{booking.tenantEmail}</a>
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Badge
          label={`Prefers ${CONTACT_METHOD_LABELS[booking.contactMethod] ?? booking.contactMethod}`}
          variant={CONTACT_VARIANTS[booking.contactMethod] ?? "default"}
        />
        {booking.contactMethod === "whatsapp" && (
          <a
            href={`https://wa.me/${toWhatsAppNumber(booking.tenantPhone)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-green-700 dark:text-green-400 hover:underline"
          >
            <MessageCircle size={13} /> Message on WhatsApp
          </a>
        )}
      </div>

      {booking.message && (
        <p className="text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-lg p-3 italic">
          &quot;{booking.message}&quot;
        </p>
      )}

      {booking.status === "pending" && (
        <div className="flex gap-2">
          <Button size="sm" onClick={() => handleAction("accept")} fullWidth>Confirm</Button>
          <Button size="sm" variant="danger" onClick={() => handleAction("reject")} fullWidth>Decline</Button>
        </div>
      )}
    </div>
  );
}
