"use client";

import { useRef, useEffect, useCallback } from "react";

type GapOrientation = "up" | "down" | "left" | "right";

interface LandoltCProps {
  sizePixels: number;
  gapOrientation: GapOrientation;
  strokeWidth?: number;
  isStimulus?: boolean;
  onRendered?: () => void;
}

export function LandoltC({
  sizePixels,
  gapOrientation,
  strokeWidth,
  isStimulus = true,
  onRendered,
}: LandoltCProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sw = strokeWidth ?? sizePixels / 5;

  const renderC = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = sizePixels * dpr;
    canvas.height = sizePixels * dpr;
    ctx.scale(dpr, dpr);

    const cx = sizePixels / 2;
    const cy = sizePixels / 2;
    const outerR = sizePixels / 2 - sw / 2;
    const innerR = outerR - sw;

    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, sizePixels, sizePixels);

    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.fillStyle = "#000";
    ctx.fill();

    const gapAngle = (() => {
      switch (gapOrientation) {
        case "up": return -Math.PI / 2;
        case "down": return Math.PI / 2;
        case "left": return Math.PI;
        case "right": return 0;
      }
    })();

    const gapHalfAngle = (sw / 2) / outerR;

    ctx.beginPath();
    ctx.moveTo(cx + innerR * Math.cos(gapAngle - gapHalfAngle), cy + innerR * Math.sin(gapAngle - gapHalfAngle));
    ctx.lineTo(cx + outerR * Math.cos(gapAngle - gapHalfAngle), cy + outerR * Math.sin(gapAngle - gapHalfAngle));
    ctx.arc(cx, cy, outerR, gapAngle - gapHalfAngle, gapAngle + gapHalfAngle);
    ctx.lineTo(cx + innerR * Math.cos(gapAngle + gapHalfAngle), cy + innerR * Math.sin(gapAngle + gapHalfAngle));
    ctx.arc(cx, cy, innerR, gapAngle + gapHalfAngle, gapAngle - gapHalfAngle, true);
    ctx.closePath();
    ctx.fillStyle = "#808080";
    ctx.fill();

    onRendered?.();
  }, [sizePixels, gapOrientation, sw, onRendered]);

  useEffect(() => {
    renderC();
  }, [renderC]);

  if (!isStimulus) return null;

  return (
    <canvas
      ref={canvasRef}
      className="block"
      style={{ width: sizePixels, height: sizePixels }}
    />
  );
}
