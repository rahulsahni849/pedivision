import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "pedivision-dev-secret-change-in-production"
);

export interface AuthPayload {
  userId: string;
  role: string;
  practiceId: string;
  email: string;
  name: string;
  packageTier: string;
}

export async function createToken(payload: AuthPayload): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("24h")
    .setIssuedAt()
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<AuthPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as AuthPayload;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<AuthPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get("session")?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function requireAuth(
  req: NextRequest
): Promise<AuthPayload | null> {
  const token = req.cookies.get("session")?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function requireRole(
  req: NextRequest,
  allowedRoles: string[]
): Promise<AuthPayload | null> {
  const user = await requireAuth(req);
  if (!user || !allowedRoles.includes(user.role)) return null;
  return user;
}

export function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set("session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function hashPassword(password: string): string {
  const { createHash } = require("crypto");
  return createHash("sha256").update(password + "pedivision-salt").digest("hex");
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

export function generateResetToken(): string {
  const { randomBytes } = require("crypto");
  return randomBytes(32).toString("hex");
}
