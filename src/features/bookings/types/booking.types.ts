import type { ContactMethod } from "../validations/booking.schema";

export interface BookingWithProperty {
  id:            string;
  propertyId:    string;
  landlordId:    string;
  tenantName:    string;
  tenantPhone:   string;
  tenantEmail:   string | null;
  contactMethod: ContactMethod;
  termsAccepted: boolean;
  visitDate:     string;
  visitTime:     string;
  message:       string | null;
  status:        string;
  createdAt:     Date;
  updatedAt:     Date;
  property:      { id: string; title: string; address: string };
}

export interface CreateBookingData {
  propertyId:    string;
  landlordId:    string;
  tenantName:    string;
  tenantPhone:   string;
  tenantEmail?:  string;
  contactMethod: ContactMethod;
  termsAccepted: boolean;
  visitDate:     string;
  visitTime:     string;
  message?:      string;
}
