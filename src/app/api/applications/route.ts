import { getDb, initializeDatabase } from "@/lib/db";
import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";

export const dynamic = "force-dynamic";

async function ensureDb() {
  await initializeDatabase();
}

export async function GET() {
  await ensureDb();
  const db = getDb();

  const result = await db.execute(
    "SELECT * FROM applications ORDER BY created_at DESC"
  );

  return NextResponse.json({ applications: result.rows });
}

export async function POST(request: Request) {
  await ensureDb();
  const db = getDb();

  const body = await request.json();
  const id = uuidv4();

  const fields = [
    "first_name", "last_name", "email", "phone", "date_of_birth", "ssn", "photo_url",
    "current_address", "current_city", "current_state", "current_zip", "current_duration",
    "current_landlord", "current_landlord_phone", "current_rent",
    "previous_address", "previous_city", "previous_state", "previous_zip",
    "previous_duration", "previous_landlord", "previous_landlord_phone",
    "employer", "employer_address", "employer_phone", "position", "start_date",
    "supervisor", "monthly_income",
    "bank_name", "account_type",
    "has_felony", "felony_explanation",
    "deposit_paid", "deposit_amount",
    "payment_method", "payment_screenshot_url",
  ];

  const values = fields.map((f) => body[f] || "");

  await db.execute({
    sql: `INSERT INTO applications (id, ${fields.join(", ")}, status) VALUES (?, ${fields.map(() => "?").join(", ")}, 'pending')`,
    args: [id, ...values],
  });

  return NextResponse.json({ success: true, id });
}