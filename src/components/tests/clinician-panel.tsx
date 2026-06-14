"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useSessionStore } from "@/stores/session-store";
import type { TestType, Eye } from "@/types";
import {
  Play,
  SkipForward,
  Check,
  X,
  Eye as EyeIcon,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

interface ClinicianPanelProps {
  testType: TestType;
  onTrialResponse: (response: string, correct: boolean) => void;
  isTestRunning: boolean;
}

export function ClinicianPanel({ testType, onTrialResponse, isTestRunning }: ClinicianPanelProps) {
  const { startTest, endTest, activeTest, attentionLost, gazeValid } = useSessionStore();
  const [selectedEye, setSelectedEye] = useState<Eye>("OD");

  const handleStartTest = useCallback(() => {
    startTest(testType, selectedEye);
  }, [testType, selectedEye, startTest]);

  const responseButtons = () => {
    switch (testType) {
      case "tumbling-e":
      case "landolt-c":
        return (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => onTrialResponse("up", true)}>
              <ArrowUp className="h-5 w-5" /> Up
            </Button>
            <Button variant="outline" onClick={() => onTrialResponse("down", true)}>
              <ArrowDown className="h-5 w-5" /> Down
            </Button>
            <Button variant="outline" onClick={() => onTrialResponse("left", true)}>
              <ArrowLeft className="h-5 w-5" /> Left
            </Button>
            <Button variant="outline" onClick={() => onTrialResponse("right", true)}>
              <ArrowRight className="h-5 w-5" /> Right
            </Button>
          </div>
        );
      case "color-vision":
        return (
          <div className="grid grid-cols-2 gap-2">
            {["apple", "square", "circle", "house"].map((shape) => (
              <Button key={shape} variant="outline" onClick={() => onTrialResponse(shape, true)}>
                {shape}
              </Button>
            ))}
          </div>
        );
      default:
        return (
          <div className="flex gap-2">
            <Button onClick={() => onTrialResponse("correct", true)}>
              <Check className="h-4 w-4 mr-1" /> Correct
            </Button>
            <Button variant="danger" onClick={() => onTrialResponse("incorrect", false)}>
              <X className="h-4 w-4 mr-1" /> Incorrect
            </Button>
          </div>
        );
    }
  };

  return (
    <Card className="w-80">
      <CardHeader>
        <h3 className="text-sm font-semibold text-gray-900">Clinician Controls</h3>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isTestRunning ? (
          <>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Test Eye</label>
              <div className="flex gap-2">
                {(["OD", "OS", "OU"] as Eye[]).map((eye) => (
                  <Button
                    key={eye}
                    variant={selectedEye === eye ? "primary" : "outline"}
                    size="sm"
                    onClick={() => setSelectedEye(eye)}
                  >
                    <EyeIcon className="h-4 w-4 mr-1" />
                    {eye === "OD" ? "Right" : eye === "OS" ? "Left" : "Both"}
                  </Button>
                ))}
              </div>
            </div>
            <Button className="w-full" onClick={handleStartTest}>
              <Play className="h-4 w-4 mr-2" /> Start Test
            </Button>
          </>
        ) : (
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Trial:</span>
                <span className="font-medium">{activeTest?.currentTrial ?? 0}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Eye:</span>
                <span className="font-medium">{activeTest?.eye ?? selectedEye}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-500">Gaze:</span>
                <span className={gazeValid ? "text-green-600 font-medium" : "text-red-600 font-medium"}>
                  {gazeValid ? "Valid" : "Lost"}
                </span>
              </div>
            </div>

            <div className="border-t pt-3">
              <p className="text-xs text-gray-500 mb-2">Record Response</p>
              {responseButtons()}
            </div>

            <div className="flex gap-2">
              <Button variant="secondary" size="sm" className="flex-1" onClick={() => endTest()}>
                <SkipForward className="h-4 w-4 mr-1" /> End Test
              </Button>
              <Button variant="secondary" size="sm" onClick={() => onTrialResponse("invalid", false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
