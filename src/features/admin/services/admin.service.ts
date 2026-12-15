export async function fetchAdminStats() {
  const res = await fetch("/api/admin/stats");
  if (!res.ok) throw new Error("Failed to fetch stats");
  return res.json();
}

export async function fetchAllUsers() {
  const res = await fetch("/api/admin/users");
  if (!res.ok) throw new Error("Failed to fetch users");
  return res.json();
}

export async function approveProperty(id: string) {
  const res = await fetch(`/api/properties/${id}/approve`, { method: "PATCH" });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Failed to approve");
  return json;
}

export async function rejectProperty(id: string, reason: string) {
  const res = await fetch(`/api/properties/${id}/reject`, {
    method:  "PATCH",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ reason }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Failed to reject");
  return json;
}

export async function verifyLandlord(landlordId: string) {
  const res = await fetch("/api/landlords/verify", {
    method:  "PATCH",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ landlordId, action: "verify" }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Failed to verify");
  return json;
}

export async function rejectLandlord(landlordId: string) {
  const res = await fetch("/api/landlords/verify", {
    method:  "PATCH",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ landlordId, action: "reject" }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Failed to reject");
  return json;
}