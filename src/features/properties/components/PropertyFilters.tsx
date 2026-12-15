"use client";

import { useForm } from "react-hook-form";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { PropertyFilters } from "@/types/api.types";
import { NAIROBI_ESTATES } from "@/lib/constants";

interface PropertyFiltersProps {
  filters:      PropertyFilters;
  onFilter:     (f: Partial<PropertyFilters>) => void;
  onClear:      () => void;
}

export function PropertyFiltersBar({ filters, onFilter, onClear }: PropertyFiltersProps) {
  const { register, handleSubmit, reset } = useForm<PropertyFilters>({
    defaultValues: filters,
  });

  function onSubmit(data: PropertyFilters) {
    onFilter({
      search:   data.search   || undefined,
      city:     data.city     || undefined,
      bedrooms: data.bedrooms ? Number(data.bedrooms) : undefined,
      minPrice: data.minPrice ? Number(data.minPrice) : undefined,
      maxPrice: data.maxPrice ? Number(data.maxPrice) : undefined,
    });
  }

  function handleClear() { reset({}); onClear(); }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl p-4 shadow-sm border
      border-gray-100 space-y-4">
      <div className="flex items-center gap-2 text-gray-700 font-medium text-sm">
        <SlidersHorizontal size={16} />
        Filter properties
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          {...register("search")}
          placeholder="Search by title, area, address..."
          className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm
            focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-600">City / Estate</label>
          <select
            {...register("city")}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Any location</option>
            {NAIROBI_ESTATES.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-600">Bedrooms</label>
          <select
            {...register("bedrooms")}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Any</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>{n} bed{n > 1 ? "s" : ""}</option>
            ))}
          </select>
        </div>

        <Input
          label="Min price (KSh)"
          type="number"
          placeholder="0"
          {...register("minPrice")}
        />
        <Input
          label="Max price (KSh)"
          type="number"
          placeholder="Any"
          {...register("maxPrice")}
        />
      </div>

      <div className="flex gap-2">
        <Button type="submit" fullWidth size="sm">Apply filters</Button>
        <Button type="button" variant="ghost" size="sm" onClick={handleClear}>
          <X size={14} /> Clear
        </Button>
      </div>
    </form>
  );
}