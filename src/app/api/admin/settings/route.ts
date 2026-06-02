import { db, initializeDatabase } from "@/lib/db";
import { NextResponse } from "next/server";

let initialized = false;

async function ensureDb() {
  if (!initialized) {
    await initializeDatabase();
    initialized = true;
  }
}

export async function GET() {
  await ensureDb();

  const result = await db.execute("SELECT * FROM settings");
  const settings: Record<string, string> = {};
  for (const row of result.rows) {
    settings[row.key as string] = row.value as string;
  }

  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  await ensureDb();
  const body = await request.json();

  for (const [key, value] of Object.entries(body)) {
    await db.execute({
      sql: "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?",
      args: [key, String(value), String(value)],
    });
  }

  return NextResponse.json({ success: true });
}