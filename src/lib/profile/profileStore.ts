import { neon } from "@neondatabase/serverless";

function getConnectionString(): string | null {
  return (
    process.env.DATABASE_URL ||
    process.env.STORAGE_URL ||
    process.env.POSTGRES_URL ||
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

export async function readProfileSettings(): Promise<Record<string, unknown> | null> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`SELECT value_json FROM portfolio_settings WHERE setting_key = 'profile' LIMIT 1`;
  const value = rows[0]?.value_json;
  if (typeof value !== "string") return null;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveProfileSettings(value: Record<string, unknown>): Promise<void> {
  await ensureSchema();
  const sql = getSql();
  await sql`
    INSERT INTO portfolio_settings (setting_key, value_json, updated_at)
    VALUES ('profile', ${JSON.stringify(value)}, NOW())
    ON CONFLICT (setting_key) DO UPDATE SET
      value_json = EXCLUDED.value_json,
      updated_at = NOW()
  `;
}
