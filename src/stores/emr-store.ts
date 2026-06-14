import { create } from "zustand";
import type { Patient, Visit, Appointment } from "@/types";

interface EMRStore {
  patients: Patient[];
  visits: Visit[];
  appointments: Appointment[];
  currentPatient: Patient | null;
  isLoading: boolean;

  loadPatients: () => Promise<void>;
  loadVisits: (patientId: string) => Promise<void>;
  loadAppointments: () => Promise<void>;
  createPatient: (data: Omit<Patient, "id" | "mrn" | "createdAt" | "updatedAt">) => Promise<Patient>;
  createVisit: (data: Omit<Visit, "id">) => Promise<Visit>;
  createAppointment: (data: Omit<Appointment, "id">) => Promise<Appointment>;
  updateAppointment: (id: string, data: Partial<Appointment>) => Promise<void>;
  setCurrentPatient: (patient: Patient | null) => void;
}

export const useEMRStore = create<EMRStore>((set, get) => ({
  patients: [],
  visits: [],
  appointments: [],
  currentPatient: null,
  isLoading: false,

  loadPatients: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch("/api/patients");
      if (res.ok) {
        const patients = await res.json();
        set({ patients, isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  loadVisits: async (patientId) => {
    try {
      const res = await fetch(`/api/visits?patientId=${patientId}`);
      if (res.ok) {
        const visits = await res.json();
        set({ visits });
      }
    } catch {}
  },

  loadAppointments: async () => {
    try {
      const res = await fetch("/api/appointments");
      if (res.ok) {
        const appointments = await res.json();
        set({ appointments });
      }
    } catch {}
  },

  createPatient: async (data) => {
    const res = await fetch("/api/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const patient = await res.json();
    set((state) => ({ patients: [...state.patients, patient] }));
    return patient;
  },

  createVisit: async (data) => {
    const res = await fetch("/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const visit = await res.json();
    set((state) => ({ visits: [...state.visits, visit] }));
    return visit;
  },

  createAppointment: async (data) => {
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const appointment = await res.json();
    set((state) => ({ appointments: [...state.appointments, appointment] }));
    return appointment;
  },

  updateAppointment: async (id, data) => {
    await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    set((state) => ({
      appointments: state.appointments.map((a) =>
        a.id === id ? { ...a, ...data } : a
      ),
    }));
  },

  setCurrentPatient: (patient) => set({ currentPatient: patient }),
}));
