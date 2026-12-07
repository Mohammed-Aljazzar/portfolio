import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { checkRateLimit } from "@/lib/ai/securityShield";
import { clearAdminSession, isAdminAuthorized, withAdminSession } from "@/lib/adminSession";

const safeEqual = (left: string, right: string) => {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

export async function GET(request: NextRequest) {
  return NextResponse.json({ authenticated: isAdminAuthorized(request) });
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  if (!checkRateLimit(`admin-login:${ip}`, 5, 60_000).allowed) {
    return NextResponse.json({ success: false, error: "Too many attempts" }, { status: 429 });
  }
  const body = await request.json();
  const email = String(body?.email || "").trim();
  const password = String(body?.password || "");
  const expectedEmail = process.env.ADMIN_EMAIL || "admin@aljazzar.dev";
  const expectedPassword = process.env.ADMIN_PASSWORD || "admin123";
  if (!safeEqual(email, expectedEmail) || !safeEqual(password, expectedPassword)) {
    return NextResponse.json({ success: false, error: "Invalid credentials" }, { status: 401 });
  }
  return withAdminSession(NextResponse.json({ success: true }));
}

export async function DELETE() {
  return clearAdminSession(NextResponse.json({ success: true }));
}
