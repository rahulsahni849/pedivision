"use client";

import { useRef, useEffect, useCallback } from "react";

type LeaSymbol = "apple" | "square" | "circle" | "house";

interface LeaSymbolsProps {
  symbol: LeaSymbol;
  sizePixels: number;
  isStimulus?: boolean;
  onRendered?: () => void;
}

const symbolRenderers: Record<LeaSymbol, (ctx: CanvasRenderingContext2D, s: number) => void> = {
  apple: (ctx, s) => {
    const cx = s / 2, cy = s / 2, r = s * 0.35;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - r * 0.3, cy - r * 0.2, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + r * 0.3, cy - r * 0.2, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.9);
    ctx.lineTo(cx, cy - r * 1.3);
    ctx.stroke();
  },
  square: (ctx, s) => {
    const margin = s * 0.15;
    ctx.fillRect(margin, margin, s - 2 * margin, s - 2 * margin);
  },
  circle: (ctx, s) => {
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.35, 0, Math.PI * 2);
    ctx.fill();
  },
  house: (ctx, s) => {
    const m = s * 0.12;
    ctx.beginPath();
    ctx.moveTo(s / 2, m);
    ctx.lineTo(s - m, s * 0.4);
    ctx.lineTo(s - m, s - m);
    ctx.lineTo(m, s - m);
    ctx.lineTo(m, s * 0.4);
    ctx.closePath();
    ctx.fill();
  },
};

export function LeaSymbols({
  symbol,
  sizePixels,
  isStimulus = true,
  onRendered,
}: LeaSymbolsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const renderSymbol = useCallback(() => {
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

    ctx.strokeStyle = "#000";
    ctx.fillStyle = "#000";
    ctx.lineWidth = Math.max(2, sizePixels * 0.04);

    symbolRenderers[symbol](ctx, sizePixels);
    onRendered?.();
  }, [symbol, sizePixels, onRendered]);

  useEffect(() => {
    renderSymbol();
  }, [renderSymbol]);

  if (!isStimulus) return null;

  return (
    <canvas
      ref={canvasRef}
      className="block"
      style={{ width: sizePixels, height: sizePixels }}
    />
  );
}
