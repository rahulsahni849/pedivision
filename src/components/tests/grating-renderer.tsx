"use client";

import { useRef, useEffect, useCallback } from "react";

interface GratingRendererProps {
  cpd: number;
  pxPerDegree: number;
  size: number;
  contrast?: number;
  orientation?: "vertical" | "horizontal";
  type?: "sine" | "square";
  circular?: boolean;
  isStimulus?: boolean;
  onRendered?: () => void;
}

export function GratingRenderer({
  cpd,
  pxPerDegree,
  size,
  contrast = 0.9,
  orientation = "vertical",
  type = "square",
  circular = true,
  isStimulus = true,
  onRendered,
}: GratingRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const renderGrating = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const halfCycleDeg = 1 / (2 * cpd);
    const halfCycleRad = halfCycleDeg * (Math.PI / 180);
    const ppcm = pxPerDegree / (180 / Math.PI);
    const stripeWidthPx = Math.max(1.5, pxPerDegree ? (1 / (2 * cpd)) * (Math.PI / 180) * (57 * ppcm) : 28);

    const effectiveSW = pxPerDegree > 0
      ? Math.max(1.5, (halfCycleRad * 57 * ppcm))
      : 28;

    let sw = effectiveSW;
    if (!pxPerDegree) sw = 28;

    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);

    const n = Math.ceil(size / sw) + 1;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#000" : "#fff";
      const pos = orientation === "vertical" ? Math.round(i * sw) : 0;
      const w = orientation === "vertical" ? Math.ceil(sw) : size;
      const h = orientation === "vertical" ? size : Math.ceil(sw);
      ctx.fillRect(
        orientation === "vertical" ? pos : 0,
        orientation === "horizontal" ? pos : 0,
        w,
        h
      );
    }

    if (circular) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.restore();
    }

    onRendered?.();
  }, [cpd, pxPerDegree, size, contrast, orientation, type, circular, onRendered]);

  useEffect(() => {
    renderGrating();
  }, [renderGrating]);

  if (!isStimulus) return null;

  return (
    <canvas
      ref={canvasRef}
      className="block"
      style={{
        width: size,
        height: size,
        borderRadius: circular ? "50%" : 0,
      }}
    />
  );
}
