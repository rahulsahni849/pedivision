import { NextResponse } from "next/server";
import { generateMRN } from "@/lib/mrn";

let patients: any[] = [
  { id: "1", mrn: "PEDI-2024-000001", name: "Emma Johnson", dob: "2021-03-15", gender: "female", guardianName: "Sarah Johnson", guardianContact: "(555) 123-4567", address: "123 Main St", notes: "", practiceId: "P001", createdAt: "2024-01-15T10:00:00Z", updatedAt: "2024-06-14T10:00:00Z" },
  { id: "2", mrn: "PEDI-2024-000002", name: "Liam Brown", dob: "2022-07-22", gender: "male", guardianName: "Mike Brown", guardianContact: "(555) 234-5678", address: "456 Oak Ave", notes: "Mild astigmatism", practiceId: "P001", createdAt: "2024-02-20T14:30:00Z", updatedAt: "2024-06-13T14:30:00Z" },
  { id: "3", mrn: "PEDI-2024-000003", name: "Sophia Davis", dob: "2020-11-08", gender: "female", guardianName: "Lisa Davis", guardianContact: "(555) 345-6789", address: "", notes: "", practiceId: "P001", createdAt: "2024-03-10T09:00:00Z", updatedAt: "2024-06-10T09:00:00Z" },
];

export async function GET() {
  return NextResponse.json(patients);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const mrn = generateMRN();
    const patient = {
      id: `pat_${Math.random().toString(36).slice(2, 10)}`,
      mrn,
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    patients.push(patient);
    return NextResponse.json(patient, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
