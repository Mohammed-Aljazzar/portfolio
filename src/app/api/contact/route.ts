import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import type { ContactMessageItem } from "@/lib/types";
import { getSavedProfile } from "@/app/api/profile/route";
import {
  getServerEmailSettings,
  isEmailConfigured,
  sendEmailMessage,
  buildContactNotificationEmail,
} from "@/lib/email/emailConfig";
import { checkRateLimit } from "@/lib/ai/securityShield";
import { isAdminAuthorized, unauthorizedAdminResponse } from "@/lib/adminSession";
import {
  deleteContactMessage,
  isContactDatabaseConfigured,
  listContactMessages,
  saveContactMessage,
} from "@/lib/contact/contactStore";

const DATA_FILE_PATH = path.join(process.cwd(), "src/data/contactData.json");

const REQUEST_TYPE_LABELS: Record<string, { ar: string; en: string }> = {
  erp: { ar: "تطوير أنظمة ERP (Odoo / Frappe / ERPNext)", en: "ERP Systems (Odoo / Frappe / ERPNext)" },
  backend: { ar: "منصة ويب متكاملة (Full-Stack & APIs)", en: "Full-Stack Web Platform & APIs" },
  uiux: { ar: "تصميم واجهات وتجربة المستخدم (UI/UX & Figma)", en: "UI/UX Design & Figma" },
  training: { ar: "برنامج تدريبي أو ورشة عمل تقنية", en: "Technical Training & Workshops" },
  consulting: { ar: "استشارة تقنية أو تعاقد عن بُعد", en: "Technical Consulting & Remote Contract" },
  other: { ar: "موضوع عام / استفسار آخر", en: "General Inquiry" },
};

const MAX_LENGTHS = {
  name: 100,
  email: 254,
  phone: 32,
  subject: 160,
  message: 4000,
} as const;

function readLocalMessages(): ContactMessageItem[] {
  try {
    if (!fs.existsSync(DATA_FILE_PATH)) {
      return [];
    }
    const raw = fs.readFileSync(DATA_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Failed reading contactData.json:", err);
    return [];
  }
}

function writeLocalMessages(messages: ContactMessageItem[]): void {
  const dir = path.dirname(DATA_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(messages, null, 2), "utf-8");
}

/**
 * Vercel functions have no durable writable project filesystem. A contact
 * request must still reach the owner inbox when the optional local inbox
 * mirror cannot be updated.
 */
async function readMessages(): Promise<ContactMessageItem[]> {
  if (isContactDatabaseConfigured()) {
    return listContactMessages();
  }
  return readLocalMessages();
}

async function tryWriteMessages(messages: ContactMessageItem[]): Promise<boolean> {
  try {
    if (isContactDatabaseConfigured()) {
      await Promise.all(messages.map((message) => saveContactMessage(message)));
    } else {
      writeLocalMessages(messages);
    }
    return true;
  } catch (err) {
    console.error("Failed saving contact message locally:", err);
    return false;
  }
}

function resolveTypeLabel(typeKey: string, lang?: string): string {
  const entry = REQUEST_TYPE_LABELS[typeKey];
  if (!entry) return typeKey || REQUEST_TYPE_LABELS.other.ar;
  return lang === "en" ? entry.en : entry.ar;
}

export async function GET(request: NextRequest) {
  if (!isAdminAuthorized(request)) return unauthorizedAdminResponse();
  const messages = await readMessages();
  const profile = getSavedProfile();
  const emailSettings = getServerEmailSettings();

  return NextResponse.json(
    {
      success: true,
      data: messages,
      emailConfigured: isEmailConfigured(emailSettings),
      targetEmail: emailSettings.notifyEmail || profile?.email || "m.i.aljazzar19@gmail.com",
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      },
    }
  );
}

export async function POST(request: NextRequest) {
  try {
    const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rateCheck = checkRateLimit(`contact:${clientIp}`, 5, 60_000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, error: "تم إرسال عدد كبير من الطلبات. يرجى الانتظار قليلاً ثم المحاولة مجدداً." },
        { status: 429, headers: { "Retry-After": String(rateCheck.retryAfter || 60) } }
      );
    }

    const body = await request.json();
    // Honeypot: real visitors never fill this hidden field.
    if (String(body?.website || "").trim()) {
      return NextResponse.json({ success: false, error: "تعذر إرسال الطلب." }, { status: 400 });
    }

    const normalize = (value: unknown, max: number) => String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
    const name = normalize(body?.name, MAX_LENGTHS.name);
    const email = normalize(body?.email, MAX_LENGTHS.email).toLowerCase();
    const phone = normalize(body?.phone, MAX_LENGTHS.phone);
    const rawRequestType = normalize(body?.requestType, 30);
    const requestType = rawRequestType in REQUEST_TYPE_LABELS ? rawRequestType : "other";
    const rawSubject = normalize(body?.subject, MAX_LENGTHS.subject);
    const message = String(body?.message || "").trim().slice(0, MAX_LENGTHS.message);
    const lang = body?.lang === "en" ? "en" : "ar";

    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, error: "يرجى تعبئة الاسم والبريد الإلكتروني وتفاصيل الرسالة." },
        { status: 400 }
      );
    }

    if (name.length < 2 || message.length < 10) {
      return NextResponse.json(
        { success: false, error: "يرجى كتابة اسم صحيح ورسالة توضح طلبك (10 أحرف على الأقل)." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: "صيغة البريد الإلكتروني غير صحيحة." },
        { status: 400 }
      );
    }

    if (phone && !/^[+()\d\s.-]{7,32}$/.test(phone)) {
      return NextResponse.json(
        { success: false, error: "صيغة رقم الهاتف غير صحيحة." },
        { status: 400 }
      );
    }

    const requestTypeLabel = resolveTypeLabel(requestType, "ar");
    const newItem: ContactMessageItem = {
      id: `req-${crypto.randomUUID()}`,
      name,
      email,
      ...(phone ? { phone } : {}),
      subject: rawSubject || requestTypeLabel,
      requestType,
      requestTypeLabel,
      message,
      lang,
      status: "unread",
      createdAt: new Date().toISOString(),
    };

    // Store the request first so a temporary mail failure never loses a visitor's message.
    const existing = await readMessages();
    const updated = [newItem, ...existing];
    const savedToLocalInbox = await tryWriteMessages(updated);

    // Then send the optional notification to the owner inbox.
    const profile = getSavedProfile();
    const emailSettings = getServerEmailSettings();
    const recipient = emailSettings.notifyEmail || profile?.email || "m.i.aljazzar19@gmail.com";
    const emailPayload = buildContactNotificationEmail(newItem);

    const emailResult = await sendEmailMessage({
      to: recipient,
      replyTo: email,
      subject: emailPayload.subject,
      text: emailPayload.text,
      html: emailPayload.html,
    });

    newItem.emailStatus = emailResult.status;
    if (emailResult.error) {
      newItem.emailError = emailResult.error;
    }
    await tryWriteMessages(updated);

    // On serverless hosting a failed local write cannot be treated as durable
    // storage. If email also fails, tell the visitor clearly instead of
    // claiming that their request was received.
    if (!savedToLocalInbox && emailResult.status !== "sent") {
      return NextResponse.json(
        {
          success: false,
          error: emailResult.error || "تعذر تسليم طلبك عبر البريد حالياً. يرجى المحاولة لاحقاً.",
          emailStatus: emailResult.status,
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "تم استلام طلبك وحفظه بنجاح",
      data: newItem,
      emailStatus: emailResult.status,
      emailError: emailResult.error,
      savedToLocalInbox,
    });
  } catch (err) {
    console.error("Failed to process contact submission:", err);
    return NextResponse.json(
      { success: false, error: "حدث خطأ أثناء إرسال الطلب، يرجى المحاولة مرة أخرى." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    if (!isAdminAuthorized(request)) return unauthorizedAdminResponse();
    const body = await request.json();
    const id = String(body?.id || "").trim();
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing message id" }, { status: 400 });
    }

    const messages = await readMessages();
    const idx = messages.findIndex((m) => m.id === id);
    if (idx === -1) {
      return NextResponse.json({ success: false, error: "Message not found" }, { status: 404 });
    }

    const target = messages[idx];

    // Reply via email directly from dashboard
    if (body?.action === "reply") {
      const replyMessage = String(body?.replyMessage || "").trim();
      const replySubject =
        String(body?.replySubject || "").trim() || `رد بخصوص: ${target.subject || target.requestTypeLabel || "استفسارك"}`;

      if (!replyMessage) {
        return NextResponse.json({ success: false, error: "يرجى كتابة نص الرد أولاً." }, { status: 400 });
      }

      const emailSettings = getServerEmailSettings();
      const sendRes = await sendEmailMessage({
        to: target.email,
        replyTo: emailSettings.notifyEmail || emailSettings.smtpUser || "m.i.aljazzar19@gmail.com",
        subject: replySubject,
        text: `مرحباً ${target.name},\n\n${replyMessage}\n\n---\nمع تحيات،\nم. محمد الجزار\nm.i.aljazzar19@gmail.com`,
        html: `<div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.8;color:#0f172a;padding:20px;">
          <p>مرحباً <strong>${target.name}</strong>،</p>
          <div style="white-space:pre-line;background:#f8fafc;border:1px solid #e2e8f0;padding:16px;border-radius:12px;">${replyMessage.replace(/</g, "&lt;").replace(/\n/g, "<br/>")}</div>
          <p style="margin-top:16px;color:#475569;font-size:13px;">مع خالص التحيات،<br/><strong>م. محمد الجزار</strong><br/><span dir="ltr">m.i.aljazzar19@gmail.com</span></p>
        </div>`,
      });

      if (sendRes.status !== "sent") {
        return NextResponse.json(
          {
            success: false,
            emailStatus: sendRes.status,
            error: sendRes.error || "تعذر إرسال الرد عبر الخادم. يمكنك الرد عبر البريد الإلكتروني مباشرة.",
          },
          { status: 400 }
        );
      }

      messages[idx] = {
        ...target,
        status: "replied",
        adminReply: replyMessage,
        repliedAt: new Date().toISOString(),
      };
      if (!(await tryWriteMessages(messages))) {
        return NextResponse.json({ success: false, error: "Failed to save reply status" }, { status: 500 });
      }
      return NextResponse.json({ success: true, data: messages[idx] });
    }

    // Standard status update ("unread" | "read" | "replied")
    const nextStatus = body?.status;
    if (nextStatus === "unread" || nextStatus === "read" || nextStatus === "replied") {
      messages[idx] = {
        ...target,
        status: nextStatus,
        ...(nextStatus === "replied" && !target.repliedAt ? { repliedAt: new Date().toISOString() } : {}),
      };
      if (!(await tryWriteMessages(messages))) {
        return NextResponse.json({ success: false, error: "Failed to save message status" }, { status: 500 });
      }
      return NextResponse.json({ success: true, data: messages[idx] });
    }

    return NextResponse.json({ success: false, error: "Invalid update payload" }, { status: 400 });
  } catch (err) {
    console.error("Failed updating contact message:", err);
    return NextResponse.json({ success: false, error: "Failed to update message" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!isAdminAuthorized(request)) return unauthorizedAdminResponse();
    const idFromQuery = request.nextUrl.searchParams.get("id");
    let id = idFromQuery ? idFromQuery.trim() : "";
    if (!id) {
      try {
        const body = await request.json();
        id = String(body?.id || "").trim();
      } catch {
        // ignore empty body
      }
    }

    if (!id) {
      return NextResponse.json({ success: false, error: "Missing message id" }, { status: 400 });
    }

    const messages = await readMessages();
    const filtered = messages.filter((m) => m.id !== id);
    if (isContactDatabaseConfigured()) {
      await deleteContactMessage(id);
    } else {
      writeLocalMessages(filtered);
    }

    return NextResponse.json({ success: true, data: filtered });
  } catch (err) {
    console.error("Failed deleting contact message:", err);
    return NextResponse.json({ success: false, error: "Failed to delete message" }, { status: 500 });
  }
}
