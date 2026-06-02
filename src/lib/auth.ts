import { getDb } from "./db";

const SESSION_EXPIRY_HOURS = 8;

async function sha256(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function verifyPassword(password: string): Promise<boolean> {
  const hashedInput = await sha256(password);
  const storedHash = await sha256(
    process.env.ADMIN_PASSWORD || "admin123"
  );
  return hashedInput === storedHash;
}

export async function createSession(username: string): Promise<string> {
  const db = getDb();
  const id = crypto.randomUUID();
  const expiresAt = new Date(
    Date.now() + SESSION_EXPIRY_HOURS * 60 * 60 * 1000
  ).toISOString();

  await db.execute({
    sql: "DELETE FROM sessions WHERE username = ?",
    args: [username],
  });

  await db.execute({
    sql: "INSERT INTO sessions (id, username, expires_at) VALUES (?, ?, ?)",
    args: [id, username, expiresAt],
  });

  return id;
}

export async function validateSession(sessionId: string): Promise<boolean> {
  const db = getDb();
  const result = await db.execute({
    sql: "SELECT * FROM sessions WHERE id = ? AND expires_at > datetime('now')",
    args: [sessionId],
  });

  return result.rows.length > 0;
}

export async function destroySession(sessionId: string): Promise<void> {
  const db = getDb();
  await db.execute({
    sql: "DELETE FROM sessions WHERE id = ?",
    args: [sessionId],
  });
}