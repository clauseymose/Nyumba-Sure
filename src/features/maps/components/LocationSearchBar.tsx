"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Search, Loader2, MapPin } from "lucide-react";
import { geocodeAddress } from "../services/geocode.service";
import { useDebounce } from "@/hooks/useDebounce";
import { GeocodeResult } from "../types/map.types";

interface LocationSearchBarProps {
  onLocationFound: (result: GeocodeResult) => void;
}

export function LocationSearchBar({ onLocationFound }: LocationSearchBarProps) {
  const [query,    setQuery]    = useState("");
  const [searching, setSearching] = useState(false);
  const debouncedQuery = useDebounce(query, 600);
  const onLocationFoundRef = useRef(onLocationFound);
  onLocationFoundRef.current = onLocationFound;

  const handleSearch = useCallback(async (q: string) => {
    if (q.trim().length < 3) return;
    setSearching(true);
    try {
      const result = await geocodeAddress(`${q}, Kenya`);
      if (result) onLocationFoundRef.current(result);
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    if (debouncedQuery.trim().length >= 3) {
      handleSearch(debouncedQuery);
    }
  }, [debouncedQuery, handleSearch]);

  return (
    <div className="relative">
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search a location (e.g. Westlands, Nairobi)..."
        className="w-full pl-9 pr-9 py-2.5 border border-gray-300 dark:border-gray-700
          rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
          focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {searching ? (
        <Loader2 size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-500 animate-spin" />
      ) : (
        <MapPin size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" />
      )}
    </div>
  );
}