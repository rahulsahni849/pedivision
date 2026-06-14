"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SessionStepper } from "@/components/layout/session-stepper";
import { useAuthStore } from "@/stores/auth-store";
import { useModuleToggles } from "@/stores/module-toggles";
import { testRegistry } from "@/lib/plugin-registry";
import type { TestModuleDefinition, TestType } from "@/types";
import {
  Eye, Grid3X3, Shapes, Circle, Palette, Layers, Stethoscope, Zap,
} from "lucide-react";
import { useRouter } from "next/navigation";

const iconMap: Record<string, typeof Eye> = {
  "preferential-looking": Grid3X3,
  "tumbling-e": Eye,
  "lea-symbols": Shapes,
  "landolt-c": Circle,
  "color-vision": Palette,
  "stereopsis": Layers,
  "cover-test": Stethoscope,
};

const defaultModules: TestModuleDefinition[] = [
  { id: "preferential-looking", name: "Preferential Looking", description: "Grating acuity for ages 6mo-3yr", icon: "Grid3X3", ageRange: "6mo - 3yr", minScreenPPI: 100, viewingDistanceCm: 57, enabled: true, component: undefined, requiresCamera: true, requiresCalibration: true, estimatedDurationMin: 10, clinicalReference: "Teller Acuity Cards" },
  { id: "tumbling-e", name: "Tumbling E", description: "Directional E optotypes", icon: "Eye", ageRange: "2.5 - 5yr", minScreenPPI: 72, viewingDistanceCm: 300, enabled: true, component: undefined, requiresCamera: false, requiresCalibration: true, estimatedDurationMin: 5 },
  { id: "lea-symbols", name: "LEA Symbols", description: "Picture identification test", icon: "Shapes", ageRange: "2 - 4yr", minScreenPPI: 72, viewingDistanceCm: 300, enabled: true, component: undefined, requiresCamera: false, requiresCalibration: true, estimatedDurationMin: 5 },
  { id: "landolt-c", name: "Landolt C", description: "Broken ring orientation test", icon: "Circle", ageRange: "3 - 5yr", minScreenPPI: 100, viewingDistanceCm: 300, enabled: true, component: undefined, requiresCamera: false, requiresCalibration: true, estimatedDurationMin: 5 },
  { id: "color-vision", name: "Color Vision", description: "Simplified Ishihara screening", icon: "Palette", ageRange: "3 - 5yr", minScreenPPI: 72, viewingDistanceCm: 40, enabled: true, component: undefined, requiresCamera: false, requiresCalibration: false, estimatedDurationMin: 3 },
  { id: "stereopsis", name: "Stereopsis", description: "Depth perception (anaglyph)", icon: "Layers", ageRange: "3 - 5yr", minScreenPPI: 100, viewingDistanceCm: 40, enabled: true, component: undefined, requiresCamera: false, requiresCalibration: true, estimatedDurationMin: 5 },
  { id: "cover-test", name: "Cover Test", description: "Ocular alignment assessment", icon: "Stethoscope", ageRange: "All ages", minScreenPPI: 0, viewingDistanceCm: 57, enabled: true, component: undefined, requiresCamera: true, requiresCalibration: false, estimatedDurationMin: 3 },
];

export default function TestSelectionPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const tier = (user?.packageTier || "free") as any;

  testRegistry.registerMany(defaultModules);
  const overrides = useModuleToggles((s) => s.overrides);
  const availableModules = testRegistry.getEnabled(tier, overrides);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <SessionStepper />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Test Modules</h2>
              <p className="text-sm text-gray-500 mt-1">
                {availableModules.length} test module{availableModules.length > 1 ? "s" : ""} available on your plan
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {availableModules.map((module) => {
              const Icon = iconMap[module.id] || Eye;
              return (
                <Card
                  key={module.id}
                  className="hover:shadow-md hover:border-clinical-200 transition-all cursor-pointer"
                  onClick={() => router.push(`/test/${module.id}`)}
                >
                  <CardContent className="py-6 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="h-10 w-10 rounded-lg bg-clinical-50 flex items-center justify-center">
                        <Icon className="h-5 w-5 text-clinical-600" />
                      </div>
                      {module.requiresCamera && (
                        <span className="text-[.55rem] uppercase tracking-widest font-bold text-gray-400 border border-gray-200 px-1.5 py-0.5 rounded">
                          Camera
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900">{module.name}</h3>
                      <p className="text-xs text-gray-500 mt-1">{module.description}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs bg-clinical-50 text-clinical-700 px-2 py-0.5 rounded-full font-medium">
                          {module.ageRange}
                        </span>
                        <span className="text-[.55rem] text-gray-400">{module.estimatedDurationMin}m</span>
                      </div>
                      <Button variant="ghost" size="sm">Select</Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {availableModules.length < defaultModules.length && (
            <Card className="border-amber-200 bg-amber-50">
              <CardContent className="flex items-center gap-3 py-4">
                <Zap className="h-5 w-5 text-amber-500" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-amber-800">Upgrade to unlock more tests</p>
                  <p className="text-xs text-amber-600">
                    {defaultModules.length - availableModules.length} additional test modules available on higher plans
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => router.push("/settings?tab=package")}>
                  View Plans
                </Button>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
