"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { GratingRenderer } from "./grating-renderer";
import { WebcamPreview } from "./webcam-preview";
import { Button } from "@/components/ui/button";
import { useCalibration } from "@/hooks/use-calibration";

const CPD_LEVELS = [0.5, 1.0, 2.0, 3.0, 4.0, 6.0, 8.0, 10.0, 12.0, 16.0, 20.0, 24.0, 30.0];
const EMOJIS = ["🚗", "🐻", "🎈", "🦁", "🐸", "🌟", "🦋", "🐧", "🍭", "🎪"];
const RESPONSE_TIMEOUT_MS = 8000;
const CIRCUMFERENCE = 175.9;

type Quadrant = "tl" | "tr" | "bl" | "br";
type Phase = "idle" | "fixation" | "testing";
type Mode = "manual" | "automated";

interface PLTTestProps {
  onComplete: (result: { snellen: string; cpd: number; notes: string }) => void;
  onBack: () => void;
}

export function PLTTest({ onComplete, onBack }: PLTTestProps) {
  const { pxPerDegree } = useCalibration();

  const [mode, setMode] = useState<Mode>("manual");
  const [phase, setPhase] = useState<Phase>("idle");
  const [visible, setVisible] = useState(false);
  const [levelIdx, setLevelIdx] = useState(0);
  const [pos, setPos] = useState<Quadrant>("tr");
  const [failsAtLevel, setFailsAtLevel] = useState(0);
  const [locked, setLocked] = useState(false);
  const [showPanel, setShowPanel] = useState(true);
  const [showFixation, setShowFixation] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [showRetry, setShowRetry] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [resultNote, setResultNote] = useState("");
  const [attractorEmoji, setAttractorEmoji] = useState("🚗");
  const gazeWindowRef = useRef<string[]>([]);
  const GW_SIZE = 40;
  const GAZE_T = 0.055;

  const countdownRef = useRef<ReturnType<typeof requestAnimationFrame> | null>(null);
  const countdownStartRef = useRef(0);

  const cpd = CPD_LEVELS[levelIdx];
  const snellenDen = Math.round(600 / cpd);

  const gridSize = typeof window !== "undefined"
    ? Math.round(Math.min(window.innerWidth, window.innerHeight) * 0.8 / 2)
    : 200;

  const quadrants: { key: Quadrant; label: string; col: number; row: number }[] = [
    { key: "tl", label: "↖", col: 0, row: 0 },
    { key: "tr", label: "↗", col: 1, row: 0 },
    { key: "bl", label: "↙", col: 0, row: 1 },
    { key: "br", label: "↘", col: 1, row: 1 },
  ];

  const startCountdown = useCallback((onExpire: () => void) => {
    stopCountdown();
    countdownStartRef.current = performance.now();
    const tick = (now: number) => {
      const elapsed = now - countdownStartRef.current;
      const remaining = Math.max(0, RESPONSE_TIMEOUT_MS - elapsed);
      setCountdown(Math.ceil(remaining / 1000));
      if (remaining > 0) {
        countdownRef.current = requestAnimationFrame(tick);
      } else {
        setCountdown(null);
        onExpire();
      }
    };
    countdownRef.current = requestAnimationFrame(tick);
  }, []);

  const stopCountdown = useCallback(() => {
    if (countdownRef.current) {
      cancelAnimationFrame(countdownRef.current);
      countdownRef.current = null;
    }
    setCountdown(null);
  }, []);

  const startFixationPhase = useCallback(() => {
    setPhase("fixation");
    setVisible(false);
    setLocked(false);
    stopCountdown();
    setAttractorEmoji(EMOJIS[Math.floor(Math.random() * EMOJIS.length)]);
    setShowFixation(true);
  }, [stopCountdown]);

  const showStimulus = useCallback(() => {
    setPhase("testing");
    setVisible(true);
    setLocked(false);
    setShowFixation(false);
    const positions: Quadrant[] = ["tl", "tr", "bl", "br"];
    setPos(positions[Math.floor(Math.random() * positions.length)]);
    startCountdown(() => setShowRetry(true));
  }, [startCountdown]);

  const resolveGaze = useCallback((correct: boolean, source: string) => {
    if (locked || phase !== "testing") return;
    setLocked(true);
    stopCountdown();

    if (correct) {
      setFailsAtLevel(0);
      if (levelIdx < CPD_LEVELS.length - 1) {
        const jump = levelIdx < 4 ? 2 : 1;
        const nextIdx = Math.min(levelIdx + jump, CPD_LEVELS.length - 1);
        setTimeout(() => {
          setLevelIdx(nextIdx);
          setLocked(false);
          startFixationPhase();
        }, 600);
      } else {
        setResultNote("Maximum acuity reached");
        setShowResult(true);
      }
    } else {
      setFailsAtLevel((prev) => {
        const newFails = prev + 1;
        if (newFails === 1) {
          setTimeout(() => {
            setLocked(false);
            startFixationPhase();
          }, 600);
        } else {
          if (levelIdx > 0) {
            setTimeout(() => {
              setLevelIdx((l) => Math.max(0, l - 1));
              setLocked(false);
              startFixationPhase();
            }, 600);
          }
          return 0;
        }
        return newFails;
      });
    }
  }, [locked, phase, levelIdx, stopCountdown, startFixationPhase]);

  const switchMode = useCallback((newMode: Mode) => {
    setMode(newMode);
    setLocked(false);
    stopCountdown();

    if (newMode === "manual") {
      setPhase("idle");
      setVisible(false);
      setShowFixation(false);
      setShowPanel(true);
    } else {
      setShowPanel(true);
      startFixationPhase();
    }
  }, [stopCountdown, startFixationPhase]);

  const endTest = useCallback((notes: string) => {
    setPhase("idle");
    setVisible(false);
    setLocked(false);
    stopCountdown();
    setShowFixation(false);
    setResultNote(notes);
    setShowResult(true);
  }, [stopCountdown]);

  useEffect(() => {
    return () => {
      stopCountdown();
    };
  }, [stopCountdown]);

  const handleGazeUpdate = useCallback((data: { dx: number; dy: number; sector: string }) => {
    if (mode !== "automated" || phase !== "testing" || !visible || locked) return;

    const gw = gazeWindowRef.current;
    gw.push(data.sector);
    if (gw.length > GW_SIZE) gw.shift();

    const hitCount = gw.filter((s) => s === pos).length;
    if (hitCount >= Math.round(GW_SIZE * 0.4)) {
      gazeWindowRef.current = [];
      resolveGaze(true, "Eye tracker");
    }
  }, [mode, phase, visible, locked, pos, resolveGaze]);

  const progressPct = ((levelIdx + 1) / CPD_LEVELS.length) * 100;

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-stimulus">
      {showFixation && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center bg-stimulus/80 cursor-pointer"
          onClick={() => {
            startFixationPhase();
            setTimeout(showStimulus, 300);
          }}
        >
          <div
            className="text-8xl animate-bounce cursor-pointer select-none"
            style={{ animation: "pulse-bounce 1.1s infinite ease-in-out" }}
            onClick={(e) => {
              e.stopPropagation();
              showStimulus();
            }}
          >
            {attractorEmoji}
          </div>
        </div>
      )}

      <div
        className="flex-1 grid grid-cols-2 grid-rows-2"
        onClick={() => {
          if (mode === "manual") setShowPanel(true);
        }}
      >
        {quadrants.map((q) => (
          <div
            key={q.key}
            className="flex items-center justify-center bg-stimulus relative"
          >
            {visible && pos === q.key && (
              <GratingRenderer
                cpd={cpd}
                pxPerDegree={pxPerDegree}
                size={gridSize}
                type="square"
                circular
                isStimulus
              />
            )}
          </div>
        ))}
      </div>

      {countdown !== null && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center pointer-events-none">
          <div className="relative w-16 h-16">
            <svg width="64" height="64" viewBox="0 0 64 64" className="transform -rotate-90">
              <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="5" />
              <circle
                cx="32" cy="32" r="28" fill="none" stroke="#38bdf8" strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={CIRCUMFERENCE * (1 - countdown / (RESPONSE_TIMEOUT_MS / 1000))}
                style={{ transition: "stroke-dashoffset 0.1s linear" }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-lg font-black text-white">
              {countdown}
            </div>
          </div>
          <span className="text-[.62rem] font-bold uppercase tracking-widest text-white/50">
            seconds left
          </span>
        </div>
      )}

      {/* Retry modal */}
      {showRetry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-7 w-full max-w-sm">
            <h2 className="text-xl font-extrabold text-amber-400 mb-2">⏱ No Response Detected</h2>
            <p className="text-sm text-gray-400 mb-5 leading-relaxed">
              The baby didn&apos;t gaze clearly at the stimulus within the time limit. What would you like to do?
            </p>
            <div className="space-y-2.5">
              {[
                { icon: "🔄", label: "Retry this level", desc: "Same frequency — baby might have been distracted", action: () => { setShowRetry(false); setLocked(false); startFixationPhase(); } },
                { icon: "⬇️", label: "Drop to easier level", desc: "Wider, easier-to-see stripes", action: () => { setShowRetry(false); setLocked(false); if (levelIdx > 0) setLevelIdx(l => l - 1); startFixationPhase(); } },
                { icon: "🖐", label: "Switch to Manual mode", desc: "You observe and decide — more reliable", action: () => { setShowRetry(false); switchMode("manual"); } },
                { icon: "✅", label: "End test & save result", desc: "Record current acuity as final", action: () => { setShowRetry(false); setLocked(false); endTest("Ended by observer"); } },
              ].map((opt) => (
                <button
                  key={opt.label}
                  onClick={opt.action}
                  className="w-full flex items-start gap-3 bg-gray-800 border border-gray-700 rounded-xl p-3.5 hover:border-blue-400 transition-colors text-left"
                >
                  <span className="text-2xl flex-shrink-0">{opt.icon}</span>
                  <div>
                    <strong className="block text-sm font-extrabold text-white">{opt.label}</strong>
                    <span className="text-xs text-gray-400">{opt.desc}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Result modal */}
      {showResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-7 w-full max-w-sm">
            <h2 className="text-2xl font-black text-blue-400 mb-1">Test Complete ✓</h2>
            <p className="text-xs text-gray-500 mb-4">{resultNote}</p>
            <div className="space-y-2 mb-4">
              {[
                { label: "Snellen Acuity", value: `20/${snellenDen}` },
                { label: "Spatial Frequency", value: `${cpd.toFixed(1)} CPD` },
                { label: "Level", value: `${levelIdx + 1} / ${CPD_LEVELS.length}` },
              ].map((row) => (
                <div key={row.label} className="flex justify-between items-center bg-gray-800 rounded-lg px-3.5 py-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400">{row.label}</span>
                  <span className="text-sm font-extrabold text-white">{row.value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => {
                setShowResult(false);
                setLevelIdx(0);
                setFailsAtLevel(0);
                setVisible(false);
                onBack();
              }}>
                New Patient
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  setShowResult(false);
                  setShowPanel(true);
                  switchMode("manual");
                }}
              >
                Continue
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Observer buttons (auto mode) */}
      {mode === "automated" && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30 flex gap-3">
          <Button
            variant="outline"
            className="border-green-500/30 text-green-400 bg-gray-900/80 hover:bg-gray-800"
            onClick={() => resolveGaze(true, "Observer: correct")}
          >
            ✓ Baby Looked
          </Button>
          <Button
            variant="outline"
            className="border-red-500/30 text-red-400 bg-gray-900/80 hover:bg-gray-800"
            onClick={() => resolveGaze(false, "Observer: no response")}
          >
            ✗ Didn't Look
          </Button>
        </div>
      )}

      {/* Bottom panel */}
      {showPanel && (
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-gray-950/95 border-t border-gray-800 rounded-t-2xl p-4 pb-6">
          <div className="max-w-lg mx-auto space-y-3">
            <div className="grid grid-cols-2 gap-1 bg-gray-900 rounded-xl p-1">
              <button
                className={`py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-all ${
                  mode === "manual" ? "bg-gray-800 text-blue-400 shadow-lg" : "bg-transparent text-gray-500"
                }`}
                onClick={() => switchMode("manual")}
              >
                🖐 Manual
              </button>
              <button
                className={`py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-all ${
                  mode === "automated" ? "bg-gray-800 text-blue-400 shadow-lg" : "bg-transparent text-gray-500"
                }`}
                onClick={() => switchMode("automated")}
              >
                👁 Auto Eye-Track
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-1.5">
                <button
                  className="bg-gray-800 border border-gray-700 text-gray-300 rounded-lg px-2.5 py-2 text-[.65rem] font-bold uppercase hover:bg-gray-700"
                  onClick={() => {
                    if (document.fullscreenElement) document.exitFullscreen();
                    else document.documentElement.requestFullscreen().catch(() => {});
                  }}
                >
                  ⛶ Fullscreen
                </button>
                <button
                  className="bg-gray-800 border border-gray-700 text-gray-300 rounded-lg px-2.5 py-2 text-[.65rem] font-bold uppercase hover:bg-gray-700"
                  onClick={onBack}
                >
                  ← Exit
                </button>
              </div>

              <div className="text-center bg-gray-800 border border-gray-700 rounded-xl px-5 py-2 min-w-[120px]">
                <div className="text-2xl font-black text-white leading-none">20/{snellenDen}</div>
                <div className="text-[.6rem] font-bold uppercase tracking-widest text-blue-400 mt-0.5">
                  {cpd.toFixed(1)} CPD
                </div>
              </div>

              <button
                className="bg-blue-500 text-gray-950 rounded-lg px-3.5 py-2 text-[.65rem] font-extrabold uppercase hover:opacity-85"
                onClick={() => setShowPanel(false)}
              >
                ▼ Hide
              </button>
            </div>

            <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-400 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {mode === "manual" && (
              <div className="flex items-center justify-between gap-2 bg-gray-800 border border-gray-700 rounded-xl p-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-[.65rem] font-bold uppercase tracking-wider text-gray-400">Freq:</span>
                  <button
                    className="w-8 h-8 bg-gray-900 border border-gray-700 rounded-lg text-white font-bold text-sm hover:bg-gray-700"
                    onClick={() => setLevelIdx((l) => Math.max(0, l - 1))}
                  >
                    −
                  </button>
                  <button
                    className="w-8 h-8 bg-gray-900 border border-gray-700 rounded-lg text-white font-bold text-sm hover:bg-gray-700"
                    onClick={() => setLevelIdx((l) => Math.min(CPD_LEVELS.length - 1, l + 1))}
                  >
                    +
                  </button>
                </div>

                <select
                  value={pos}
                  onChange={(e) => setPos(e.target.value as Quadrant)}
                  className="bg-gray-900 border border-gray-700 text-white rounded-lg px-2 py-1.5 text-xs"
                >
                  {quadrants.map((q) => (
                    <option key={q.key} value={q.key}>{q.label} {q.label === "tl" ? "Top Left" : q.label === "tr" ? "Top Right" : q.label === "bl" ? "Bottom Left" : "Bottom Right"}</option>
                  ))}
                </select>

                <div className="flex gap-1.5">
                  <button
                    className="bg-blue-500 text-gray-950 rounded-lg px-3 py-1.5 text-[.65rem] font-extrabold uppercase hover:opacity-85"
                    onClick={() => { setVisible(true); stopCountdown(); }}
                    disabled={locked}
                  >
                    Show
                  </button>
                  <button
                    className="bg-gray-700 text-gray-400 rounded-lg px-3 py-1.5 text-[.65rem] font-bold uppercase hover:bg-gray-600"
                    onClick={() => { setVisible(false); stopCountdown(); }}
                    disabled={locked}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <WebcamPreview
        onGazeUpdate={handleGazeUpdate}
        mode={mode}
        phase={phase}
      />

      <style jsx global>{`
        @keyframes pulse-bounce {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 6px 16px rgba(0,0,0,.3)); }
          50% { transform: scale(1.22); filter: drop-shadow(0 14px 28px rgba(0,0,0,.4)); }
        }
      `}</style>
    </div>
  );
}
