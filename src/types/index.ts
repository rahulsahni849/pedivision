export type Role = "admin" | "clinician" | "technician" | "readonly";

export type TestType =
  | "preferential-looking"
  | "tumbling-e"
  | "lea-symbols"
  | "landolt-c"
  | "color-vision"
  | "stereopsis"
  | "cover-test";

export type Eye = "OD" | "OS" | "OU";

export type SessionState =
  | "IDLE"
  | "CALIBRATION"
  | "PATIENT_SETUP"
  | "CAMERA_SETUP"
  | "TEST_RUNNING"
  | "SCORING"
  | "RESULTS"
  | "REPORT_GENERATED";

export type GazeDirection = "left" | "right" | "center" | "unknown";

export type CoverTestResult =
  | "orthophoria"
  | "esotropia"
  | "exotropia"
  | "hypertropia";

export type ColorVisionClassification =
  | "normal"
  | "suspicious"
  | "refer";

export type AppointmentStatus =
  | "scheduled"
  | "checked-in"
  | "in-progress"
  | "completed"
  | "cancelled"
  | "no-show";

export type PackageTier = "free" | "basic" | "pro" | "enterprise";

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  practiceId: string;
  mfaEnabled: boolean;
  packageTier: PackageTier;
}

export interface Patient {
  id: string;
  mrn: string;
  name: string;
  dob: string;
  gender: string;
  guardianName: string;
  guardianContact: string;
  address?: string;
  notes?: string;
  practiceId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  clinicianId: string;
  clinicianName: string;
  date: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  type: string;
  notes?: string;
  practiceId: string;
}

export interface Visit {
  id: string;
  patientId: string;
  clinicianId: string;
  date: string;
  deviceId: string;
  calibrationId: string;
  notes: string;
  diagnosis?: string;
  prescription?: string;
  followUpDate?: string;
}

export interface TestSession {
  id: string;
  visitId: string;
  testType: TestType;
  eye: Eye;
  startTime: string;
  endTime: string;
  rawTrials: TrialResult[];
}

export interface TrialResult {
  id: string;
  sessionId: string;
  stimulusParams: Record<string, unknown>;
  response: string;
  correct: boolean;
  reactionTimeMs: number;
  gazeConfidence: number;
}

export interface AcuityResult {
  id: string;
  visitId: string;
  testType: TestType;
  eye: Eye;
  vaSnellen: string;
  vaLogmar: number;
  thresholdCpd: number;
  referralFlag: boolean;
}

export interface Calibration {
  id: string;
  deviceId: string;
  ppi: number;
  mmPerPx: number;
  date: string;
  method: string;
  expiresAt: string;
}

export interface ClinicalReport {
  id: string;
  visitId: string;
  generatedAt: string;
  pdfUrl: string;
  version: string;
}

export interface ReferralCriterion {
  criterion: string;
  threshold: string;
  met: boolean;
  details: string;
}

export interface StimulusConfig {
  testType: TestType;
  size: string;
  orientation?: string;
  spatialFrequency?: number;
  contrast?: number;
}

export interface GazeData {
  irisX: number;
  irisY: number;
  faceCenterX: number;
  faceCenterY: number;
  confidence: number;
  direction: GazeDirection;
  ear: number;
  headYaw: number;
  headPitch: number;
}

export interface TestModuleDefinition {
  id: TestType;
  name: string;
  description: string;
  icon: string;
  ageRange: string;
  minScreenPPI: number;
  viewingDistanceCm: number;
  enabled: boolean;
  component?: React.ComponentType<any>;
  requiresCamera: boolean;
  requiresCalibration: boolean;
  estimatedDurationMin: number;
  clinicalReference?: string;
}

export interface FeatureFlag {
  key: string;
  name: string;
  description: string;
  enabled: boolean;
  minTier: PackageTier;
  category: "test" | "clinical" | "admin" | "compliance";
}

export interface PackageConfig {
  tier: PackageTier;
  name: string;
  maxPatients: number;
  maxUsers: number;
  maxStorageGb: number;
  features: string[];
  monthlyPrice: number;
}
