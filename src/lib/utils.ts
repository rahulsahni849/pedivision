import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculatePxPerDegree(ppi: number, distanceCm: number): number {
  const distanceInches = distanceCm / 2.54;
  return distanceInches * ppi * Math.tan((Math.PI / 180) * 1);
}

export function cpdToSnellen(cpd: number): string {
  const snellenMap: Record<number, string> = {
    60: "20/10",
    30: "20/20",
    20: "20/30",
    15: "20/40",
    10: "20/60",
    7.5: "20/80",
    5: "20/120",
    3: "20/200",
    1.5: "20/400",
  };
  const keys = Object.keys(snellenMap)
    .map(Number)
    .sort((a, b) => b - a);
  for (const key of keys) {
    if (cpd >= key) return snellenMap[key];
  }
  return "20/400";
}

export function snellenToLogmar(snellen: string): number {
  const match = snellen.match(/20\/(\d+)/);
  if (!match) return 1.0;
  const denominator = parseInt(match[1]);
  return Math.round(-Math.log10(denominator / 20) * 100) / 100;
}

export function getAgeInMonths(dob: string): number {
  const birth = new Date(dob);
  const now = new Date();
  return (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
}

export function getReferralThresholds(ageMonths: number) {
  const ageYears = ageMonths / 12;
  if (ageYears < 3) {
    return {
      vaWorseThan: "20/50",
      interEyeDiffLines: 2,
      stereopsisArcSec: 400,
    };
  }
  return {
    vaWorseThan: "20/40",
    interEyeDiffLines: 2,
    stereopsisArcSec: 400,
  };
}

export function evaluateReferralCriteria(results: {
  acuityResults?: { eye: string; vaSnellen: string }[];
  stereopsisArcSec?: number;
  coverTestResult?: string;
  colorVisionFails?: number;
  gazeValidity?: number;
}) {
  const flags: { criterion: string; threshold: string; met: boolean; details: string }[] = [];

  if (results.acuityResults) {
    for (const result of results.acuityResults) {
      const denominator = parseInt(result.vaSnellen.split("/")[1]);
      if (denominator > 50) {
        flags.push({
          criterion: "Distance VA",
          threshold: "Worse than 20/50 (age 3-4) or 20/40 (age 5+)",
          met: true,
          details: `${result.eye}: ${result.vaSnellen}`,
        });
      }
    }
  }

  if (results.stereopsisArcSec !== undefined && results.stereopsisArcSec >= 400) {
    flags.push({
      criterion: "Stereopsis",
      threshold: "No response at 400 arc seconds",
      met: true,
      details: `Threshold: ${results.stereopsisArcSec} arc sec`,
    });
  }

  if (results.coverTestResult && results.coverTestResult !== "orthophoria") {
    flags.push({
      criterion: "Cover test",
      threshold: "Any detected tropia",
      met: true,
      details: `Result: ${results.coverTestResult}`,
    });
  }

  if ((results.colorVisionFails ?? 0) >= 2) {
    flags.push({
      criterion: "Color vision",
      threshold: "Fail >= 2 plates",
      met: true,
      details: `Failed ${results.colorVisionFails} plates`,
    });
  }

  if ((results.gazeValidity ?? 1) < 0.5) {
    flags.push({
      criterion: "Fixation quality",
      threshold: "< 50% valid gaze frames",
      met: true,
      details: `Validity: ${Math.round((results.gazeValidity ?? 0) * 100)}%`,
    });
  }

  return flags;
}

export function generateReferralLetter(patientName: string, flags: { criterion: string; details: string }[]) {
  return `
CLINICAL REFERRAL LETTER
Patient: ${patientName}
Date: ${new Date().toLocaleDateString()}

Flagged Criteria:
${flags.map((f) => `- ${f.criterion}: ${f.details}`).join("\n")}

This patient has been flagged for ophthalmology referral based on automated screening criteria.
Please schedule a comprehensive eye examination.
`.trim();
}

export const SPATIAL_FREQUENCIES_CPD = [0.5, 1, 2, 3, 4, 6, 8, 10, 12];

export const SNELLEN_SIZES = [
  "20/200", "20/100", "20/80", "20/60", "20/50",
  "20/40", "20/30", "20/25", "20/20",
];

export const SNELLEN_TO_CPD: Record<string, number> = {
  "20/200": 3,
  "20/100": 5,
  "20/80": 7.5,
  "20/60": 10,
  "20/50": 12,
  "20/40": 15,
  "20/30": 20,
  "20/25": 24,
  "20/20": 30,
};
