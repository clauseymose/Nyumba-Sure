"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useMapboxLoader } from "../hooks/useMapboxLoader";
import { MapSkeleton } from "@/components/ui/skeletons/MapSkeleton";
import { LocationSearchBar } from "./LocationSearchBar";
import { MapPin as PinIcon, AlertTriangle } from "lucide-react";

interface PropertyLocationPickerProps {
  initialLat?: number;
  initialLng?: number;
  onPick:      (lat: number, lng: number) => void;
}

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";

export function PropertyLocationPicker({ initialLat, initialLng, onPick }: PropertyLocationPickerProps) {
  const { loaded, error } = useMapboxLoader();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef        = useRef<any>(null);
  const markerRef      = useRef<any>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: initialLat ?? -1.286389,
    lng: initialLng ?? 36.817223,
  });

  const placeMarker = useCallback((lat: number, lng: number) => {
    const mapboxgl = window.mapboxgl;
    if (!mapRef.current) return;

    if (markerRef.current) markerRef.current.remove();

    const el = document.createElement("div");
    el.style.cssText = `
      width: 32px; height: 32px; border-radius: 50%; background: #2563eb;
      border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    `;

    markerRef.current = new mapboxgl.Marker({ element: el, draggable: true })
      .setLngLat([lng, lat])
      .addTo(mapRef.current);

    markerRef.current.on("dragend", () => {
      const pos = markerRef.current.getLngLat();
      setCoords({ lat: pos.lat, lng: pos.lng });
      onPick(pos.lat, pos.lng);
    });
  }, [onPick]);

  useEffect(() => {
    if (!loaded || !containerRef.current || mapRef.current || !MAPBOX_TOKEN) return;

    const mapboxgl = window.mapboxgl;
    mapboxgl.accessToken = MAPBOX_TOKEN;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style:     "mapbox://styles/mapbox/streets-v12",
      center:    [coords.lng, coords.lat],
      zoom:      13,
    });

    map.on("click", (e: any) => {
      const { lat, lng } = e.lngLat;
      setCoords({ lat, lng });
      onPick(lat, lng);
      placeMarker(lat, lng);
    });

    map.on("load", () => placeMarker(coords.lat, coords.lng));

    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  function handleLocationFound(result: { latitude: number; longitude: number }) {
    setCoords({ lat: result.latitude, lng: result.longitude });
    onPick(result.latitude, result.longitude);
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
        <p className="text-xs">You can still submit the property without exact coordinates.</p>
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
        Click on the map or search above to drop a pin at your property&apos;s exact location.
      </p>
    </div>
  );
}