import { NextResponse } from "next/server";

export async function GET() {
  const visits = [
    { id: "1", patientId: "1", clinicianId: "1", date: "2024-06-14", deviceId: "D001", calibrationId: "C001", notes: "Completed full suite" },
  ];
  return NextResponse.json(visits);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const visit = {
      id: Math.random().toString(36).slice(2),
      ...body,
      date: new Date().toISOString(),
    };
    return NextResponse.json(visit, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
