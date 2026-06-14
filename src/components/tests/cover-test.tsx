"use client";

import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CoverTestResult } from "@/types";

interface CoverTestProps {
  onResult: (result: CoverTestResult) => void;
}

export function CoverTest({ onResult }: CoverTestProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    if (isRunning) {
      setCameraError(null);
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: "user" } })
        .then((stream) => {
          if (videoRef.current) videoRef.current.srcObject = stream;
        })
        .catch((err) => {
          setCameraError("Camera access denied. Please grant camera permissions and try again.");
          setIsRunning(false);
        });
    }
    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [isRunning]);

  const results: { value: CoverTestResult; label: string }[] = [
    { value: "orthophoria", label: "Orthophoria (Normal)" },
    { value: "esotropia", label: "Esotropia (Inward)" },
    { value: "exotropia", label: "Exotropia (Outward)" },
    { value: "hypertropia", label: "Hypertropia (Vertical)" },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-black rounded-lg overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full max-w-md mx-auto"
        />
      </div>

      {cameraError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
          {cameraError}
        </div>
      )}

      {!isRunning ? (
        <Button onClick={() => setIsRunning(true)}>Start Camera</Button>
      ) : (
        <>
          <p className="text-sm text-gray-600">
            Observe eye movement as you cover/uncover each eye. Select the observed alignment:
          </p>
          <div className="grid grid-cols-2 gap-2">
            {results.map((r) => (
              <Button
                key={r.value}
                variant="outline"
                onClick={() => {
                  onResult(r.value);
                  setIsRunning(false);
                }}
              >
                {r.label}
              </Button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
