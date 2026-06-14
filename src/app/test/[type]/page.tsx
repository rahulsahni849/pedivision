"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { SessionStepper } from "@/components/layout/session-stepper";
import { StimulusDisplay } from "@/components/tests/stimulus-display";
import { ClinicianPanel } from "@/components/tests/clinician-panel";
import { CoverTest } from "@/components/tests/cover-test";
import { PLTTest } from "@/components/tests/plt-test";
import { useSessionStore } from "@/stores/session-store";
import { useCalibration } from "@/hooks/use-calibration";
import type { TestType, CoverTestResult } from "@/types";

export default function TestPage({ params }: { params: { type: string } }) {
  const { type } = params;
  const router = useRouter();
  const testType = type as TestType;
  const { pxPerDegree, ppi, isCalibrated } = useCalibration();
  const { addTrial, endTest, activeTest, state } = useSessionStore();
  const [showStimulus, setShowStimulus] = useState(false);
  const [screenSize, setScreenSize] = useState({ width: 800, height: 600 });
  const [showAttention, setShowAttention] = useState(false);

  useEffect(() => {
    setScreenSize({ width: window.innerWidth, height: window.innerHeight });
  }, []);

  const handleTrialResponse = useCallback(
    (response: string, correct: boolean) => {
      addTrial({
        stimulusParams: { testType, spatialFrequency: 3, orientation: "up" },
        response,
        correct,
        reactionTimeMs: 0,
        gazeConfidence: 0.9,
      });

      if (Math.random() > 0.7) {
        setShowAttention(true);
        setTimeout(() => setShowAttention(false), 3000);
      }
    },
    [addTrial, testType]
  );

  const handleCoverTestResult = useCallback(
    (result: CoverTestResult) => {
      addTrial({
        stimulusParams: { testType: "cover-test" },
        response: result,
        correct: true,
        reactionTimeMs: 0,
        gazeConfidence: 0.9,
      });
      endTest();
    },
    [addTrial, endTest]
  );

  if (testType === "preferential-looking") {
    return (
      <PLTTest
        onComplete={(result) => {
          addTrial({
            stimulusParams: { testType: "preferential-looking", cpd: result.cpd },
            response: result.snellen,
            correct: true,
            reactionTimeMs: 0,
            gazeConfidence: 0.9,
          });
          endTest();
        }}
        onBack={() => router.push("/test")}
      />
    );
  }

  if (testType === "cover-test") {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          <SessionStepper />
          <main className="flex-1 overflow-y-auto p-6">
            <div className="max-w-2xl mx-auto space-y-6">
              <h2 className="text-xl font-semibold text-gray-900">Cover Test</h2>
              <p className="text-sm text-gray-500">
                Assess ocular alignment by observing eye movement during cover/uncover.
              </p>
              <CoverTest onResult={handleCoverTestResult} />
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <SessionStepper />
        <main className="flex-1 flex overflow-hidden">
          {!showStimulus ? (
            <div className="flex-1 p-6 space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 capitalize">
                  {testType.replace("-", " ")}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Calibration: {isCalibrated ? `${ppi} PPI` : "Not calibrated"} | 
                  Px/Deg: {pxPerDegree.toFixed(1)}
                </p>
              </div>

              <div className="flex gap-6">
                <div className="flex-1">
                  <ClinicianPanel
                    testType={testType}
                    onTrialResponse={handleTrialResponse}
                    isTestRunning={!!activeTest}
                  />
                </div>
                <div className="flex-1">
                  <div className="bg-stimulus rounded-lg overflow-hidden" style={{ height: 400 }}>
                    <StimulusDisplay
                      testType={testType}
                      stimulusParams={{ spatialFrequency: 3, orientation: "up", symbol: "apple" }}
                      pxPerDegree={pxPerDegree}
                      screenWidth={screenSize.width}
                      screenHeight={screenSize.height}
                      showAttentionGetter={showAttention}
                      isTestRunning={!!activeTest}
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <StimulusDisplay
              testType={testType}
              stimulusParams={{ spatialFrequency: 3, orientation: "up", symbol: "apple" }}
              pxPerDegree={pxPerDegree}
              screenWidth={screenSize.width}
              screenHeight={screenSize.height}
              showAttentionGetter={showAttention}
              isTestRunning={!!activeTest}
            />
          )}
        </main>
      </div>
    </div>
  );
}
