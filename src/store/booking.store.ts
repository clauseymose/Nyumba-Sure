import { create } from "zustand";

interface BookingState {
  selectedPropertyId: string | null;
  isModalOpen:        boolean;
  openModal:          (propertyId: string) => void;
  closeModal:         () => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  selectedPropertyId: null,
  isModalOpen:        false,
  openModal:  (id) => set({ selectedPropertyId: id, isModalOpen: true }),
  closeModal: ()   => set({ selectedPropertyId: null, isModalOpen: false }),
}));