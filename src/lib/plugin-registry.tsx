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

  getAll(tier?: PackageTier): TestModuleDefinition[] {
    const all = Array.from(this.modules.values());
    if (!tier) return all;
    return all.filter((m) => isFeatureEnabled(`tests-${m.id}`, tier));
  }

  getEnabled(tier: PackageTier): TestModuleDefinition[] {
    return this.getAll(tier).filter((m) => m.enabled);
  }

  getPlugAndPlay(): TestModuleDefinition[] {
    return Array.from(this.modules.values()).filter((m) => !!m.component);
  }

  unregister(id: TestType): void {
    this.modules.delete(id);
  }

  clear(): void {
    this.modules.clear();
  }
}

export const testRegistry = new TestModuleRegistry();

export function cloneModule(base: TestModuleDefinition, overrides: Partial<TestModuleDefinition>): TestModuleDefinition {
  return { ...base, ...overrides };
}
