"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";

export function useNavigateWithLoader() {
  const router  = useRouter();
  const [loading, setLoading]  = useState(false);
  const [message, setMessage]  = useState("Loading...");

  const navigate = useCallback((
    href:    string,
    options?: { message?: string; delay?: number }
  ) => {
    setMessage(options?.message ?? "Loading...");
    setLoading(true);
    setTimeout(() => {
      router.push(href);
      setTimeout(() => setLoading(false), 500);
    }, options?.delay ?? 0);
  }, [router]);

  return { navigate, loading, message };
}