"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { PropertyFilters } from "@/types/api.types";
import { PropertyWithLandlord } from "../types/property.types";
import { useDebounce } from "@/hooks/useDebounce";

export function useProperties(initialFilters: PropertyFilters = {}) {
  const [properties, setProperties] = useState<PropertyWithLandlord[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total,      setTotal]      = useState(0);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState<string | null>(null);
  const [filters,    setFiltersState] = useState<PropertyFilters>({
    page: 1, limit: 12, ...initialFilters,
  });

  const abortRef        = useRef<AbortController | null>(null);
  const debouncedSearch = useDebounce(filters.search, 400);

  const load = useCallback(async () => {
    // Cancel previous in-flight request
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      const merged = { ...filters, search: debouncedSearch };
      Object.entries(merged).forEach(([k, v]) => {
        if (Array.isArray(v)) {
          if (v.length > 0) params.set(k, v.join(","));
        } else if (v !== undefined && v !== null && v !== "") {
          params.set(k, String(v));
        }
      });

      const res = await fetch(`/api/properties?${params.toString()}`, {
        signal: abortRef.current.signal,
      });

      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();

      setProperties(data.data     ?? []);
      setTotalPages(data.pagination?.totalPages ?? 1);
      setTotal(     data.pagination?.total      ?? 0);
    } catch (e: unknown) {
      if ((e as Error).name === "AbortError") return; // ignore cancelled requests
      setError(e instanceof Error ? e.message : "Error loading properties");
    } finally {
      setLoading(false);
    }
  }, [filters, debouncedSearch]);

  useEffect(() => {
    load();
    return () => abortRef.current?.abort();
  }, [load]);

  const setFilters = useCallback((f: Partial<PropertyFilters>) => {
    // Replace filter fields (keeping page size) so switching between manual
    // filters and AI/map-derived filters never leaks stale geo/amenity params.
    setFiltersState((prev) => ({ page: 1, limit: prev.limit ?? 12, ...f }));
  }, []);

  const setPage = useCallback((page: number) => {
    setFiltersState((prev) => ({ ...prev, page }));
  }, []);

  return {
    properties, totalPages, total, loading, error,
    filters, setFilters, setPage, refresh: load,
  };
}