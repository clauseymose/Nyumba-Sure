import { memo } from "react";

interface PropertyMarkerProps {
  price:      number;
  isSelected: boolean;
}

/**
 * Pure presentational marker. Mapbox GL markers are DOM elements, not React
 * nodes, so PropertyMap builds the element imperatively — but the *styling
 * decision* (selected vs not, label format) lives here as a single memoized
 * source of truth, callable from buildMarkerElement() below.
 */
export const PropertyMarker = memo(function PropertyMarker({
  price,
  isSelected,
}: PropertyMarkerProps) {
  return (
    <div
      className={`flex items-center justify-center rounded-full border-[3px] border-white
        shadow-lg text-white text-[11px] font-bold transition-transform
        ${isSelected ? "bg-blue-700 scale-125" : "bg-blue-600"}`}
      style={{ width: 36, height: 36 }}
    >
      {Math.round(price / 1000)}K
    </div>
  );
});

/**
 * Builds the raw DOM node Mapbox needs for a marker. Kept here (not in
 * PropertyMap.tsx) so marker visual logic has one home.
 */
export function buildMarkerElement(price: number, isSelected: boolean): HTMLDivElement {
  const el = document.createElement("div");
  el.style.cssText = `
    width: 36px; height: 36px; border-radius: 50%;
    background: ${isSelected ? "#1d4ed8" : "#2563eb"};
    border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.25);
    display: flex; align-items: center; justify-content: center;
    color: white; font-size: 11px; font-weight: 700; cursor: pointer;
    transform: ${isSelected ? "scale(1.2)" : "scale(1)"};
    transition: transform 0.15s ease;
  `;
  el.textContent = `${Math.round(price / 1000)}K`;
  return el;
}

/**
 * Builds the DOM node for a cluster marker (shows count of properties).
 */
export function buildClusterElement(count: number): HTMLDivElement {
  const el = document.createElement("div");
  const size = count < 10 ? 40 : count < 50 ? 48 : 56;
  el.style.cssText = `
    width: ${size}px; height: ${size}px; border-radius: 50%;
    background: #1e40af; border: 3px solid white;
    box-shadow: 0 2px 10px rgba(0,0,0,0.3);
    display: flex; align-items: center; justify-content: center;
    color: white; font-size: 13px; font-weight: 700; cursor: pointer;
  `;
  el.textContent = String(count);
  return el;
}