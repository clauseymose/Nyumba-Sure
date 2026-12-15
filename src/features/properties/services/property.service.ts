import { PropertyFilters } from "@/types/api.types";
import { CreatePropertyInput } from "../validations/property.schema";

export async function fetchProperties(filters: PropertyFilters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (Array.isArray(v)) {
      if (v.length > 0) params.set(k, v.join(","));
    } else if (v !== undefined && v !== null && v !== "") {
      params.set(k, String(v));
    }
  });

  const res = await fetch(`/api/properties?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch properties");
  return res.json();
}

export async function fetchPropertyById(id: string) {
  const res = await fetch(`/api/properties/${id}`);
  if (!res.ok) throw new Error("Property not found");
  return res.json();
}

export async function createProperty(data: CreatePropertyInput) {
  const res = await fetch("/api/properties", {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Failed to create property");
  return json;
}

export async function updateProperty(id: string, data: Partial<CreatePropertyInput>) {
  const res = await fetch(`/api/properties/${id}`, {
    method:  "PATCH",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Failed to update property");
  return json;
}

export async function deleteProperty(id: string) {
  const res = await fetch(`/api/properties/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete property");
  return res.json();
}