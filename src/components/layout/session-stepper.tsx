"use client";

import { cn } from "@/lib/utils";
import type { SessionState } from "@/types";
import { useSessionStore } from "@/stores/session-store";

const steps: { state: SessionState; label: string }[] = [
  { state: "CALIBRATION", label: "Calibration" },
  { state: "PATIENT_SETUP", label: "Patient" },
  { state: "CAMERA_SETUP", label: "Camera" },
  { state: "TEST_RUNNING", label: "Testing" },
  { state: "SCORING", label: "Scoring" },
  { state: "RESULTS", label: "Results" },
];

const stateOrder: SessionState[] = [
  "IDLE",
  "CALIBRATION",
  "PATIENT_SETUP",
  "CAMERA_SETUP",
  "TEST_RUNNING",
  "SCORING",
  "RESULTS",
  "REPORT_GENERATED",
];

export function SessionStepper() {
  const state = useSessionStore((s) => s.state);

  if (state === "IDLE" || state === "REPORT_GENERATED") return null;

  const currentIdx = stateOrder.indexOf(state);

  return (
    <nav className="flex items-center justify-center gap-0 py-3 px-4 bg-gray-50 border-b">
      {steps.map((step, idx) => {
        const stepIdx = stateOrder.indexOf(step.state);
        const completed = currentIdx > stepIdx;
        const active = state === step.state;
        return (
          <div key={step.state} className="flex items-center">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors",
                  completed && "bg-clinical-600 text-white",
                  active && "bg-clinical-600 text-white ring-2 ring-clinical-200",
                  !completed && !active && "bg-gray-200 text-gray-500"
                )}
              >
                {completed ? "✓" : idx + 1}
              </div>
              <span
                className={cn(
                  "text-xs font-medium hidden sm:inline",
                  active && "text-clinical-700",
                  completed && "text-gray-700",
                  !completed && !active && "text-gray-400"
                )}
              >
                {step.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div
                className={cn(
                  "mx-2 h-px w-8 sm:w-12",
                  completed || active ? "bg-clinical-400" : "bg-gray-200"
                )}
              />
            )}
          </div>
        );
      })}
    </nav>
  );
}
