import { NextResponse } from "next/server";
import { createToken, hashPassword } from "@/lib/auth";
import { generateMRN } from "@/lib/mrn";

const MOCK_USERS: Record<string, any> = {};

export async function POST(request: Request) {
  try {
    const { name, email, password, practiceName } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password required" }, { status: 400 });
    }

    if (MOCK_USERS[email]) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const user = {
      id: `usr_${Math.random().toString(36).slice(2, 10)}`,
      role: "clinician",
      name,
      email,
      password: hashPassword(password),
      practiceId: `prac_${Math.random().toString(36).slice(2, 10)}`,
      practiceName: practiceName || "My Practice",
      mfaEnabled: false,
      packageTier: "free",
      createdAt: new Date().toISOString(),
    };

    MOCK_USERS[email] = user;
    const practiceMrn = generateMRN();

    const token = await createToken({
      userId: user.id,
      role: user.role,
      practiceId: user.practiceId,
      email: user.email,
      name: user.name,
      packageTier: user.packageTier,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        role: user.role,
        name: user.name,
        email: user.email,
        practiceId: user.practiceId,
        mfaEnabled: user.mfaEnabled,
        packageTier: user.packageTier,
      },
      practiceMrn,
      token,
    });

    response.cookies.set("session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
