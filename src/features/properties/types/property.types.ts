import { PropertyStatus } from "@prisma/client";
import { Property, User, Booking } from "@prisma/client";

export interface PropertyLandlord {
  id:            string;
  fullLegalName: string | null;
  phoneNumber:   string | null;
  email:         string;
}


export interface PropertyWithLandlord {
  id:             string;
  landlordId:     string;
  title:          string;
  description:    string;
  price:          number;
  bedrooms:       number;
  bathrooms:      number;
  area:           number;
  address:        string;
  city:           string;
  state:          string;
  zipCode:        string;
  estate:         string | null;
  amenities:      string[];
  images:         string[];
  status:         PropertyStatus;
  createdAt:      Date;
  updatedAt:      Date;
  reviewedBy:     string | null;
  reviewedAt:     Date | null;
  rejectionReason: string | null;
  landlord:       PropertyLandlord;
  _count?:        { bookings: number; messages?: number };

}

export interface PropertyWithLandlord extends Property {
  landlord: Pick<User, "id" | "fullLegalName" | "phoneNumber" | "email">;
  _count?: { bookings: number; messages?: number };
}

export interface CreatePropertyData {
  title:       string;
  description: string;
  price:       number;
  bedrooms:    number;
  bathrooms:   number;
  area:        number;
  address:     string;
  city:        string;
  state:       string;
  zipCode:     string;
  estate?:     string;
  amenities:   string[];
  images:      string[];
  latitude?:   number;
  longitude?:  number;
}