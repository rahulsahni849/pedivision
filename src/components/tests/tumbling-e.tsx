"use client";

import { useRef, useEffect, useCallback } from "react";

type Orientation = "up" | "down" | "left" | "right";

interface TumblingEProps {
  sizePixels: number;
  orientation: Orientation;
  isStimulus?: boolean;
  onRendered?: () => void;
}

export function TumblingE({
  sizePixels,
  orientation,
  isStimulus = true,
  onRendered,
}: TumblingEProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const renderE = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = sizePixels * dpr;
    canvas.height = sizePixels * dpr;
    ctx.scale(dpr, dpr);

    const s = sizePixels;
    const strokeW = s / 5;
    const gap = s / 5;

    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, s, s);

    ctx.fillStyle = "#808080";

    const orientations: Record<Orientation, { dx: number; dy: number; w: number; h: number }[]> = {
      up: [
        { dx: strokeW, dy: 0, w: s - 2 * strokeW, h: strokeW },
        { dx: 0, dy: 0, w: strokeW, h: s },
        { dx: s - strokeW, dy: 0, w: strokeW, h: s / 2 },
      ],
      down: [
        { dx: strokeW, dy: s - strokeW, w: s - 2 * strokeW, h: strokeW },
        { dx: 0, dy: 0, w: strokeW, h: s },
        { dx: s - strokeW, dy: s / 2, w: strokeW, h: s / 2 },
      ],
      left: [
        { dx: 0, dy: strokeW, w: strokeW, h: s - 2 * strokeW },
        { dx: 0, dy: 0, w: s, h: strokeW },
        { dx: 0, dy: s - strokeW, w: s / 2, h: strokeW },
      ],
      right: [
        { dx: s - strokeW, dy: strokeW, w: strokeW, h: s - 2 * strokeW },
        { dx: 0, dy: 0, w: s, h: strokeW },
        { dx: s / 2, dy: s - strokeW, w: s / 2, h: strokeW },
      ],
    };

    const rects = orientations[orientation];
    for (const r of rects) {
      ctx.fillRect(r.dx, r.dy, r.w, r.h);
    }

    onRendered?.();
  }, [sizePixels, orientation, onRendered]);

  useEffect(() => {
    renderE();
  }, [renderE]);

  if (!isStimulus) return null;

  return (
    <canvas
      ref={canvasRef}
      className="block"
      style={{ width: sizePixels, height: sizePixels }}
    />
  );
}
