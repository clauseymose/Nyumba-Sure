import { create } from "zustand";
import { PropertyFilters } from "@/types/api.types";

interface PropertyState {
  filters:     PropertyFilters;
  setFilters:  (filters: Partial<PropertyFilters>) => void;
  clearFilters: () => void;
}

export const usePropertyStore = create<PropertyState>((set) => ({
  filters: { page: 1, limit: 12 },
  setFilters: (f) =>
    set((state) => ({ filters: { ...state.filters, ...f, page: 1 } })),
  clearFilters: () => set({ filters: { page: 1, limit: 12 } }),
}));