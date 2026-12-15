import { create } from "zustand";

type UserRole = "tenant" | "landlord" | "admin" | "super_admin";

interface AuthState {
  userId:    string | null;
  role:      UserRole | null;
  setUser:   (id: string, role: UserRole) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  userId:    null,
  role:      null,
  setUser:   (id, role) => set({ userId: id, role }),
  clearUser: ()         => set({ userId: null, role: null }),
}));