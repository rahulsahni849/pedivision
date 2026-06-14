"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEMRStore } from "@/stores/emr-store";
import { generateMRN } from "@/lib/mrn";
import { Search, Plus, FileText, User, Activity, Calendar } from "lucide-react";

export default function EMRPage() {
  const { patients, visits, loadPatients, createPatient, setCurrentPatient, currentPatient } = useEMRStore();
  const [search, setSearch] = useState("");
  const [showNewPatient, setShowNewPatient] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [newPatient, setNewPatient] = useState({
    name: "",
    dob: "",
    gender: "female",
    guardianName: "",
    guardianContact: "",
    address: "",
    notes: "",
  });
  const [generatedMrn, setGeneratedMrn] = useState("");

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  const filteredPatients = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.mrn?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    const patient = await createPatient({
      ...newPatient,
      practiceId: "prac_001",
    });
    setGeneratedMrn(patient.mrn);
    setSelectedPatientId(patient.id);
    setCurrentPatient(patient);
    setShowNewPatient(false);
    setNewPatient({ name: "", dob: "", gender: "female", guardianName: "", guardianContact: "", address: "", notes: "" });
    await loadPatients();
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">EMR Records</h2>
              <p className="text-sm text-gray-500 mt-1">Electronic Medical Records management</p>
            </div>
            <Button onClick={() => { setShowNewPatient(true); setGeneratedMrn(generateMRN()); }}>
              <Plus className="h-4 w-4 mr-2" /> Register New Patient
            </Button>
          </div>

          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              className="pl-10"
              placeholder="Search by name or MRN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {showNewPatient && (
            <Card className="border-clinical-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">New Patient Registration</h3>
                  <span className="text-xs font-mono bg-clinical-50 text-clinical-700 px-2 py-1 rounded font-bold">
                    MRN: {generatedMrn}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreatePatient} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Input label="Full Name" value={newPatient.name} onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })} required />
                  <Input label="Date of Birth" type="date" value={newPatient.dob} onChange={(e) => setNewPatient({ ...newPatient, dob: e.target.value })} required />
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-gray-700">Gender</label>
                    <select className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" value={newPatient.gender} onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}>
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <Input label="Guardian Name" value={newPatient.guardianName} onChange={(e) => setNewPatient({ ...newPatient, guardianName: e.target.value })} />
                  <Input label="Guardian Contact" value={newPatient.guardianContact} onChange={(e) => setNewPatient({ ...newPatient, guardianContact: e.target.value })} />
                  <Input label="Address" value={newPatient.address} onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })} />
                  <div className="sm:col-span-2 lg:col-span-3">
                    <Input label="Notes / Allergies" value={newPatient.notes} onChange={(e) => setNewPatient({ ...newPatient, notes: e.target.value })} />
                  </div>
                  <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
                    <Button type="submit">Register & Create MRN</Button>
                    <Button type="button" variant="secondary" onClick={() => setShowNewPatient(false)}>Cancel</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-3">
              <h3 className="text-sm font-semibold text-gray-900">Patient Records</h3>
              {filteredPatients.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-gray-400 text-sm">
                    No patients found. Register a new patient to get started.
                  </CardContent>
                </Card>
              ) : (
                filteredPatients.map((patient) => (
                  <Card
                    key={patient.id}
                    className={`cursor-pointer transition-shadow hover:shadow-md ${
                      selectedPatientId === patient.id ? "ring-2 ring-clinical-500" : ""
                    }`}
                    onClick={() => { setSelectedPatientId(patient.id); setCurrentPatient(patient); }}
                  >
                    <CardContent className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-clinical-50 flex items-center justify-center flex-shrink-0">
                          <User className="h-4 w-4 text-clinical-600" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{patient.name}</p>
                          <p className="text-xs text-gray-500 font-mono">{patient.mrn || "No MRN"}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            <div className="lg:col-span-2">
              {currentPatient && selectedPatientId ? (
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <h3 className="text-sm font-semibold text-gray-900">Patient Details</h3>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4 text-sm">
                      <div><span className="text-gray-500">Name:</span> <span className="font-medium">{currentPatient.name}</span></div>
                      <div><span className="text-gray-500">MRN:</span> <span className="font-mono font-medium">{currentPatient.mrn}</span></div>
                      <div><span className="text-gray-500">DOB:</span> <span className="font-medium">{currentPatient.dob}</span></div>
                      <div><span className="text-gray-500">Gender:</span> <span className="font-medium capitalize">{currentPatient.gender}</span></div>
                      <div><span className="text-gray-500">Guardian:</span> <span className="font-medium">{currentPatient.guardianName || "—"}</span></div>
                      <div><span className="text-gray-500">Contact:</span> <span className="font-medium">{currentPatient.guardianContact || "—"}</span></div>
                      <div className="col-span-2"><span className="text-gray-500">Address:</span> <span className="font-medium">{currentPatient.address || "—"}</span></div>
                      {currentPatient.notes && (
                        <div className="col-span-2"><span className="text-gray-500">Notes:</span> <span className="font-medium">{currentPatient.notes}</span></div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-gray-900">Visit History</h3>
                        <Button size="sm" variant="outline">
                          <Plus className="h-3.5 w-3.5 mr-1" /> New Visit
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {visits.length === 0 ? (
                        <div className="flex flex-col items-center py-8 text-gray-400">
                          <Activity className="h-8 w-8 mb-2" />
                          <p className="text-sm">No visits recorded</p>
                          <p className="text-xs mt-1">Start a vision test to create the first visit record</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {visits.map((v) => (
                            <div key={v.id} className="flex items-center justify-between border-b border-gray-100 pb-2 last:border-0">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-gray-400" />
                                <span className="text-sm">{v.date}</span>
                              </div>
                              <span className="text-xs text-gray-500">{v.notes || "—"}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-16 text-gray-400">
                    <FileText className="h-16 w-16 mb-4" />
                    <p className="text-sm font-medium">Select a patient</p>
                    <p className="text-xs mt-1">Choose a patient from the list to view their EMR record</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
