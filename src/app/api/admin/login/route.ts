import { initializeDatabase, db } from "@/lib/db";
import { verifyPassword, createSession } from "@/lib/auth";
import { NextResponse } from "next/server";

let initialized = false;

async function ensureDb() {
  if (!initialized) {
    await initializeDatabase();
    initialized = true;
  }
}

export async function POST(request: Request) {
  await ensureDb();
  const body = await request.json();
  const { username, password } = body;

  const expectedUser = process.env.ADMIN_USERNAME || "admin";

  if (username !== expectedUser) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const valid = await verifyPassword(password);
  if (!valid) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const sessionId = await createSession(username);

  const response = NextResponse.json({ success: true });
  response.cookies.set("admin_session", sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 8,
    path: "/",
  });

  return response;
}