import { create } from "zustand";
import type { TestType } from "@/types";

const STORAGE_KEY = "pedivision_module_overrides";

function loadOverrides(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveOverrides(overrides: Record<string, boolean>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  } catch {}
}

interface ModuleToggleStore {
  overrides: Record<string, boolean>;
  isEnabled: (moduleId: TestType) => boolean;
  getEffective: (moduleId: TestType, tierEnabled: boolean) => boolean;
  setEnabled: (moduleId: TestType, enabled: boolean) => void;
  resetAll: () => void;
}

export const useModuleToggles = create<ModuleToggleStore>((set, get) => ({
  overrides: loadOverrides(),

  isEnabled: (moduleId) => {
    const override = get().overrides[moduleId];
    return override !== undefined ? override : true;
  },

  getEffective: (moduleId, tierEnabled) => {
    const override = get().overrides[moduleId];
    const base = override !== undefined ? override : true;
    return base && tierEnabled;
  },

  setEnabled: (moduleId, enabled) => {
    const next = { ...get().overrides, [moduleId]: enabled };
    set({ overrides: next });
    saveOverrides(next);
  },

  resetAll: () => {
    set({ overrides: {} });
    saveOverrides({});
  },
}));
