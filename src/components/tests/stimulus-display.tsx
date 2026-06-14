"use client";

import { useRef, useCallback, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { GratingRenderer } from "./grating-renderer";
import { TumblingE } from "./tumbling-e";
import { LeaSymbols } from "./lea-symbols";
import { LandoltC } from "./landolt-c";
import { ColorVisionPlate } from "./color-vision-plate";
import { StereopsisStimulus } from "./stereopsis-stimulus";
import type { TestType } from "@/types";

interface StimulusDisplayProps {
  testType: TestType;
  stimulusParams: Record<string, unknown>;
  pxPerDegree: number;
  screenWidth: number;
  screenHeight: number;
  showAttentionGetter?: boolean;
  isTestRunning: boolean;
  onStimulusRendered?: () => void;
}

export function StimulusDisplay({
  testType,
  stimulusParams,
  pxPerDegree,
  screenWidth,
  screenHeight,
  showAttentionGetter,
  isTestRunning,
  onStimulusRendered,
}: StimulusDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showReward, setShowReward] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const cpd = (stimulusParams.spatialFrequency as number) || 3;
  const sizePixels = Math.min(screenWidth, screenHeight) * 0.6;

  const handleReward = useCallback(() => {
    setShowReward(true);
    setTimeout(() => setShowReward(false), 2000);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  const renderStimulus = () => {
    const commonProps = { sizePixels, isStimulus: true, onRendered: onStimulusRendered };

    switch (testType) {
      case "preferential-looking":
        return (
          <div className="flex items-center justify-center gap-2 w-full h-full">
            <div className="w-1/2 h-full flex items-center justify-center">
              <GratingRenderer
                cpd={cpd}
                pxPerDegree={pxPerDegree}
                size={Math.min(screenWidth / 2, screenHeight) * 0.9}
                isStimulus={true}
                onRendered={onStimulusRendered}
              />
            </div>
            <div className="w-1/2 h-full bg-stimulus" />
          </div>
        );
      case "tumbling-e":
        return (
          <TumblingE
            {...commonProps}
            orientation={(stimulusParams.orientation as "up" | "down" | "left" | "right") || "up"}
          />
        );
      case "lea-symbols":
        return (
          <LeaSymbols
            {...commonProps}
            symbol={(stimulusParams.symbol as "apple" | "square" | "circle" | "house") || "apple"}
          />
        );
      case "landolt-c":
        return (
          <LandoltC
            {...commonProps}
            gapOrientation={(stimulusParams.gapOrientation as "up" | "down" | "left" | "right") || "up"}
          />
        );
      case "color-vision":
        return (
          <ColorVisionPlate
            {...commonProps}
            plateIndex={(stimulusParams.plateIndex as number) || 0}
          />
        );
      case "stereopsis":
        return (
          <StereopsisStimulus
            {...commonProps}
            disparityArcSec={(stimulusParams.disparityArcSec as number) || 400}
            pxPerDegree={pxPerDegree}
          />
        );
      default:
        return <div className="text-white text-2xl">Preparing stimulus...</div>;
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-stimulus flex items-center justify-center overflow-hidden"
    >
      {showAttentionGetter && (
        <div className="absolute inset-0 flex items-center justify-center z-20 animate-bounce">
          <div className="text-6xl">👋</div>
        </div>
      )}

      {renderStimulus()}

      {showReward && (
        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
          <div className="text-6xl animate-ping">⭐</div>
        </div>
      )}

      <button
        onClick={toggleFullscreen}
        className="absolute bottom-3 right-3 z-30 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-colors"
        title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
      >
        {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
      </button>

      {!isTestRunning && (
        <div className="absolute bottom-4 left-4 text-white/50 text-xs">
          Session: {testType.replace("-", " ")}
        </div>
      )}
    </div>
  );
}
