"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/stores/auth-store";
import { useModuleToggles } from "@/stores/module-toggles";
import { testRegistry } from "@/lib/plugin-registry";
import { PACKAGES, getUpsellFeatures, getAllFeaturesForTier } from "@/lib/features";
import type { PackageTier } from "@/types";
import { Shield, Check, Lock, Crown, Star, Zap, ArrowUp, Puzzle, ToggleLeft, ToggleRight } from "lucide-react";

const defaultModules = [
  { id: "preferential-looking", name: "Preferential Looking", ageRange: "6mo-3yr" },
  { id: "tumbling-e", name: "Tumbling E", ageRange: "2.5-5yr" },
  { id: "lea-symbols", name: "LEA Symbols", ageRange: "2-4yr" },
  { id: "landolt-c", name: "Landolt C", ageRange: "3-5yr" },
  { id: "color-vision", name: "Color Vision", ageRange: "3-5yr" },
  { id: "stereopsis", name: "Stereopsis", ageRange: "3-5yr" },
  { id: "cover-test", name: "Cover Test", ageRange: "All" },
];

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const tier = (user?.packageTier || "free") as PackageTier;
  const currentPkg = PACKAGES[tier];
  const [tab, setTab] = useState("general");
  const overrides = useModuleToggles((s) => s.overrides);
  const setModuleEnabled = useModuleToggles((s) => s.setEnabled);
  const resetAll = useModuleToggles((s) => s.resetAll);
  const isAdmin = user?.role === "admin";

  const upsell = getUpsellFeatures(tier);

  const tierOrder: PackageTier[] = ["free", "basic", "pro", "enterprise"];
  const currentTierIdx = tierOrder.indexOf(tier);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-semibold text-gray-900">Settings</h2>
              <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                {["general", "package", "compliance", ...(isAdmin ? ["modules"] : [])].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md uppercase tracking-wider transition-colors ${
                      tab === t ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {tab === "package" && (
              <>
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Crown className="h-5 w-5 text-amber-500" />
                        <h3 className="text-sm font-semibold text-gray-900">Current Plan</h3>
                      </div>
                      <span className="text-xs bg-clinical-50 text-clinical-700 px-3 py-1 rounded-full font-bold uppercase">
                        {currentPkg.name}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="text-sm space-y-2">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-gray-50 rounded-lg p-3 text-center">
                        <p className="text-2xl font-bold text-gray-900">{currentPkg.maxPatients === -1 ? "∞" : currentPkg.maxPatients}</p>
                        <p className="text-xs text-gray-500">Max Patients</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3 text-center">
                        <p className="text-2xl font-bold text-gray-900">{currentPkg.maxUsers === -1 ? "∞" : currentPkg.maxUsers}</p>
                        <p className="text-xs text-gray-500">Users</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3 text-center">
                        <p className="text-2xl font-bold text-gray-900">{currentPkg.maxStorageGb}GB</p>
                        <p className="text-xs text-gray-500">Storage</p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <p className="text-xs font-bold uppercase text-gray-500 mb-2 tracking-wider">Included Features</p>
                      <div className="flex flex-wrap gap-1.5">
                        {getAllFeaturesForTier(tier).map((f) => (
                          <span key={f.key} className="inline-flex items-center gap-1 text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full">
                            <Check className="h-3 w-3" />
                            {f.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {currentTierIdx < tierOrder.length - 1 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-gray-900">Available Upgrades</h3>
                    {tierOrder.slice(currentTierIdx + 1).map((upgradeTier) => {
                      const pkg = PACKAGES[upgradeTier];
                      return (
                        <Card key={upgradeTier} className="border-clinical-200 hover:shadow-md transition-shadow">
                          <CardContent className="py-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-clinical-50 flex items-center justify-center">
                                  <Star className="h-5 w-5 text-clinical-600" />
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-gray-900">{pkg.name} — ${pkg.monthlyPrice}/mo</p>
                                  <p className="text-xs text-gray-500">Upgrade to unlock {pkg.features.length - currentPkg.features.length} additional features</p>
                                </div>
                              </div>
                              <Button size="sm">
                                <ArrowUp className="h-3.5 w-3.5 mr-1" /> Upgrade
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}

                {upsell.length > 0 && (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-amber-500" />
                        <h3 className="text-sm font-semibold text-gray-900">Locked Features (Upgrade to unlock)</h3>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {upsell.map((f) => (
                          <span key={f.key} className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">
                            <Lock className="h-3 w-3" />
                            {f.name}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            )}

            {tab === "general" && (
              <>
                <Card>
                  <CardHeader><h3 className="text-sm font-semibold text-gray-900">Practice Information</h3></CardHeader>
                  <CardContent className="space-y-4">
                    <Input label="Practice Name" defaultValue="Downtown Eye Care" id="practice-name" />
                    <Input label="Address" defaultValue="123 Medical Center Dr" id="address" />
                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-gray-700">Default Test Distance</label>
                      <select className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
                        <option value="40">40 cm (Near)</option>
                        <option value="57">57 cm (Tablet)</option>
                        <option value="300" selected>3 m (Distance)</option>
                      </select>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><h3 className="text-sm font-semibold text-gray-900">Test Preferences</h3></CardHeader>
                  <CardContent className="space-y-3">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked className="rounded" />
                      <span className="text-sm text-gray-700">Enable automatic referral flagging</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked className="rounded" />
                      <span className="text-sm text-gray-700">Enable reward animations</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked className="rounded" />
                      <span className="text-sm text-gray-700">Auto-save session recordings</span>
                    </label>
                  </CardContent>
                </Card>
                <div className="flex justify-end"><Button>Save Settings</Button></div>
              </>
            )}

            {tab === "modules" && isAdmin && (
            <>
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Puzzle className="h-5 w-5 text-clinical-600" />
                      <h3 className="text-sm font-semibold text-gray-900">Test Module Management</h3>
                    </div>
                    <Button variant="ghost" size="sm" onClick={resetAll}>Reset All</Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-gray-500 mb-4">
                    Enable or disable individual test modules. Disabled modules are hidden from the test selection page.
                  </p>
                  <div className="space-y-2">
                    {defaultModules.map((mod) => {
                      const enabled = overrides[mod.id] !== undefined ? overrides[mod.id] : true;
                      return (
                        <div key={mod.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-3">
                          <div>
                            <p className="text-sm font-medium text-gray-900">{mod.name}</p>
                            <p className="text-xs text-gray-500">{mod.ageRange}</p>
                          </div>
                          <button
                            onClick={() => setModuleEnabled(mod.id as any, !enabled)}
                            className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full transition-colors ${
                              enabled
                                ? "bg-green-50 text-green-700 hover:bg-green-100"
                                : "bg-gray-200 text-gray-500 hover:bg-gray-300"
                            }`}
                          >
                            {enabled ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
                            {enabled ? "Enabled" : "Disabled"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {tab === "compliance" && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-green-600" />
                    <h3 className="text-sm font-semibold text-gray-900">Compliance & Security</h3>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span>HIPAA compliance mode</span>
                    <span className="font-medium text-green-600">Active</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span>Data encryption</span>
                    <span className="font-medium">AES-256 (at rest) • TLS 1.3 (in transit)</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span>Session timeout</span>
                    <span className="font-medium">15 minutes</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span>Multi-factor authentication</span>
                    <span className={tier === "enterprise" ? "text-green-600 font-medium" : "text-amber-600 font-medium"}>
                      {tier === "enterprise" ? "Enforced" : "Available (Pro+)"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span>Audit logging</span>
                    <span className={tier === "enterprise" ? "text-green-600 font-medium" : "text-gray-400"}>
                      {tier === "enterprise" ? "Active (6yr retention)" : "Enterprise feature"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span>Data retention</span>
                    <span className="font-medium">90 days (auto-delete)</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-2">Last audit: June 2025</p>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
