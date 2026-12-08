import { neon } from "@neondatabase/serverless";

function getConnectionString(): string | null {
  return (
    process.env.DATABASE_URL ||
    process.env.STORAGE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.NEON_DATABASE_URL ||
    null
  );
}

export function isProfileDatabaseConfigured(): boolean {
  return Boolean(getConnectionString());
}

function getSql() {
  const connectionString = getConnectionString();
  if (!connectionString) throw new Error("Profile database is not configured.");
  return neon(connectionString);
}

let schemaPromise: Promise<void> | undefined;

async function ensureSchema(): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS portfolio_settings (
          setting_key TEXT PRIMARY KEY,
          value_json TEXT NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
    })().catch((error) => {
      schemaPromise = undefined;
      throw error;
    });
  }
  await schemaPromise;
}

export async function readSettings<T>(key: string): Promise<T | null> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`SELECT value_json FROM portfolio_settings WHERE setting_key = ${key} LIMIT 1`;
  const value = rows[0]?.value_json;
  if (typeof value !== "string") return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export async function saveSettings<T>(key: string, value: T): Promise<void> {
  await ensureSchema();
  const sql = getSql();
  await sql`
    INSERT INTO portfolio_settings (setting_key, value_json, updated_at)
    VALUES (${key}, ${JSON.stringify(value)}, NOW())
    ON CONFLICT (setting_key) DO UPDATE SET
      value_json = EXCLUDED.value_json,
      updated_at = NOW()
  `;
}

export async function readProfileSettings(): Promise<Record<string, unknown> | null> {
  const value = await readSettings<unknown>("profile");
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export async function saveProfileSettings(value: Record<string, unknown>): Promise<void> {
  await saveSettings("profile", value);
}
