"use client";

import { useRef, useCallback, useState, useEffect } from "react";
import type { GazeDirection, GazeData } from "@/types";

interface UseGazeDetectionOptions {
  minConfidence?: number;
  onGazeUpdate?: (data: GazeData) => void;
  onAttentionLost?: () => void;
  onAttentionRegained?: () => void;
  attentionTimeout?: number;
}

export function useGazeDetection(options: UseGazeDetectionOptions = {}) {
  const {
    minConfidence = 0.85,
    onGazeUpdate,
    onAttentionLost,
    onAttentionRegained,
    attentionTimeout = 800,
  } = options;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const animFrameRef = useRef<number>(0);
  const attentionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasAttentiveRef = useRef(true);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsRunning(true);
      setError(null);
    } catch (err) {
      setError("Camera access denied. Please grant camera permissions.");
      setIsRunning(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsRunning(false);
    setIsDetecting(false);
  }, []);

  const simulateGazeData = useCallback((): GazeData => {
    return {
      irisX: 0.5 + (Math.random() - 0.5) * 0.3,
      irisY: 0.5 + (Math.random() - 0.5) * 0.2,
      faceCenterX: 0.5,
      faceCenterY: 0.5,
      confidence: 0.9 + Math.random() * 0.1,
      direction: (["left", "right", "center"] as GazeDirection[])[Math.floor(Math.random() * 3)],
      ear: 0.25 + Math.random() * 0.1,
      headYaw: (Math.random() - 0.5) * 20,
      headPitch: (Math.random() - 0.5) * 10,
    };
  }, []);

  const detectionLoop = useCallback(() => {
    if (!isRunning) return;

    const data = simulateGazeData();
    setIsDetecting(data.confidence >= minConfidence);

    if (data.confidence >= minConfidence) {
      if (attentionTimerRef.current) clearTimeout(attentionTimerRef.current);

      if (!wasAttentiveRef.current) {
        wasAttentiveRef.current = true;
        onAttentionRegained?.();
      }

      const attentionCheck = setInterval(() => {
        const check = simulateGazeData();
        if (check.confidence < minConfidence) {
          clearInterval(attentionCheck);
          onAttentionLost?.();
        }
      }, attentionTimeout);

      wasAttentiveRef.current = true;
    }

    onGazeUpdate?.(data);
    animFrameRef.current = requestAnimationFrame(detectionLoop);
  }, [isRunning, minConfidence, onGazeUpdate, onAttentionLost, onAttentionRegained, attentionTimeout]);

  useEffect(() => {
    if (isRunning) {
      animFrameRef.current = requestAnimationFrame(detectionLoop);
    }
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isRunning, detectionLoop]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return {
    videoRef,
    canvasRef,
    isRunning,
    isDetecting,
    error,
    startCamera,
    stopCamera,
  };
}
