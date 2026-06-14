import { create } from "zustand";
import type { SessionState, TestType, Eye, Patient, Calibration } from "@/types";

interface TrialRecord {
  stimulusParams: Record<string, unknown>;
  response: string;
  correct: boolean;
  reactionTimeMs: number;
  gazeConfidence: number;
}

interface TestSessionData {
  testType: TestType;
  eye: Eye;
  startTime: string;
  trials: TrialRecord[];
  currentTrial: number;
}

interface SessionStore {
  state: SessionState;
  currentPatient: Patient | null;
  calibration: Calibration | null;
  testSessions: TestSessionData[];
  activeTest: TestSessionData | null;
  attentionLost: boolean;
  gazeValid: boolean;

  setState: (state: SessionState) => void;
  setPatient: (patient: Patient | null) => void;
  setCalibration: (calibration: Calibration | null) => void;
  startTest: (testType: TestType, eye: Eye) => void;
  addTrial: (trial: TrialRecord) => void;
  endTest: () => void;
  setAttentionLost: (lost: boolean) => void;
  setGazeValid: (valid: boolean) => void;
  reset: () => void;
}

const initialState = {
  state: "IDLE" as SessionState,
  currentPatient: null,
  calibration: null,
  testSessions: [],
  activeTest: null,
  attentionLost: false,
  gazeValid: false,
};

export const useSessionStore = create<SessionStore>((set, get) => ({
  ...initialState,

  setState: (state) => set({ state }),

  setPatient: (patient) => set({ currentPatient: patient }),

  setCalibration: (calibration) => set({ calibration }),

  startTest: (testType, eye) => {
    const test: TestSessionData = {
      testType,
      eye,
      startTime: new Date().toISOString(),
      trials: [],
      currentTrial: 0,
    };
    set({ activeTest: test, state: "TEST_RUNNING", attentionLost: false, gazeValid: false });
  },

  addTrial: (trial) => {
    const { activeTest } = get();
    if (!activeTest) return;
    const updated = {
      ...activeTest,
      trials: [...activeTest.trials, trial],
      currentTrial: activeTest.currentTrial + 1,
    };
    set({ activeTest: updated });
  },

  endTest: () => {
    const { activeTest, testSessions } = get();
    if (!activeTest) return;
    set({
      testSessions: [...testSessions, { ...activeTest }],
      activeTest: null,
      state: "SCORING",
    });
  },

  setAttentionLost: (lost) => set({ attentionLost: lost }),
  setGazeValid: (valid) => set({ gazeValid: valid }),

  reset: () => set(initialState),
}));
