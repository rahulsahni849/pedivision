import { NextResponse } from "next/server";

const appointments: any[] = [
  {
    id: "apt_001",
    patientId: "1",
    patientName: "Emma Johnson",
    clinicianId: "usr_clinician",
    clinicianName: "Dr. Smith",
    date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    startTime: "09:00",
    endTime: "09:30",
    status: "scheduled",
    type: "Full Screening",
    practiceId: "prac_001",
  },
  {
    id: "apt_002",
    patientId: "2",
    patientName: "Liam Brown",
    clinicianId: "usr_clinician",
    clinicianName: "Dr. Smith",
    date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    startTime: "10:00",
    endTime: "10:30",
    status: "scheduled",
    type: "PLT Only",
    practiceId: "prac_001",
  },
  {
    id: "apt_003",
    patientId: "3",
    patientName: "Sophia Davis",
    clinicianId: "usr_clinician",
    clinicianName: "Dr. Smith",
    date: new Date().toISOString().split("T")[0],
    startTime: "14:00",
    endTime: "14:45",
    status: "in-progress",
    type: "Follow-up",
    practiceId: "prac_001",
  },
];

export async function GET() {
  return NextResponse.json(appointments);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const appointment = {
      id: `apt_${Math.random().toString(36).slice(2, 10)}`,
      ...body,
      practiceId: body.practiceId || "prac_001",
      createdAt: new Date().toISOString(),
    };
    appointments.push(appointment);
    return NextResponse.json(appointment, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
