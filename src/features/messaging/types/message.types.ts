export interface MessageWithProperty {
  id:          string;
  propertyId:  string;
  landlordId:  string;
  senderName:  string;
  senderPhone: string | null;
  senderEmail: string | null;
  message:     string;
  read:        boolean;
  createdAt:   Date;
  property:    { id: string; title: string };
}

export interface SendMessageData {
  propertyId:   string;
  landlordId:   string;
  senderName:   string;
  senderPhone?: string;
  senderEmail?: string;
  message:      string;
}