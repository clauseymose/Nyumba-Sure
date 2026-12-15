import { BookingWithProperty } from "../types/booking.types";
import { Table } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { CONTACT_METHOD_LABELS } from "../validations/booking.schema";

const STATUS_VARIANTS: Record<string, any> = {
  pending:   "warning",
  confirmed: "success",
  cancelled: "danger",
  completed: "info",
};

interface BookingTableProps {
  bookings: BookingWithProperty[];
}

export function BookingTable({ bookings }: BookingTableProps) {
  return (
    <Table
      keyField="id"
      data={bookings}
      emptyMessage="No bookings yet"
      columns={[
        { key: "tenantName",   header: "Tenant" },
        { key: "property",     header: "Property",   render: (b) => b.property.title },
        { key: "visitDate",    header: "Date",        render: (b) => b.visitDate },
        { key: "visitTime",    header: "Time" },
        { key: "tenantPhone",  header: "Phone",
          render: (b) => <a href={`tel:${b.tenantPhone}`} className="text-blue-600 hover:underline">{b.tenantPhone}</a> },
        { key: "contactMethod", header: "Preferred contact",
          render: (b) => CONTACT_METHOD_LABELS[b.contactMethod] ?? b.contactMethod },
        { key: "status",       header: "Status",
          render: (b) => <Badge label={b.status} variant={STATUS_VARIANTS[b.status]} /> },
      ]}
    />
  );
}