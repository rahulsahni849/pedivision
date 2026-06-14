"use client";

import { useRef, useEffect, useCallback } from "react";

interface ColorVisionPlateProps {
  plateIndex: number;
  sizePixels: number;
  isStimulus?: boolean;
  onRendered?: () => void;
}

const plates = [
  { number: 12, bg: [150, 150, 150], fg: [200, 50, 50] },
  { number: 8, bg: [150, 150, 150], fg: [50, 180, 50] },
  { number: 6, bg: [200, 180, 180], fg: [50, 200, 50] },
  { number: 29, bg: [120, 180, 120], fg: [200, 50, 50] },
  { number: 57, bg: [180, 120, 120], fg: [50, 50, 180] },
  { number: 5, bg: [160, 160, 130], fg: [200, 60, 60] },
];

export function ColorVisionPlate({
  plateIndex,
  sizePixels,
  isStimulus = true,
  onRendered,
}: ColorVisionPlateProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const plate = plates[plateIndex % plates.length];

  const renderPlate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = sizePixels * dpr;
    canvas.height = sizePixels * dpr;
    ctx.scale(dpr, dpr);

    const dotSize = sizePixels / 30;
    const cols = Math.floor(sizePixels / dotSize);
    const rows = Math.floor(sizePixels / dotSize);
    const numStr = plate.number.toString();

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = col * dotSize + dotSize / 2;
        const y = row * dotSize + dotSize / 2;
        const noise = (Math.random() - 0.5) * 40;

        const isNumberArea = row > rows * 0.3 && row < rows * 0.7 &&
          col > cols * 0.2 && col < cols * 0.8;
        const idx = Math.floor((row / rows) * numStr.length);
        const char = numStr[idx];
        const charX = col / cols;
        const charPos = idx / numStr.length;
        const isCharCol = Math.abs(charX - (0.2 + charPos * 0.6)) < 0.08;

        let r, g, b;
        if (isNumberArea && isCharCol) {
          r = Math.max(0, Math.min(255, plate.fg[0] + noise));
          g = Math.max(0, Math.min(255, plate.fg[1] + noise));
          b = Math.max(0, Math.min(255, plate.fg[2] + noise));
        } else {
          r = Math.max(0, Math.min(255, plate.bg[0] + noise));
          g = Math.max(0, Math.min(255, plate.bg[1] + noise));
          b = Math.max(0, Math.min(255, plate.bg[2] + noise));
        }

        ctx.beginPath();
        ctx.arc(x, y, dotSize * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fill();
      }
    }

    onRendered?.();
  }, [plateIndex, sizePixels, plate, onRendered]);

  useEffect(() => {
    renderPlate();
  }, [renderPlate]);

  if (!isStimulus) return null;

  return (
    <canvas
      ref={canvasRef}
      className="block"
      style={{ width: sizePixels, height: sizePixels }}
    />
  );
}
