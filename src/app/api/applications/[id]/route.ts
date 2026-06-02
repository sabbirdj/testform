import { db, initializeDatabase } from "@/lib/db";
import { NextResponse } from "next/server";

let initialized = false;

async function ensureDb() {
  if (!initialized) {
    await initializeDatabase();
    initialized = true;
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await ensureDb();
  const { id } = await params;

  const result = await db.execute({
    sql: "SELECT * FROM applications WHERE id = ?",
    args: [id],
  });

  if (result.rows.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ application: result.rows[0] });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await ensureDb();
  const { id } = await params;
  const body = await request.json();

  if (body.status) {
    await db.execute({
      sql: "UPDATE applications SET status = ?, updated_at = datetime('now') WHERE id = ?",
      args: [body.status, id],
    });
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await ensureDb();
  const { id } = await params;

  await db.execute({
    sql: "DELETE FROM applications WHERE id = ?",
    args: [id],
  });

  return NextResponse.json({ success: true });
}