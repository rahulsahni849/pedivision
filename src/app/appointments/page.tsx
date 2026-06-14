"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useEMRStore } from "@/stores/emr-store";
import type { Appointment, AppointmentStatus } from "@/types";
import { Calendar, Clock, User, Plus, Filter, ChevronLeft, ChevronRight } from "lucide-react";

const statusColors: Record<AppointmentStatus, string> = {
  scheduled: "bg-blue-50 text-blue-700 border-blue-200",
  "checked-in": "bg-yellow-50 text-yellow-700 border-yellow-200",
  "in-progress": "bg-green-50 text-green-700 border-green-200",
  completed: "bg-gray-50 text-gray-500 border-gray-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
  "no-show": "bg-orange-50 text-orange-700 border-orange-200",
};

export default function AppointmentsPage() {
  const { appointments, loadAppointments, createAppointment } = useEMRStore();
  const [showForm, setShowForm] = useState(false);
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split("T")[0]);
  const [form, setForm] = useState({
    patientName: "",
    patientId: "",
    date: new Date().toISOString().split("T")[0],
    startTime: "09:00",
    endTime: "09:30",
    type: "Full Screening",
  });

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const filteredAppts = appointments.filter((a) => a.date === filterDate);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createAppointment({
      ...form,
      clinicianId: "usr_clinician",
      clinicianName: "Dr. Smith",
      status: "scheduled",
      practiceId: "prac_001",
    });
    setShowForm(false);
    setForm({ ...form, patientName: "", patientId: "" });
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Appointments</h2>
              <p className="text-sm text-gray-500 mt-1">Schedule and manage patient visits</p>
            </div>
            <Button onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4 mr-2" /> New Appointment
            </Button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-200 px-3 py-2">
              <ChevronLeft
                className="h-4 w-4 text-gray-400 cursor-pointer hover:text-gray-600"
                onClick={() => {
                  const d = new Date(filterDate);
                  d.setDate(d.getDate() - 1);
                  setFilterDate(d.toISOString().split("T")[0]);
                }}
              />
              <span className="text-sm font-medium text-gray-700 min-w-[130px] text-center">
                {new Date(filterDate).toLocaleDateString("en-US", {
                  weekday: "short", month: "short", day: "numeric",
                })}
              </span>
              <ChevronRight
                className="h-4 w-4 text-gray-400 cursor-pointer hover:text-gray-600"
                onClick={() => {
                  const d = new Date(filterDate);
                  d.setDate(d.getDate() + 1);
                  setFilterDate(d.toISOString().split("T")[0]);
                }}
              />
            </div>
            <span className="text-sm text-gray-500">
              {filteredAppts.length} appointment{filteredAppts.length !== 1 ? "s" : ""}
            </span>
          </div>

          {showForm && (
            <Card className="border-clinical-200">
              <CardHeader>
                <h3 className="text-sm font-semibold text-gray-900">Schedule New Appointment</h3>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Input label="Patient Name" value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} required />
                  <Input label="Patient ID / MRN" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} />
                  <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
                  <Input label="Start Time" type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required />
                  <Input label="End Time" type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required />
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-gray-700">Type</label>
                    <select className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                      <option>Full Screening</option>
                      <option>PLT Only</option>
                      <option>Tumbling E</option>
                      <option>Follow-up</option>
                      <option>Color Vision</option>
                      <option>Cover Test</option>
                    </select>
                  </div>
                  <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-3">
                    <Button type="submit">Schedule</Button>
                    <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {filteredAppts.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-gray-400">
                <Calendar className="h-12 w-12 mb-3" />
                <p className="text-sm font-medium">No appointments for this date</p>
                <p className="text-xs mt-1">Schedule a new appointment to get started</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredAppts
                .sort((a, b) => a.startTime.localeCompare(b.startTime))
                .map((apt) => (
                  <Card key={apt.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="flex items-center justify-between py-4">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-clinical-50 flex items-center justify-center">
                          <User className="h-5 w-5 text-clinical-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{apt.patientName}</p>
                          <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {apt.startTime} - {apt.endTime}
                            </span>
                            <span>{apt.type}</span>
                          </div>
                        </div>
                      </div>
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${statusColors[apt.status]}`}>
                        {apt.status.replace("-", " ")}
                      </span>
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
