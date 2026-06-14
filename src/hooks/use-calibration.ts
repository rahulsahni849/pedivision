"use client";

import { useState, useCallback, useEffect } from "react";

interface CalibrationState {
  ppi: number;
  mmPerPx: number;
  pxPerDegree: number;
  distanceCm: number;
  isCalibrated: boolean;
  method: string;
}

export function useCalibration() {
  const [state, setState] = useState<CalibrationState>({
    ppi: 0,
    mmPerPx: 0,
    pxPerDegree: 0,
    distanceCm: 57,
    isCalibrated: false,
    method: "auto",
  });

  const detectPPI = useCallback(() => {
    if (typeof window === "undefined") return;
    const widthPx = screen.width * (window.devicePixelRatio || 1);
    const widthMm = screen.width / (screen.width / (screen.width * 25.4 / (window.devicePixelRatio || 1)));
    const ppi = Math.round(widthPx / (widthMm / 25.4));
    setState((prev) => ({ ...prev, ppi, mmPerPx: 25.4 / ppi }));
  }, []);

  const calculatePxPerDegree = useCallback((ppi: number, distanceCm: number) => {
    const distanceInches = distanceCm / 2.54;
    return distanceInches * ppi * Math.tan((Math.PI / 180) * 1);
  }, []);

  const calibrateWithCard = useCallback((sliderMmPerPx: number) => {
    const ppi = Math.round(25.4 / sliderMmPerPx);
    const pxPerDegree = calculatePxPerDegree(ppi, state.distanceCm);
    setState((prev) => ({
      ...prev,
      ppi,
      mmPerPx: sliderMmPerPx,
      pxPerDegree,
      isCalibrated: true,
      method: "credit-card",
    }));
  }, [state.distanceCm, calculatePxPerDegree]);

  const setDistance = useCallback((cm: number) => {
    setState((prev) => {
      const pxPerDegree = calculatePxPerDegree(prev.ppi, cm);
      return { ...prev, distanceCm: cm, pxPerDegree, isCalibrated: true };
    });
  }, [calculatePxPerDegree]);

  const verifyMinPPI = useCallback(
    (minPPI = 100) => {
      return state.ppi >= minPPI;
    },
    [state.ppi]
  );

  const getStimulusPixels = useCallback(
    (cpd: number) => {
      if (!state.pxPerDegree) return 0;
      return Math.round(state.pxPerDegree / cpd);
    },
    [state.pxPerDegree]
  );

  useEffect(() => {
    detectPPI();
  }, [detectPPI]);

  return {
    ...state,
    detectPPI,
    calibrateWithCard,
    setDistance,
    verifyMinPPI,
    getStimulusPixels,
  };
}
