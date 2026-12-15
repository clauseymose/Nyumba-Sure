"use client";

import { memo } from "react";
import { RADIUS_OPTIONS, RadiusOption } from "../types/map.types";

interface RadiusSelectorProps {
  value:    RadiusOption;
  onChange: (radius: RadiusOption) => void;
}

export const RadiusSelector = memo(function RadiusSelector({ value, onChange }: RadiusSelectorProps) {
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {RADIUS_OPTIONS.map((r) => (
        <button
          key={r}
          onClick={() => onChange(r)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors
            ${value === r
              ? "bg-blue-600 text-white"
              : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
        >
          {r}km
        </button>
      ))}
    </div>
  );
});