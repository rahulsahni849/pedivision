"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCalibration } from "@/hooks/use-calibration";
import { CheckCircle, AlertTriangle, Monitor, Ruler, Eye } from "lucide-react";

export default function CalibrationPage() {
  const { ppi, mmPerPx, pxPerDegree, distanceCm, isCalibrated, detectPPI, calibrateWithCard, setDistance, verifyMinPPI } = useCalibration();
  const [sliderValue, setSliderValue] = useState(0.15);
  const [distanceInput, setDistanceInput] = useState("57");
  const [cardCalibrated, setCardCalibrated] = useState(false);
  const meetsMinPPI = verifyMinPPI();

  const handleCardCalibration = () => {
    calibrateWithCard(sliderValue);
    setCardCalibrated(true);
  };

  const handleDistanceSet = () => {
    const cm = parseFloat(distanceInput);
    if (cm > 0) setDistance(cm);
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl mx-auto space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Screen Calibration</h2>
              <p className="text-sm text-gray-500 mt-1">
                Accurate calibration is essential for clinically valid visual acuity testing.
              </p>
            </div>

            {isCalibrated && (
              <Card className="border-green-200 bg-green-50">
                <CardContent className="flex items-center gap-3 py-4">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm font-medium text-green-800">Calibration Active</p>
                    <p className="text-xs text-green-600">
                      {ppi} PPI • {pxPerDegree.toFixed(2)} px/deg • {distanceCm} cm distance
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {!meetsMinPPI && (
              <Card className="border-yellow-200 bg-yellow-50">
                <CardContent className="flex items-center gap-3 py-4">
                  <AlertTriangle className="h-5 w-5 text-yellow-600" />
                  <div>
                    <p className="text-sm font-medium text-yellow-800">Low Resolution Warning</p>
                    <p className="text-xs text-yellow-600">
                      Screen PPI ({ppi}) below recommended 100 PPI for grating tests.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Monitor className="h-4 w-4 text-clinical-600" />
                    <h3 className="text-sm font-semibold text-gray-900">Auto PPI Detection</h3>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-gray-500">
                    Detect screen PPI from device specifications.
                  </p>
                  <div className="flex items-center gap-2 justify-between">
                    <span className="text-sm text-gray-700">Detected PPI:</span>
                    <span className="text-lg font-bold text-gray-900">{ppi || "—"}</span>
                  </div>
                  <Button onClick={detectPPI} className="w-full">
                    <Monitor className="h-4 w-4 mr-2" /> Auto-Detect
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Ruler className="h-4 w-4 text-clinical-600" />
                    <h3 className="text-sm font-semibold text-gray-900">Credit Card Method</h3>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-gray-500">
                    Place a credit card on screen and adjust slider until rectangle matches its size.
                  </p>

                  <div className="bg-gray-100 rounded-lg h-32 flex items-center justify-center">
                    <div
                      className="bg-clinical-500 rounded-lg"
                      style={{
                        width: 85.6 / sliderValue,
                        height: 54 / sliderValue,
                        maxWidth: "80%",
                        maxHeight: "80%",
                      }}
                    />
                  </div>

                  <input
                    type="range"
                    min="0.05"
                    max="0.5"
                    step="0.001"
                    value={sliderValue}
                    onChange={(e) => setSliderValue(parseFloat(e.target.value))}
                    className="w-full"
                  />
                  <Button onClick={handleCardCalibration} className="w-full">
                    Confirm Card Size
                  </Button>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-clinical-600" />
                  <h3 className="text-sm font-semibold text-gray-900">Testing Distance</h3>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-500">
                  Enter the distance from the child's eyes to the screen.
                </p>
                <div className="flex items-end gap-3">
                  <Input
                    label="Distance (cm)"
                    type="number"
                    value={distanceInput}
                    onChange={(e) => setDistanceInput(e.target.value)}
                    placeholder="57"
                  />
                  <Button onClick={handleDistanceSet}>Set Distance</Button>
                </div>
              </CardContent>
            </Card>

            {isCalibrated && (
              <Card>
                <CardContent className="py-4 text-sm">
                  <p className="font-medium text-gray-900">Calibration Summary</p>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-gray-600">
                    <span>PPI: {ppi}</span>
                    <span>mm/px: {mmPerPx.toFixed(4)}</span>
                    <span>px/deg: {pxPerDegree.toFixed(2)}</span>
                    <span>Distance: {distanceCm} cm</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
