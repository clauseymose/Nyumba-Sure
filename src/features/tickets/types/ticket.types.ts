export interface TicketWithDetails {
  id:              string;
  landlordId:      string;
  assignedAdminId: string | null;
  subject:         string;
  message:         string;
  status:          string;
  priority:        string;
  createdAt:       Date;
  updatedAt:       Date;
  landlord:        { id: string; fullLegalName: string | null; email: string; phoneNumber: string | null };
  assignedAdmin:   { id: string; fullLegalName: string | null; email: string } | null;
  replies:         TicketReply[];
}

export interface TicketReply {
  id:        string;
  ticketId:  string;
  authorId:  string;
  message:   string;
  createdAt: Date;
  author:    { id: string; fullLegalName: string | null; role: string };
}

export interface CreateTicketData {
  subject:  string;
  message:  string;
  priority: "low" | "medium" | "high" | "urgent";
}