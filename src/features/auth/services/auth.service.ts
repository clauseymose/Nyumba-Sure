import { signIn } from "next-auth/react";

export async function loginUser(email: string, password: string) {
  const result = await signIn("credentials", {
    email,
    password,
    redirect: false,
  });

  return result; // caller handles result.error
}

export async function registerLandlord(data: object) {
  const res = await fetch("/api/landlords/register", {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(data),
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Registration failed");
  return json;
}