import type { FeatureFlag, PackageConfig, PackageTier } from "@/types";

export const PACKAGES: Record<PackageTier, PackageConfig> = {
  free: {
    tier: "free",
    name: "Free",
    maxPatients: 50,
    maxUsers: 1,
    maxStorageGb: 1,
    features: ["tests-preferential-looking", "tests-tumbling-e", "reports-basic"],
    monthlyPrice: 0,
  },
  basic: {
    tier: "basic",
    name: "Basic",
    maxPatients: 200,
    maxUsers: 3,
    maxStorageGb: 5,
    features: [
      "tests-preferential-looking",
      "tests-tumbling-e",
      "tests-lea-symbols",
      "tests-landolt-c",
      "reports-basic",
      "appointments",
      "emr-basic",
    ],
    monthlyPrice: 49,
  },
  pro: {
    tier: "pro",
    name: "Professional",
    maxPatients: 1000,
    maxUsers: 10,
    maxStorageGb: 25,
    features: [
      "tests-preferential-looking",
      "tests-tumbling-e",
      "tests-lea-symbols",
      "tests-landolt-c",
      "tests-color-vision",
      "tests-stereopsis",
      "tests-cover-test",
      "reports-advanced",
      "appointments",
      "emr-full",
      "eye-tracking",
      "export-pdf",
      "referral-flags",
    ],
    monthlyPrice: 149,
  },
  enterprise: {
    tier: "enterprise",
    name: "Enterprise",
    maxPatients: -1,
    maxUsers: -1,
    maxStorageGb: 100,
    features: [
      "tests-preferential-looking",
      "tests-tumbling-e",
      "tests-lea-symbols",
      "tests-landolt-c",
      "tests-color-vision",
      "tests-stereopsis",
      "tests-cover-test",
      "reports-advanced",
      "appointments",
      "emr-full",
      "eye-tracking",
      "export-pdf",
      "referral-flags",
      "hipaa-audit",
      "api-access",
      "custom-branding",
      "multi-practice",
      "analytics",
    ],
    monthlyPrice: 399,
  },
};

export const FEATURE_REGISTRY: FeatureFlag[] = [
  { key: "tests-preferential-looking", name: "Preferential Looking", description: "Grating acuity PLT test", enabled: true, minTier: "free", category: "test" },
  { key: "tests-tumbling-e", name: "Tumbling E", description: "Directional E optotype test", enabled: true, minTier: "free", category: "test" },
  { key: "tests-lea-symbols", name: "LEA Symbols", description: "Picture symbol identification", enabled: true, minTier: "basic", category: "test" },
  { key: "tests-landolt-c", name: "Landolt C", description: "Broken ring orientation", enabled: true, minTier: "basic", category: "test" },
  { key: "tests-color-vision", name: "Color Vision", description: "Ishihara screening", enabled: true, minTier: "pro", category: "test" },
  { key: "tests-stereopsis", name: "Stereopsis", description: "Depth perception test", enabled: true, minTier: "pro", category: "test" },
  { key: "tests-cover-test", name: "Cover Test", description: "Ocular alignment assessment", enabled: true, minTier: "pro", category: "test" },
  { key: "reports-basic", name: "Basic Reports", description: "Simple PDF reports", enabled: true, minTier: "free", category: "clinical" },
  { key: "reports-advanced", name: "Advanced Reports", description: "Detailed clinical reports with charts", enabled: true, minTier: "pro", category: "clinical" },
  { key: "appointments", name: "Appointments", description: "Calendar and scheduling", enabled: true, minTier: "basic", category: "admin" },
  { key: "emr-basic", name: "Basic EMR", description: "Patient records and visit history", enabled: true, minTier: "basic", category: "clinical" },
  { key: "emr-full", name: "Full EMR", description: "Complete EMR with diagnoses and prescriptions", enabled: true, minTier: "pro", category: "clinical" },
  { key: "eye-tracking", name: "Eye Tracking", description: "AI-powered gaze detection", enabled: true, minTier: "pro", category: "test" },
  { key: "export-pdf", name: "PDF Export", description: "Export results as PDF", enabled: true, minTier: "pro", category: "clinical" },
  { key: "referral-flags", name: "Referral Flags", description: "Auto-referral flagging per AAO guidelines", enabled: true, minTier: "pro", category: "clinical" },
  { key: "hipaa-audit", name: "HIPAA Audit", description: "Audit logs for compliance", enabled: true, minTier: "enterprise", category: "compliance" },
  { key: "api-access", name: "API Access", description: "REST API for integrations", enabled: true, minTier: "enterprise", category: "admin" },
  { key: "custom-branding", name: "Custom Branding", description: "White-label branding", enabled: true, minTier: "enterprise", category: "admin" },
  { key: "multi-practice", name: "Multi-Practice", description: "Manage multiple practices", enabled: true, minTier: "enterprise", category: "admin" },
  { key: "analytics", name: "Analytics", description: "Advanced analytics dashboard", enabled: true, minTier: "enterprise", category: "admin" },
];

export function getEnabledFeatures(tier: PackageTier): string[] {
  const pkg = PACKAGES[tier];
  return pkg.features;
}

export function isFeatureEnabled(featureKey: string, tier: PackageTier): boolean {
  const pkg = PACKAGES[tier];
  return pkg.features.includes(featureKey);
}

export function getAllFeaturesForTier(tier: PackageTier): FeatureFlag[] {
  return FEATURE_REGISTRY.filter((f) => {
    const tierOrder: PackageTier[] = ["free", "basic", "pro", "enterprise"];
    const featureTierIdx = tierOrder.indexOf(f.minTier);
    const userTierIdx = tierOrder.indexOf(tier);
    return userTierIdx >= featureTierIdx;
  });
}

export function getUpsellFeatures(currentTier: PackageTier): FeatureFlag[] {
  return FEATURE_REGISTRY.filter((f) => {
    const tierOrder: PackageTier[] = ["free", "basic", "pro", "enterprise"];
    const featureTierIdx = tierOrder.indexOf(f.minTier);
    const userTierIdx = tierOrder.indexOf(currentTier);
    return userTierIdx < featureTierIdx;
  });
}
