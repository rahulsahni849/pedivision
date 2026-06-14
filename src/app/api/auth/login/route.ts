import { NextResponse } from "next/server";
import { createToken, verifyPassword } from "@/lib/auth";

const MOCK_USERS: Record<string, any> = {
  "admin@pedivision.com": {
    id: "usr_admin",
    role: "admin",
    name: "Dr. Admin",
    email: "admin@pedivision.com",
    password: "de488d05ec8296799322f4b8fa9502001d445d7d2c61996f24c4a9bb576a6ec2",
    practiceId: "prac_001",
    mfaEnabled: false,
    packageTier: "enterprise",
  },
  "clinician@pedivision.com": {
    id: "usr_clinician",
    role: "clinician",
    name: "Dr. Smith",
    email: "clinician@pedivision.com",
    password: "de488d05ec8296799322f4b8fa9502001d445d7d2c61996f24c4a9bb576a6ec2",
    practiceId: "prac_001",
    mfaEnabled: false,
    packageTier: "pro",
  },
};

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }

    const user = MOCK_USERS[email];
    if (!user || !verifyPassword(password, user.password)) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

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
