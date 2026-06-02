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

  const result = await db.execute(
    "SELECT * FROM applications ORDER BY created_at DESC"
  );

  const headers = [
    "id", "first_name", "last_name", "email", "phone", "date_of_birth",
    "current_address", "current_city", "current_state", "current_zip",
    "current_duration", "current_landlord", "current_landlord_phone", "current_rent",
    "employer", "employer_address", "employer_phone", "position", "start_date",
    "supervisor", "monthly_income", "bank_name", "account_type",
    "has_felony", "felony_explanation", "deposit_paid", "deposit_amount",
    "payment_method", "status", "created_at",
  ];

  const csvRows = [headers.join(",")];

  for (const row of result.rows) {
    const values = headers.map((h) => {
      const val = String(row[h] || "");
      return `"${val.replace(/"/g, '""')}"`;
    });
    csvRows.push(values.join(","));
  }

  const csv = csvRows.join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": "attachment; filename=applications.csv",
    },
  });
}