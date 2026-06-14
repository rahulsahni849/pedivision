import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const calibration = {
      id: Math.random().toString(36).slice(2),
      deviceId: body.deviceId || "unknown",
      ppi: body.ppi || 0,
      mmPerPx: body.mmPerPx || 0,
      date: new Date().toISOString(),
      method: body.method || "auto",
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    };
    return NextResponse.json(calibration, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function GET() {
  return NextResponse.json({ message: "Calibration endpoint ready" });
}
