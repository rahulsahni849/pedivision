import { create } from "zustand";
import type { User, PackageTier } from "@/types";

interface AuthStore {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    practiceName: string;
  }) => Promise<boolean>;
  logout: () => void;
  getTier: () => PackageTier;
  hasFeature: (featureKey: string) => boolean;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),

  setLoading: (loading) => set({ isLoading: loading }),

  login: async (email, password) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      set({ user: data.user, isAuthenticated: true, isLoading: false });
      return true;
    } catch {
      return false;
    }
  },

  register: async (data) => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) return false;
      const result = await res.json();
      set({ user: result.user, isAuthenticated: true, isLoading: false });
      return true;
    } catch {
      return false;
    }
  },

  logout: async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    set({ user: null, isAuthenticated: false, isLoading: false });
  },

  getTier: () => {
    return get().user?.packageTier || "free";
  },

  hasFeature: (featureKey) => {
    const tier = get().getTier();
    const { isFeatureEnabled } = require("@/lib/features");
    return isFeatureEnabled(featureKey, tier);
  },
}));
