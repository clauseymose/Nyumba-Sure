"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useMapboxLoader } from "../hooks/useMapboxLoader";
import { MapSkeleton } from "@/components/ui/skeletons/MapSkeleton";
import { LocationSearchBar } from "./LocationSearchBar";
import { MapPin as PinIcon, AlertTriangle } from "lucide-react";

interface PropertyLocationPickerProps {
  initialLat?: number;
  initialLng?: number;
  /** Controlled coordinates — when these change (e.g. from manual address
   *  entry) the map flies to the new point and moves the pin. */
  lat?:        number;
  lng?:        number;
  onPick:      (lat: number, lng: number, options?: { approximate?: boolean }) => void;
}

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";
const DEFAULT_CENTER = { lat: -1.286389, lng: 36.817223 };

export function PropertyLocationPicker({
  initialLat,
  initialLng,
  lat,
  lng,
  onPick,
}: PropertyLocationPickerProps) {
  const { loaded, error } = useMapboxLoader();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef        = useRef<any>(null);
  const markerRef     = useRef<any>(null);
  const onPickRef     = useRef(onPick);
  onPickRef.current   = onPick;

  const startLat = lat ?? initialLat;
  const startLng = lng ?? initialLng;

  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: startLat ?? DEFAULT_CENTER.lat,
    lng: startLng ?? DEFAULT_CENTER.lng,
  });
  const coordsRef = useRef(coords);
  coordsRef.current = coords;

  const hasSelection = startLat !== undefined && startLng !== undefined;

  const placeMarker = useCallback((latVal: number, lngVal: number) => {
    const mapboxgl = window.mapboxgl;
    if (!mapRef.current) return;

    if (markerRef.current) markerRef.current.remove();

    const el = document.createElement("div");
    el.style.cssText = `
      width: 32px; height: 32px; border-radius: 50%; background: #2563eb;
      border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    `;

    markerRef.current = new mapboxgl.Marker({ element: el, draggable: true })
      .setLngLat([lngVal, latVal])
      .addTo(mapRef.current);

    markerRef.current.on("dragend", () => {
      const pos = markerRef.current.getLngLat();
      setCoords({ lat: pos.lat, lng: pos.lng });
      onPickRef.current(pos.lat, pos.lng, { approximate: false });
    });
  }, []);

  const removeMarker = useCallback(() => {
    if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!loaded || !containerRef.current || mapRef.current || !MAPBOX_TOKEN) return;

    const mapboxgl = window.mapboxgl;
    mapboxgl.accessToken = MAPBOX_TOKEN;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style:     "mapbox://styles/mapbox/streets-v12",
      center:    [coordsRef.current.lng, coordsRef.current.lat],
      zoom:      13,
    });

    map.on("click", (e: any) => {
      const { lat: clickedLat, lng: clickedLng } = e.lngLat;
      setCoords({ lat: clickedLat, lng: clickedLng });
      onPickRef.current(clickedLat, clickedLng, { approximate: false });
      placeMarker(clickedLat, clickedLng);
    });

    map.on("load", () => {
      if (startLat !== undefined && startLng !== undefined) {
        placeMarker(startLat, startLng);
      }
    });

    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; markerRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  // Sync external (controlled) coordinates — e.g. when location details are
  // typed manually and geocoded, or when reverse geocoding returns a point.
  useEffect(() => {
    if (lat === undefined || lng === undefined) return;
    setCoords({ lat, lng });
    if (!mapRef.current) return;

    if (markerRef.current) {
      markerRef.current.setLngLat([lng, lat]);
    } else {
      placeMarker(lat, lng);
    }
    mapRef.current.flyTo({ center: [lng, lat], zoom: 15 });
  }, [lat, lng, placeMarker]);

  function handleLocationFound(result: { latitude: number; longitude: number }) {
    setCoords({ lat: result.latitude, lng: result.longitude });
    // A search result resolves to the general area, not the exact plot —
    // surface it as approximate so the landlord can refine the pin.
    onPickRef.current(result.latitude, result.longitude, { approximate: true });
    if (mapRef.current) {
      mapRef.current.flyTo({ center: [result.longitude, result.latitude], zoom: 15 });
      placeMarker(result.latitude, result.longitude);
    }
  }

  if (!MAPBOX_TOKEN) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-700
        p-6 flex flex-col items-center gap-2 text-gray-400 dark:text-gray-500 text-center">
        <AlertTriangle size={24} />
        <p className="text-sm">Map unavailable — set NEXT_PUBLIC_MAPBOX_TOKEN to enable location pinning.</p>
      </div>
    );
  }

  if (error) return <p className="text-sm text-red-500">Failed to load map.</p>;
  if (!loaded) return <MapSkeleton />;

  return (
    <div className="space-y-2">
      <LocationSearchBar onLocationFound={handleLocationFound} />
      <div ref={containerRef} className="w-full h-64 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800" />
      <p className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
        <PinIcon size={12} />
        Click on the map or drag the pin to mark your property&apos;s exact location. Searching a name gives an approximate point.
      </p>
    </div>
  );
}
