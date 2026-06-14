"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useEMRStore } from "@/stores/emr-store";
import { generateMRN } from "@/lib/mrn";
import { Search, Plus, Eye, User, Fingerprint } from "lucide-react";

export default function PatientsPage() {
  const { patients, loadPatients, createPatient } = useEMRStore();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [newPatient, setNewPatient] = useState({
    name: "",
    dob: "",
    gender: "female",
    guardianName: "",
    guardianContact: "",
  });
  const [generatedMrn, setGeneratedMrn] = useState("");

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  const filtered = patients.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) ||
           (p.mrn && p.mrn.toLowerCase().includes(search.toLowerCase()))
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const mrn = generateMRN();
    setGeneratedMrn(mrn);
    await createPatient({
      ...newPatient,
      practiceId: "prac_001",
    });
    setShowForm(false);
    setNewPatient({ name: "", dob: "", gender: "female", guardianName: "", guardianContact: "" });
    await loadPatients();
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Patients</h2>
            <Button onClick={() => { setShowForm(true); setGeneratedMrn(generateMRN()); }}>
              <Plus className="h-4 w-4 mr-2" /> Register Patient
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

          {showForm && (
            <Card className="border-clinical-200">
              <CardContent className="py-4">
                <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2 text-xs text-gray-500 mb-2">
                    <Fingerprint className="h-3.5 w-3.5" />
                    MRN will be auto-generated: <span className="font-mono font-bold text-clinical-600">{generatedMrn}</span>
                  </div>
                  <Input label="Full Name *" value={newPatient.name} onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })} required />
                  <Input label="Date of Birth *" type="date" value={newPatient.dob} onChange={(e) => setNewPatient({ ...newPatient, dob: e.target.value })} required />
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
                  <div className="flex items-end gap-2">
                    <Button type="submit" size="sm">Register</Button>
                    <Button type="button" variant="secondary" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-3">
            {filtered.map((patient) => (
              <Card key={patient.id} className="hover:shadow-md transition-shadow">
                <CardContent className="flex items-center justify-between py-4">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-clinical-50 flex items-center justify-center">
                      <User className="h-5 w-5 text-clinical-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{patient.name}</p>
                      <div className="flex items-center gap-3 text-xs mt-0.5">
                        <span className="font-mono text-clinical-600 font-semibold">{patient.mrn}</span>
                        <span className="text-gray-400">DOB: {patient.dob}</span>
                        <span className="text-gray-400">{patient.guardianName}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 capitalize">{patient.gender}</span>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
