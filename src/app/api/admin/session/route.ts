import { validateSession } from "@/lib/auth";
import { initializeDatabase } from "@/lib/db";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await initializeDatabase();
  } catch {
    return NextResponse.json({ valid: false }, { status: 401 });
  }

  const cookieStore = await cookies();
  const sessionId = cookieStore.get("admin_session")?.value;

  if (!sessionId) {
    return NextResponse.json({ valid: false }, { status: 401 });
  }

  const valid = await validateSession(sessionId);

  if (!valid) {
    return NextResponse.json({ valid: false }, { status: 401 });
  }

  return NextResponse.json({ valid: true });
}