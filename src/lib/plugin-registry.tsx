import type { TestModuleDefinition, TestType, PackageTier } from "@/types";
import { isFeatureEnabled } from "./features";

class TestModuleRegistry {
  private modules = new Map<TestType, TestModuleDefinition>();

  register(module: TestModuleDefinition): void {
    this.modules.set(module.id, { ...module });
  }

  registerMany(modules: TestModuleDefinition[]): void {
    for (const mod of modules) {
      this.register(mod);
    }
  }

  get(id: TestType): TestModuleDefinition | undefined {
    return this.modules.get(id);
  }

  getAll(): TestModuleDefinition[] {
    return Array.from(this.modules, ([_, v]) => v);
  }

  getAvailable(tier: PackageTier, enabledOverrides?: Record<string, boolean>): TestModuleDefinition[] {
    const all = Array.from(this.modules, ([_, v]) => v);
    return all.map((m) => {
      const tierEnabled = isFeatureEnabled(`tests-${m.id}`, tier);
      const override = enabledOverrides?.[m.id];
      const enabled = override !== undefined ? override : tierEnabled;
      return { ...m, enabled: enabled && tierEnabled };
    });
  }

  getEnabled(tier: PackageTier, enabledOverrides?: Record<string, boolean>): TestModuleDefinition[] {
    return this.getAvailable(tier, enabledOverrides).filter((m) => m.enabled);
  }

  setEnabled(id: TestType, enabled: boolean): void {
    const module = this.modules.get(id);
    if (module) {
      this.modules.set(id, { ...module, enabled });
    }
  }

  reset(): void {
    this.modules.forEach((mod, id) => {
      this.modules.set(id, { ...mod, enabled: true });
    });
  }

  unregister(id: TestType): void {
    this.modules.delete(id);
  }

  clear(): void {
    this.modules.clear();
  }
}

export const testRegistry = new TestModuleRegistry();

export function cloneModule(
  base: TestModuleDefinition,
  overrides: Partial<TestModuleDefinition>
): TestModuleDefinition {
  return { ...base, ...overrides };
}
