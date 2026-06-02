import { createClient, type Client } from "@libsql/client";

let _db: Client | null = null;

export function getDb(): Client {
  if (_db) return _db;

  const url =
    process.env.DATABASE_URL ||
    process.env.TURSO_DATABASE_URL ||
    "file:./data/rental.db";

  _db = createClient({
    url,
    authToken:
      process.env.DATABASE_AUTH_TOKEN ||
      process.env.TURSO_AUTH_TOKEN ||
      undefined,
  });

  return _db;
}

let initialized = false;
let initPromise: Promise<void> | null = null;

export async function initializeDatabase(): Promise<void> {
  if (initialized) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const db = getDb();

    try {
      await db.execute(`
        CREATE TABLE IF NOT EXISTS applications (
          id TEXT PRIMARY KEY,
          first_name TEXT NOT NULL DEFAULT '',
          last_name TEXT NOT NULL DEFAULT '',
          email TEXT NOT NULL DEFAULT '',
          phone TEXT NOT NULL DEFAULT '',
          date_of_birth TEXT NOT NULL DEFAULT '',
          ssn TEXT NOT NULL DEFAULT '',
          photo_url TEXT NOT NULL DEFAULT '',

          current_address TEXT NOT NULL DEFAULT '',
          current_city TEXT NOT NULL DEFAULT '',
          current_state TEXT NOT NULL DEFAULT '',
          current_zip TEXT NOT NULL DEFAULT '',
          current_duration TEXT NOT NULL DEFAULT '',
          current_landlord TEXT NOT NULL DEFAULT '',
          current_landlord_phone TEXT NOT NULL DEFAULT '',
          current_rent TEXT NOT NULL DEFAULT '',

          previous_address TEXT NOT NULL DEFAULT '',
          previous_city TEXT NOT NULL DEFAULT '',
          previous_state TEXT NOT NULL DEFAULT '',
          previous_zip TEXT NOT NULL DEFAULT '',
          previous_duration TEXT NOT NULL DEFAULT '',
          previous_landlord TEXT NOT NULL DEFAULT '',
          previous_landlord_phone TEXT NOT NULL DEFAULT '',

          employer TEXT NOT NULL DEFAULT '',
          employer_address TEXT NOT NULL DEFAULT '',
          employer_phone TEXT NOT NULL DEFAULT '',
          position TEXT NOT NULL DEFAULT '',
          start_date TEXT NOT NULL DEFAULT '',
          supervisor TEXT NOT NULL DEFAULT '',
          monthly_income TEXT NOT NULL DEFAULT '',

          bank_name TEXT NOT NULL DEFAULT '',
          account_type TEXT NOT NULL DEFAULT '',

          has_felony TEXT NOT NULL DEFAULT 'no',
          felony_explanation TEXT NOT NULL DEFAULT '',

          deposit_paid TEXT NOT NULL DEFAULT 'no',
          deposit_amount TEXT NOT NULL DEFAULT '',

          payment_method TEXT NOT NULL DEFAULT '',
          payment_screenshot_url TEXT NOT NULL DEFAULT '',

          status TEXT NOT NULL DEFAULT 'pending',
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        )
      `);

      await db.execute(`
        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        )
      `);

      await db.execute(`
        CREATE TABLE IF NOT EXISTS sessions (
          id TEXT PRIMARY KEY,
          username TEXT NOT NULL,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          expires_at TEXT NOT NULL
        )
      `);

      // Migrate: add any missing columns to applications table
      const appColumns: { name: string; def: string }[] = [
        { name: "first_name", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "last_name", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "email", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "phone", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "date_of_birth", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "ssn", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "photo_url", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "current_address", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "current_city", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "current_state", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "current_zip", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "current_duration", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "current_landlord", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "current_landlord_phone", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "current_rent", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "previous_address", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "previous_city", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "previous_state", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "previous_zip", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "previous_duration", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "previous_landlord", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "previous_landlord_phone", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "employer", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "employer_address", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "employer_phone", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "position", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "start_date", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "supervisor", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "monthly_income", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "bank_name", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "account_type", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "has_felony", def: "TEXT NOT NULL DEFAULT 'no'" },
        { name: "felony_explanation", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "deposit_paid", def: "TEXT NOT NULL DEFAULT 'no'" },
        { name: "deposit_amount", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "payment_method", def: "TEXT NOT NULL DEFAULT ''" },
        { name: "payment_screenshot_url", def: "TEXT NOT NULL DEFAULT ''" },
      ];
      const existingCols = await db.execute("PRAGMA table_info(applications)");
      const existingNames = new Set(existingCols.rows.map((r: any) => r.name));
      for (const { name, def } of appColumns) {
        if (!existingNames.has(name)) {
          try {
            await db.execute(`ALTER TABLE applications ADD COLUMN ${name} ${def}`);
          } catch {
            // column may have been added concurrently or already exists
          }
        }
      }
      if (!existingNames.has("updated_at")) {
        try {
          await db.execute(`ALTER TABLE applications ADD COLUMN updated_at TEXT NOT NULL DEFAULT (datetime('now'))`);
        } catch {}
      }
      if (!existingNames.has("status")) {
        try {
          await db.execute(`ALTER TABLE applications ADD COLUMN status TEXT NOT NULL DEFAULT 'pending'`);
        } catch {}
      }
      if (!existingNames.has("created_at")) {
        try {
          await db.execute(`ALTER TABLE applications ADD COLUMN created_at TEXT NOT NULL DEFAULT (datetime('now'))`);
        } catch {}
      }

      const defaultSettings: Record<string, string> = {
        site_title: "Rental Application",
        site_subtitle: "Please complete all sections of the application form",
        success_message:
          "Your application has been submitted successfully! We will review it and get back to you soon.",
        show_deposit: "true",
        show_felony: "true",
        show_previous_address: "true",
        require_payment_proof: "true",
        payment_methods: JSON.stringify([
          {
            id: "zelle",
            name: "Zelle",
            label: "Pay via Zelle",
            qr_url: "",
            instructions: "Send payment to example@zelle.com",
            enabled: true,
          },
          {
            id: "cashapp",
            name: "Cash App",
            label: "Pay via Cash App",
            qr_url: "",
            instructions: "Send payment to $example",
            enabled: true,
          },
          {
            id: "chime",
            name: "Chime",
            label: "Pay via Chime",
            qr_url: "",
            instructions: "Send payment to @example",
            enabled: true,
          },
        ]),
      };

      for (const [key, value] of Object.entries(defaultSettings)) {
        await db.execute({
          sql: "INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)",
          args: [key, value],
        });
      }

      initialized = true;
    } catch (err) {
      initPromise = null;
      throw err;
    }
  })();

  return initPromise;
}