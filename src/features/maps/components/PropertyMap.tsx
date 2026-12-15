"use client";

import { useEffect, useRef, useState, useCallback, memo } from "react";
import { useMapboxLoader } from "../hooks/useMapboxLoader";
import { PropertyMapPin, MapBounds } from "../types/map.types";
import { buildMarkerElement, buildClusterElement } from "./PropertyMarker";
import { MapSkeleton } from "@/components/ui/skeletons/MapSkeleton";
import { PropertyPopup } from "./PropertyPopup";
import { AlertTriangle } from "lucide-react";

interface PropertyMapProps {
  pins:            PropertyMapPin[];
  center:          { lat: number; lng: number };
  zoom?:           number;
  onBoundsChange?: (bounds: MapBounds) => void;
  onPinDrop?:      (lat: number, lng: number) => void;
  selectedId:      string | null;
  onSelectPin:     (id: string | null) => void;
  /** When true, clicking the map drops a search pin instead of just panning */
  pinDropMode?:    boolean;
}

const MAPBOX_TOKEN  = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";
const CLUSTER_SOURCE_ID = "properties-cluster-source";

export const PropertyMap = memo(function PropertyMap({
  pins,
  center,
  zoom = 12,
  onBoundsChange,
  onPinDrop,
  selectedId,
  onSelectPin,
  pinDropMode = false,
}: PropertyMapProps) {
  const { loaded, error } = useMapboxLoader();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef        = useRef<any>(null);
  const markersRef     = useRef<Map<string, any>>(new Map());
  const searchPinRef    = useRef<any>(null);
  const [activePin, setActivePin] = useState<PropertyMapPin | null>(null);
  const [mapReady, setMapReady]   = useState(false);

  // ── Initialize map once ──
  useEffect(() => {
    if (!loaded || !containerRef.current || mapRef.current || !MAPBOX_TOKEN) return;

    const mapboxgl = window.mapboxgl;
    mapboxgl.accessToken = MAPBOX_TOKEN;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style:     "mapbox://styles/mapbox/light-v11",
      center:    [center.lng, center.lat],
      zoom,
    });

    map.addControl(new mapboxgl.NavigationControl(), "top-right");

    map.on("load", () => {
      // Native clustering source — empty initially, populated by the effect below
      map.addSource(CLUSTER_SOURCE_ID, {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius:  50,
      });

      map.addLayer({
        id: "clusters",
        type: "circle",
        source: CLUSTER_SOURCE_ID,
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "#1e40af",
          "circle-radius": ["step", ["get", "point_count"], 18, 10, 22, 50, 28],
          "circle-stroke-width": 3,
          "circle-stroke-color": "#ffffff",
        },
      });

      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: CLUSTER_SOURCE_ID,
        filter: ["has", "point_count"],
        layout: {
          "text-field": "{point_count_abbreviated}",
          "text-size": 13,
          "text-font": ["DIN Pro Bold", "Arial Unicode MS Bold"],
        },
        paint: { "text-color": "#ffffff" },
      });

      map.on("click", "clusters", (e: any) => {
        const features = map.queryRenderedFeatures(e.point, { layers: ["clusters"] });
        const clusterId = features[0]?.properties?.cluster_id;
        if (clusterId == null) return;
        map.getSource(CLUSTER_SOURCE_ID).getClusterExpansionZoom(clusterId, (err: any, zoomLevel: number) => {
          if (err) return;
          map.easeTo({ center: features[0].geometry.coordinates, zoom: zoomLevel });
        });
      });

      setMapReady(true);
    });

    if (onBoundsChange) {
      map.on("moveend", () => {
        const b = map.getBounds();
        onBoundsChange({ north: b.getNorth(), south: b.getSouth(), east: b.getEast(), west: b.getWest() });
      });
    }

    if (pinDropMode && onPinDrop) {
      map.on("click", (e: any) => {
        // Ignore clicks on cluster layer (handled above)
        const features = map.queryRenderedFeatures(e.point, { layers: ["clusters"] });
        if (features.length > 0) return;
        onPinDrop(e.lngLat.lat, e.lngLat.lng);
      });
    }

    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  // ── Recenter on center prop change ──
  useEffect(() => {
    if (mapRef.current && mapReady) {
      mapRef.current.flyTo({ center: [center.lng, center.lat], zoom, duration: 500 });
    }
  }, [center.lat, center.lng, zoom, mapReady]);

  // ── Update the search-pin marker (the user-dropped point) ──
  useEffect(() => {
    if (!mapRef.current || !mapReady || !pinDropMode) return;
    const mapboxgl = window.mapboxgl;

    if (searchPinRef.current) searchPinRef.current.remove();

    const el = document.createElement("div");
    el.style.cssText = `
      width: 18px; height: 18px; border-radius: 50%; background: #ef4444;
      border: 3px solid white; box-shadow: 0 0 0 6px rgba(239,68,68,0.25);
    `;
    searchPinRef.current = new mapboxgl.Marker({ element: el })
      .setLngLat([center.lng, center.lat])
      .addTo(mapRef.current);
  }, [center.lat, center.lng, mapReady, pinDropMode]);

  // ── Sync cluster source data when pin LIST changes (not on selection change) ──
  useEffect(() => {
    if (!mapRef.current || !mapReady) return;
    const source = mapRef.current.getSource(CLUSTER_SOURCE_ID);
    if (!source) return;

    source.setData({
      type: "FeatureCollection",
      features: pins.map((p) => ({
        type: "Feature",
        properties: { id: p.id, price: p.price },
        geometry: { type: "Point", coordinates: [p.longitude, p.latitude] },
      })),
    });
  }, [pins, mapReady]);

  // ── Render individual (unclustered) markers, diffed by id ──
  // Mapbox's cluster layer handles the *visual clustering of dots*, but for
  // interactivity (click to open popup, draggable selection state) each
  // unclustered point still needs a real Marker. We diff against the
  // previous render so unchanged pins never get their DOM rebuilt.
  const syncMarkers = useCallback(() => {
    if (!mapRef.current || !mapReady) return;
    const mapboxgl = window.mapboxgl;

    const incomingIds = new Set(pins.map((p) => p.id));

    // Remove markers for pins no longer present
    markersRef.current.forEach((marker, id) => {
      if (!incomingIds.has(id)) {
        marker.remove();
        markersRef.current.delete(id);
      }
    });

    pins.forEach((pin) => {
      const isSelected = selectedId === pin.id;
      const existing = markersRef.current.get(pin.id);

      if (existing) {
        // Marker already exists — just update its visual selected state in place
        existing.getElement().replaceWith(buildMarkerElement(pin.price, isSelected));
        return;
      }

      const el = buildMarkerElement(pin.price, isSelected);
      el.onclick = (ev: MouseEvent) => {
        ev.stopPropagation();
        setActivePin(pin);
        onSelectPin(pin.id);
      };

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([pin.longitude, pin.latitude])
        .addTo(mapRef.current);

      markersRef.current.set(pin.id, marker);
    });
  }, [pins, mapReady, selectedId, onSelectPin]);

  useEffect(() => { syncMarkers(); }, [syncMarkers]);

  // When a card is selected from the LIST side, fly to its pin and open its popup
  useEffect(() => {
    if (!selectedId || !mapReady) return;
    const pin = pins.find((p) => p.id === selectedId);
    if (!pin || !mapRef.current) return;

    setActivePin(pin);
    mapRef.current.flyTo({ center: [pin.longitude, pin.latitude], duration: 400 });
  }, [selectedId, pins, mapReady]);

  if (!MAPBOX_TOKEN) {
    return (
      <div className="w-full h-full min-h-[400px] rounded-2xl border-2 border-dashed
        border-gray-300 dark:border-gray-700 flex flex-col items-center justify-center
        gap-2 text-gray-400 dark:text-gray-500 p-6 text-center">
        <AlertTriangle size={28} />
        <p className="text-sm font-medium">Map unavailable</p>
        <p className="text-xs">Set NEXT_PUBLIC_MAPBOX_TOKEN to enable the map.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full min-h-[400px] rounded-2xl bg-red-50 dark:bg-red-950
        flex items-center justify-center text-sm text-red-600 dark:text-red-400">
        Failed to load map: {error}
      </div>
    );
  }

  if (!loaded) return <MapSkeleton />;

  return (
    <div className="relative w-full h-full min-h-[400px] rounded-2xl overflow-hidden">
      <div ref={containerRef} className="w-full h-full" />
      {activePin && (
        <PropertyPopup
          pin={activePin}
          onClose={() => { setActivePin(null); onSelectPin(null); }}
        />
      )}
    </div>
  );
});