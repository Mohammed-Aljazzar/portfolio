import { neon } from "@neondatabase/serverless";
import type { ContactMessageItem } from "@/lib/types";

type ContactRow = Record<string, unknown>;

function getConnectionString(): string | null {
  return (
    process.env.DATABASE_URL ||
    process.env.STORAGE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NEON_DATABASE_URL ||
    null
  );
}

export function isContactDatabaseConfigured(): boolean {
  return Boolean(getConnectionString());
}

function getSql() {
  const connectionString = getConnectionString();
  if (!connectionString) {
    throw new Error("Contact database is not configured.");
  }
  return neon(connectionString);
}

let schemaPromise: Promise<void> | undefined;

async function ensureSchema(): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS contact_messages (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT,
          subject TEXT,
          request_type TEXT NOT NULL,
          request_type_label TEXT,
          message TEXT NOT NULL,
          lang TEXT,
          status TEXT NOT NULL DEFAULT 'unread',
          email_status TEXT,
          email_error TEXT,
          admin_reply TEXT,
          replied_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`CREATE INDEX IF NOT EXISTS contact_messages_created_at_idx ON contact_messages (created_at DESC)`;
    })().catch((error) => {
      schemaPromise = undefined;
      throw error;
    });
  }
  await schemaPromise;
}

function toIsoDate(value: unknown): string {
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

function toContactMessage(row: ContactRow): ContactMessageItem {
  const status = row.status;
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    ...(row.phone ? { phone: String(row.phone) } : {}),
    ...(row.subject ? { subject: String(row.subject) } : {}),
    requestType: String(row.request_type),
    ...(row.request_type_label ? { requestTypeLabel: String(row.request_type_label) } : {}),
    message: String(row.message),
    ...(row.lang ? { lang: String(row.lang) } : {}),
    status: status === "read" || status === "replied" ? status : "unread",
    ...(row.email_status === "sent" || row.email_status === "failed" || row.email_status === "not_configured"
      ? { emailStatus: row.email_status }
      : {}),
    ...(row.email_error ? { emailError: String(row.email_error) } : {}),
    ...(row.admin_reply ? { adminReply: String(row.admin_reply) } : {}),
    ...(row.replied_at ? { repliedAt: toIsoDate(row.replied_at) } : {}),
    createdAt: toIsoDate(row.created_at),
  };
}

export async function listContactMessages(): Promise<ContactMessageItem[]> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`SELECT * FROM contact_messages ORDER BY created_at DESC`;
  return rows.map((row) => toContactMessage(row as ContactRow));
}

export async function saveContactMessage(message: ContactMessageItem): Promise<void> {
  await ensureSchema();
  const sql = getSql();
  await sql`
    INSERT INTO contact_messages (
      id, name, email, phone, subject, request_type, request_type_label,
      message, lang, status, email_status, email_error, admin_reply, replied_at, created_at
    ) VALUES (
      ${message.id}, ${message.name}, ${message.email}, ${message.phone ?? null}, ${message.subject ?? null},
      ${message.requestType}, ${message.requestTypeLabel ?? null}, ${message.message}, ${message.lang ?? null},
      ${message.status}, ${message.emailStatus ?? null}, ${message.emailError ?? null}, ${message.adminReply ?? null},
      ${message.repliedAt ?? null}, ${message.createdAt}
    )
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      email = EXCLUDED.email,
      phone = EXCLUDED.phone,
      subject = EXCLUDED.subject,
      request_type = EXCLUDED.request_type,
      request_type_label = EXCLUDED.request_type_label,
      message = EXCLUDED.message,
      lang = EXCLUDED.lang,
      status = EXCLUDED.status,
      email_status = EXCLUDED.email_status,
      email_error = EXCLUDED.email_error,
      admin_reply = EXCLUDED.admin_reply,
      replied_at = EXCLUDED.replied_at
  `;
}

export async function deleteContactMessage(id: string): Promise<void> {
  await ensureSchema();
  const sql = getSql();
  await sql`DELETE FROM contact_messages WHERE id = ${id}`;
}
