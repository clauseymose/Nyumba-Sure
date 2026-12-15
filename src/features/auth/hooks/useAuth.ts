"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { UserRole } from "@prisma/client";
import { ROLE_REDIRECTS } from "@/lib/permissions";

export function useAuth() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const isLoading      = status === "loading";
  const isAuthenticated = status === "authenticated";
  const user           = session?.user;
  const role           = user?.role as UserRole | undefined;

  function redirectByRole() {
    if (!role) return;
    window.location.assign(ROLE_REDIRECTS[role]);
  }

  return { user, role, isLoading, isAuthenticated, redirectByRole, session };
}