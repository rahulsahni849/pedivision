"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { Camera, CameraOff } from "lucide-react";

interface GazeData {
  dx: number;
  dy: number;
  sector: string;
  isFaceCentered: boolean;
}

interface WebcamPreviewProps {
  onGazeUpdate?: (data: GazeData) => void;
  onFaceDetected?: (detected: boolean) => void;
  mode?: "manual" | "automated";
  phase?: string;
}

export function WebcamPreview({
  onGazeUpdate,
  onFaceDetected,
  mode = "manual",
  phase = "idle",
}: WebcamPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [statusDot, setStatusDot] = useState<"off" | "detected" | "locked">("off");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const faceMeshRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const gazeWindowRef = useRef<string[]>([]);
  const GW_SIZE = 40;
  const GAZE_T = 0.055;
  const baselineRef = useRef({ dx: 0, dy: 0 });
  const baselineSamples = useRef<{ x: number; y: number }[]>([]);
  const latestGazeRef = useRef({ x: 0, y: 0 });

  const drawOverlay = useCallback((
    lm: any[],
    dx: number,
    dy: number,
    isCentered: boolean
  ) => {
    const canvas = overlayRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.clientWidth || 180;
    canvas.height = canvas.clientHeight || 135;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!lm) return;

    const w = canvas.width;
    const h = canvas.height;

    const drawPt = (pt: any, color: string, size = 1.5) => {
      if (!pt) return;
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, size, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    };

    drawPt(lm[33], "#38bdf8");
    drawPt(lm[133], "#38bdf8");
    drawPt(lm[468], "#4ade80", 2);
    drawPt(lm[362], "#38bdf8");
    drawPt(lm[263], "#38bdf8");
    drawPt(lm[473], "#4ade80", 2);
    drawPt(lm[1], "#fbbf24", 2);

    const nose = lm[1];
    if (nose) {
      const arrowScale = 220;
      const endX = nose.x * w + dx * arrowScale;
      const endY = nose.y * h + dy * arrowScale;

      ctx.beginPath();
      ctx.moveTo(nose.x * w, nose.y * h);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = isCentered ? "#4ade80" : "#fbbf24";
      ctx.lineWidth = 2;
      ctx.stroke();

      const angle = Math.atan2(endY - nose.y * h, endX - nose.x * w);
      ctx.beginPath();
      ctx.moveTo(endX, endY);
      ctx.lineTo(endX - 6 * Math.cos(angle - Math.PI / 6), endY - 6 * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(endX - 6 * Math.cos(angle + Math.PI / 6), endY - 6 * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fillStyle = isCentered ? "#4ade80" : "#fbbf24";
      ctx.fill();
    }
  }, []);

  const processFaceResults = useCallback((results: any) => {
    if (!results.multiFaceLandmarks || !results.multiFaceLandmarks.length) {
      setStatusDot("off");
      onFaceDetected?.(false);
      const canvas = overlayRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    const lm = results.multiFaceLandmarks[0];
    onFaceDetected?.(true);

    const leftOuter = lm[33];
    const leftInner = lm[133];
    const leftIris = lm[468];
    const leftTop = lm[159];
    const leftBottom = lm[145];
    const rightInner = lm[362];
    const rightOuter = lm[263];
    const rightIris = lm[473];
    const rightTop = lm[386];
    const rightBottom = lm[374];

    const lew = (leftInner.x - leftOuter.x) || 0.01;
    const lgx = (leftIris.x - leftOuter.x) / lew - 0.5;
    const rew = (rightOuter.x - rightInner.x) || 0.01;
    const rgx = (rightIris.x - rightInner.x) / rew - 0.5;
    const eyeGazeX = (lgx + rgx) / 2;

    const leh = (leftBottom.y - leftTop.y) || 0.01;
    const lgy = (leftIris.y - leftTop.y) / leh - 0.5;
    const reh = (rightBottom.y - rightTop.y) || 0.01;
    const rgy = (rightIris.y - rightTop.y) / reh - 0.5;
    const eyeGazeY = (lgy + rgy) / 2;

    const nose = lm[1];
    const chin = lm[152];
    const forehead = lm[10];
    const eyeCenterX = (leftOuter.x + rightOuter.x) / 2;
    const eyeDistX = (rightOuter.x - leftOuter.x) || 0.01;
    const headTurnX = (nose.x - eyeCenterX) / eyeDistX;

    const faceCenterY = (forehead.y + chin.y) / 2;
    const faceHeight = (chin.y - forehead.y) || 0.01;
    const headTurnY = (nose.y - faceCenterY) / faceHeight;

    const totalGazeX = headTurnX * 1.5 + eyeGazeX;
    const totalGazeY = headTurnY * 1.5 + eyeGazeY;

    latestGazeRef.current = { x: totalGazeX, y: totalGazeY };

    const dx = totalGazeX - baselineRef.current.dx;
    const dy = totalGazeY - baselineRef.current.dy;
    const isCentered = Math.sqrt(dx * dx + dy * dy) < GAZE_T * 0.7;

    drawOverlay(lm, dx, dy, isCentered);

    if (mode !== "automated") {
      setStatusDot(isCentered ? "locked" : "detected");
      return;
    }

    if (phase === "fixation") {
      baselineSamples.current.push({ x: totalGazeX, y: totalGazeY });
      if (baselineSamples.current.length > 60) baselineSamples.current.shift();
      if (baselineSamples.current.length > 10) {
        const avgX = baselineSamples.current.reduce((a, s) => a + s.x, 0) / baselineSamples.current.length;
        const avgY = baselineSamples.current.reduce((a, s) => a + s.y, 0) / baselineSamples.current.length;
        baselineRef.current = { dx: avgX, dy: avgY };
      }

      const dist = Math.sqrt(dx * dx + dy * dy);
      const gw = gazeWindowRef.current;
      gw.push(dist < GAZE_T * 0.7 ? "center" : "off");
      if (gw.length > GW_SIZE) gw.shift();

      const centerCount = gw.filter((s: string) => s === "center").length;
      setStatusDot(dist < GAZE_T * 0.7 ? "locked" : "detected");
      return;
    }

    if (phase !== "testing") return;

    let sector = "center";
    const ax = Math.abs(dx), ay = Math.abs(dy);
    if (ax > GAZE_T || ay > GAZE_T) {
      const h = dx < -GAZE_T ? "r" : dx > GAZE_T ? "l" : "";
      const v = dy < -GAZE_T ? "t" : dy > GAZE_T ? "b" : "";
      if (h && v) sector = v + h;
      else if (h) sector = "";
      else if (v) sector = "";
    }

    setStatusDot(sector !== "center" ? "locked" : "detected");
    onGazeUpdate?.({ dx, dy, sector, isFaceCentered: isCentered });

    gazeWindowRef.current.push(sector);
    if (gazeWindowRef.current.length > GW_SIZE) gazeWindowRef.current.shift();

    const hitCount = gazeWindowRef.current.filter((s: string) => s !== "center").length;
  }, [mode, phase, drawOverlay, onGazeUpdate, onFaceDetected]);

  useEffect(() => {
    let faceMesh: any = null;
    let cancelled = false;

    async function init() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: 640, height: 480 },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        setCameraError(null);

        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/face_mesh.js";
        script.crossOrigin = "anonymous";
        script.onload = () => {
          if (cancelled || typeof window.FaceMesh === "undefined") {
            setLoading(false);
            return;
          }
          faceMesh = new window.FaceMesh({
            locateFile: (f: string) =>
              `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/${f}`,
          });
          faceMesh.setOptions({
            maxNumFaces: 1,
            refineLandmarks: true,
            minDetectionConfidence: 0.45,
            minTrackingConfidence: 0.45,
          });
          faceMesh.onResults(processFaceResults);
          faceMesh.initialize().then(() => {
            setLoading(false);
            runLoop();
          }).catch(() => setLoading(false));
        };
        script.onerror = () => setLoading(false);
        document.head.appendChild(script);
      } catch {
        setCameraError("Camera access denied. Check HTTPS.");
        setLoading(false);
      }
    }

    async function runLoop() {
      if (cancelled) return;
      const video = videoRef.current;
      if (!video || video.paused || video.ended) {
        setTimeout(runLoop, 250);
        return;
      }
      if (faceMesh && video.readyState >= 2) {
        try { await faceMesh.send({ image: video }); } catch {}
      }
      requestAnimationFrame(runLoop);
    }

    init();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [processFaceResults]);

  const dotColor = statusDot === "locked"
    ? "bg-green-500"
    : statusDot === "detected"
    ? "bg-amber-400"
    : "bg-red-500";

  return (
    <div
      className={`fixed bottom-5 right-5 z-50 transition-all duration-300 overflow-hidden ${
        collapsed ? "w-12 h-12 rounded-full" : "w-44 h-32 rounded-2xl"
      } bg-gray-950 border-2 shadow-xl`}
      style={{
        borderColor:
          statusDot === "locked" ? "#4ade80" : statusDot === "detected" ? "#fbbf24" : "#334155",
      }}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          setCollapsed(!collapsed);
        }}
        className="absolute top-1.5 right-1.5 z-10 w-6 h-6 rounded-full bg-gray-900/80 border border-white/20 text-white flex items-center justify-center text-xs font-bold hover:bg-gray-700 transition-colors"
        title={collapsed ? "Show camera" : "Collapse"}
      >
        {collapsed ? <Camera className="h-3.5 w-3.5" /> : <CameraOff className="h-3.5 w-3.5" />}
      </button>

      {cameraError && !collapsed && (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-red-400 p-2 text-center">
          {cameraError}
        </div>
      )}

      {!cameraError && !collapsed && (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1]"
          />
          <canvas
            ref={overlayRef}
            className="absolute inset-0 w-full h-full z-[2] scale-x-[-1] pointer-events-none"
          />
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-950/80 z-[3]">
              <span className="text-[.6rem] text-white/60 font-bold uppercase tracking-wider">
                Loading tracker…
              </span>
            </div>
          )}
        </>
      )}

      {collapsed && (
        <div
          className="absolute inset-0 flex items-center justify-center cursor-pointer"
          onClick={() => setCollapsed(false)}
        >
          <Camera className="h-5 w-5 text-white/70" />
        </div>
      )}

      <div
        className={`absolute bottom-1.5 left-1.5 w-3 h-3 rounded-full border-2 border-gray-950 z-[5] transition-colors ${dotColor}`}
      />
    </div>
  );
}
