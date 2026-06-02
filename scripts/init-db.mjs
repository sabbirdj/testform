import { initializeDatabase } from "@/lib/db";
import { mkdirSync, existsSync } from "fs";
import path from "path";

async function main() {
  const dataDir = path.join(process.cwd(), "data");
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  if (!existsSync(uploadsDir)) {
    mkdirSync(uploadsDir, { recursive: true });
  }

  console.log("Initializing database...");
  await initializeDatabase();
  console.log("Database initialized successfully.");
}

main().catch(console.error);