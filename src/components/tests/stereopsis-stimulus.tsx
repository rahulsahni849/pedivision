"use client";

import { useRef, useEffect, useCallback } from "react";

interface StereopsisStimulusProps {
  disparityArcSec: number;
  pxPerDegree: number;
  sizePixels: number;
  isAnaglyph?: boolean;
  isStimulus?: boolean;
  onRendered?: () => void;
}

export function StereopsisStimulus({
  disparityArcSec,
  pxPerDegree,
  sizePixels,
  isAnaglyph = true,
  isStimulus = true,
  onRendered,
}: StereopsisStimulusProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const renderStereo = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = sizePixels * dpr;
    canvas.height = sizePixels * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, sizePixels, sizePixels);

    const cx = sizePixels / 2;
    const cy = sizePixels / 2;
    const circleR = sizePixels * 0.12;
    const spacing = sizePixels * 0.25;

    const disparityPixels = (disparityArcSec / 3600) * pxPerDegree;
    const offset = Math.round(disparityPixels);

    if (isAnaglyph) {
      for (let side = -1; side <= 1; side += 2) {
        const x = cx + side * spacing;
        const dotSize = 3;

        for (let i = -circleR; i < circleR; i++) {
          for (let j = -circleR; j < circleR; j++) {
            if (i * i + j * j < circleR * circleR) {
              const px = Math.round(x + j);
              const py = Math.round(cy + i);
              if (px >= 0 && px < sizePixels && py >= 0 && py < sizePixels) {
                const rand = (Math.sin(px * 13.37 + py * 7.13) * 0.5 + 0.5);
                if (side === -1) {
                  ctx.fillStyle = rand > 0.5 ? "#ff0000" : "#000000";
                } else {
                  const dispPx = px + offset;
                  if (dispPx >= 0 && dispPx < sizePixels) {
                    const rand2 = (Math.sin(dispPx * 13.37 + py * 7.13) * 0.5 + 0.5);
                    ctx.fillStyle = rand2 > 0.5 ? "#00ffff" : "#000000";
                  }
                }
                ctx.fillRect(px, py, dotSize, dotSize);
              }
            }
          }
        }
      }
    } else {
      const dotSize = 3;
      for (let side = -1; side <= 1; side += 2) {
        const x = cx + side * spacing;
        for (let i = -circleR; i < circleR; i++) {
          for (let j = -circleR; j < circleR; j++) {
            if (i * i + j * j < circleR * circleR) {
              const px = Math.round(x + j);
              const py = Math.round(cy + i);
              if (px >= 0 && px < sizePixels && py >= 0 && py < sizePixels) {
                const rand = (Math.sin(px * 13.37 + py * 7.13) * 0.5 + 0.5);
                ctx.fillStyle = rand > 0.5 ? "#ffffff" : "#000000";
                ctx.fillRect(px, py, dotSize, dotSize);
              }
            }
          }
        }
      }
    }

    onRendered?.();
  }, [disparityArcSec, pxPerDegree, sizePixels, isAnaglyph, onRendered]);

  useEffect(() => {
    renderStereo();
  }, [renderStereo]);

  if (!isStimulus) return null;

  return (
    <canvas
      ref={canvasRef}
      className="block"
      style={{ width: sizePixels, height: sizePixels }}
    />
  );
}
