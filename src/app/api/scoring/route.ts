import { NextResponse } from "next/server";
import { evaluateReferralCriteria } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const flags = evaluateReferralCriteria(body);
    const needsReferral = flags.some((f) => f.met);
    return NextResponse.json({ flags, needsReferral, generatedAt: new Date().toISOString() });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
