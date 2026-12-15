"use client";

import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import {
  fetchPropertiesByRadius,
  fetchPropertiesByBounds,
} from "../services/geo-search";
import {
  PropertyMapPin,
  MapBounds,
  RadiusOption,
  MapViewMode,
} from "../types/map.types";
import { useDebounce } from "@/hooks/useDebounce";

interface UseMapSearchOptions {
  initialCenter?: { lat: number; lng: number };
  initialRadius?: RadiusOption;
}

const DEFAULT_CENTER = { lat: -1.286389, lng: 36.817223 }; // generic fallback only — not a hardcoded "estate"

export function useMapSearch(options: UseMapSearchOptions = {}) {
  const [center, setCenter]       = useState(options.initialCenter ?? DEFAULT_CENTER);
  const [radius, setRadius]       = useState<RadiusOption>(options.initialRadius ?? 5);
  const [bounds, setBounds]       = useState<MapBounds | null>(null);
  const [searchMode, setSearchMode] = useState<"radius" | "bounds">("radius");

  const [pins,    setPins]    = useState<PropertyMapPin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<MapViewMode>("split");

  const abortRef = useRef<AbortController | null>(null);

  // Debounce bounds changes (panning fires moveend rapidly) — radius/center
  // changes are deliberate user actions (click radius pill / drop pin) and
  // don't need debouncing.
  const debouncedBounds = useDebounce(bounds, 350);

  const load = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const results = searchMode === "radius"
        ? await fetchPropertiesByRadius(
            { latitude: center.lat, longitude: center.lng, radiusKm: radius },
            controller.signal
          )
        : debouncedBounds
          ? await fetchPropertiesByBounds(debouncedBounds, controller.signal)
          : [];

      setPins(results);
    } catch (e: unknown) {
      if ((e as Error).name === "AbortError") return;
      setError(e instanceof Error ? e.message : "Failed to load properties");
    } finally {
      setLoading(false);
    }
  }, [searchMode, center, radius, debouncedBounds]);

  useEffect(() => {
    load();
    return () => abortRef.current?.abort();
  }, [load]);

  const selectFromMap = useCallback((id: string | null) => {
    setSelectedPropertyId(id);
  }, []);

  const selectFromList = useCallback((id: string | null) => {
    setSelectedPropertyId(id);
  }, []);

  const dropPinAt = useCallback((lat: number, lng: number) => {
    setSearchMode("radius");
    setCenter({ lat, lng });
  }, []);

  const handleBoundsChange = useCallback((newBounds: MapBounds) => {
    // Only switch to bounds-driven search if the user hasn't pinned a radius point
    if (searchMode === "bounds") setBounds(newBounds);
  }, [searchMode]);

  const switchToBoundsMode = useCallback(() => {
    setSearchMode("bounds");
  }, []);

  const selectedPin = useMemo(
    () => pins.find((p) => p.id === selectedPropertyId) ?? null,
    [pins, selectedPropertyId]
  );

  return {
    center, radius, setRadius, dropPinAt,
    searchMode, switchToBoundsMode, handleBoundsChange,
    pins, loading, error, refresh: load,
    selectedPropertyId, selectedPin, selectFromMap, selectFromList,
    viewMode, setViewMode,
  };
}