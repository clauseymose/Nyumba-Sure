import { SendMessageData } from "../types/message.types";

export async function sendMessage(data: SendMessageData) {
  const res = await fetch("/api/messages", {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Failed to send message");
  return json;
}

export async function fetchLandlordMessages() {
  const res = await fetch("/api/messages/landlord");
  if (!res.ok) throw new Error("Failed to fetch messages");
  return res.json();
}

export async function markMessageRead(id: string) {
  const res = await fetch(`/api/messages/${id}`, { method: "PATCH" });
  if (!res.ok) throw new Error("Failed to mark message as read");
  return res.json();
}