import { NextResponse } from "next/server";
import { generateReferralLetter } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { patientName, flags } = body;
    const letter = generateReferralLetter(patientName, flags);
    return NextResponse.json({
      letter,
      generatedAt: new Date().toISOString(),
      pdfUrl: `/api/reports/${Math.random().toString(36).slice(2)}`,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
