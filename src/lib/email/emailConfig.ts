import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";
import type { ContactMessageItem } from "@/lib/types";

const EMAIL_CONFIG_PATH = path.join(process.cwd(), "src/data/.emailConfig.json");

export interface EmailSettings {
  provider: "smtp" | "resend";
  notifyEmail: string;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPass: string;
  resendApiKey: string;
  fromEmail: string;
  updatedAt?: string;
}

export function getServerEmailSettings(): EmailSettings {
  let fileData: Partial<EmailSettings> = {};
  try {
    if (fs.existsSync(EMAIL_CONFIG_PATH)) {
      fileData = JSON.parse(fs.readFileSync(EMAIL_CONFIG_PATH, "utf-8")) || {};
    }
  } catch (err) {
    console.warn("Failed reading server email config:", err);
  }

  return {
    provider: fileData.provider || (process.env.RESEND_API_KEY ? "resend" : "smtp"),
    notifyEmail: (fileData.notifyEmail || process.env.NOTIFY_EMAIL || "m.i.aljazzar19@gmail.com").trim(),
    smtpHost: (fileData.smtpHost || process.env.SMTP_HOST || "smtp.gmail.com").trim(),
    smtpPort: Number(fileData.smtpPort || process.env.SMTP_PORT || 465),
    smtpUser: (fileData.smtpUser || process.env.SMTP_USER || "m.i.aljazzar19@gmail.com").trim(),
    smtpPass: (fileData.smtpPass || process.env.SMTP_PASS || "").replace(/\s+/g, "").trim(),
    resendApiKey: (fileData.resendApiKey || process.env.RESEND_API_KEY || "").trim(),
    fromEmail: (fileData.fromEmail || process.env.EMAIL_FROM || "").trim(),
    updatedAt: fileData.updatedAt,
  };
}

export function saveServerEmailSettings(next: Partial<EmailSettings>): EmailSettings {
  const current = getServerEmailSettings();
  const merged: EmailSettings = {
    ...current,
    ...next,
    ...(typeof next.smtpPass === "string" ? { smtpPass: next.smtpPass.replace(/\s+/g, "").trim() } : {}),
    smtpPort: Number(next.smtpPort ?? current.smtpPort) || 465,
    updatedAt: new Date().toISOString(),
  };

  const dir = path.dirname(EMAIL_CONFIG_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(EMAIL_CONFIG_PATH, JSON.stringify(merged, null, 2), "utf-8");
  return merged;
}

export function isEmailConfigured(settings = getServerEmailSettings()): boolean {
  if (settings.provider === "resend" && settings.resendApiKey) return true;
  if (settings.smtpUser && settings.smtpPass) return true;
  if (settings.resendApiKey) return true;
  return false;
}

export interface SendEmailResult {
  status: "sent" | "failed" | "not_configured";
  error?: string;
}

export async function sendEmailMessage(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<SendEmailResult> {
  const settings = getServerEmailSettings();

  if (!isEmailConfigured(settings)) {
    return {
      status: "not_configured",
      error: "لم يتم تفعيل إعدادات البريد (Gmail App Password / SMTP أو Resend API) في لوحة التحكم بعد.",
    };
  }

  // Prefer Resend if provider is resend and key is set (or fallback if only resend key exists)
  if ((settings.provider === "resend" && settings.resendApiKey) || (!settings.smtpUser && settings.resendApiKey)) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${settings.resendApiKey}`,
        },
        body: JSON.stringify({
          from: settings.fromEmail || "Portfolio Contact <onboarding@resend.dev>",
          to: [params.to],
          subject: params.subject,
          html: params.html,
          text: params.text,
          ...(params.replyTo ? { reply_to: params.replyTo } : {}),
        }),
      });
      if (!res.ok) {
        const errText = await res.text();
        return { status: "failed", error: `Resend API error (${res.status}): ${errText}` };
      }
      return { status: "sent" };
    } catch (err: any) {
      return { status: "failed", error: err?.message || "Failed calling Resend API" };
    }
  }

  // SMTP via Nodemailer
  try {
    const cleanPass = settings.smtpPass.replace(/\s+/g, "").trim();
    const transporter = nodemailer.createTransport({
      host: settings.smtpHost || "smtp.gmail.com",
      port: settings.smtpPort || 465,
      secure: (settings.smtpPort || 465) === 465,
      auth: {
        user: settings.smtpUser,
        pass: cleanPass,
      },
    });

    await transporter.sendMail({
      from: settings.fromEmail || `"Mohammed Aljazzar" <${settings.smtpUser}>`,
      to: params.to,
      replyTo: params.replyTo || settings.notifyEmail || settings.smtpUser,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });

    return { status: "sent" };
  } catch (err: any) {
    const rawMsg = String(err?.message || "SMTP delivery failed");
    const friendlyError =
      rawMsg.includes("535") || rawMsg.includes("Invalid login") || rawMsg.includes("Username and Password not accepted")
        ? "فشل تسجيل الدخول إلى Gmail: يرجى استخدام كلمة مرور التطبيقات (App Password من 16 حرفاً) وليس كلمة مرور الحساب العادية."
        : rawMsg;
    return { status: "failed", error: friendlyError };
  }
}

function escapeHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildContactNotificationEmail(msg: ContactMessageItem) {
  const safeName = escapeHtml(msg.name);
  const safeEmail = escapeHtml(msg.email);
  const safePhone = escapeHtml(msg.phone || "غير مرفق");
  const safeType = escapeHtml(msg.requestTypeLabel || msg.requestType);
  const safeSubject = escapeHtml(msg.subject || safeType);
  const safeMessage = escapeHtml(msg.message).replace(/\n/g, "<br/>");
  const formattedDate = new Date(msg.createdAt).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const subject = `[طلب تواصل جديد] ${msg.subject || msg.requestTypeLabel || msg.requestType} — من ${msg.name}`;

  const text = [
    `وصل طلب تواصل جديد عبر الموقع الشخصي:`,
    `----------------------------------------`,
    `رقم الطلب: ${msg.id}`,
    `الاسم: ${msg.name}`,
    `البريد الإلكتروني: ${msg.email}`,
    `الهاتف / واتساب: ${msg.phone || "غير مرفق"}`,
    `نوع الطلب: ${msg.requestTypeLabel || msg.requestType}`,
    `الموضوع: ${msg.subject || "-"}`,
    `اللغة: ${msg.lang === "en" ? "English" : "العربية"}`,
    `التاريخ والوقت: ${formattedDate}`,
    `----------------------------------------`,
    `نص الرسالة:`,
    msg.message,
  ].join("\n");

  const html = `
  <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, Arial, sans-serif; background:#f8fafc; padding:24px; color:#0f172a;">
    <div style="max-width:620px; margin:0 auto; background:#ffffff; border-radius:16px; border:1px solid #e2e8f0; overflow:hidden;">
      <div style="background:linear-gradient(135deg,#0d9488,#0f766e); padding:20px 24px; color:#ffffff;">
        <h2 style="margin:0; font-size:18px;">إشعار بطلب تواصل جديد من الموقع</h2>
        <p style="margin:4px 0 0; font-size:12px; opacity:0.9;">مرجع الطلب: ${escapeHtml(msg.id)} • ${escapeHtml(formattedDate)}</p>
      </div>
      <div style="padding:24px; font-size:14px; line-height:1.7;">
        <table style="width:100%; border-collapse:collapse; margin-bottom:18px;">
          <tr><td style="padding:6px 0; color:#64748b; width:140px;"><strong>الاسم:</strong></td><td style="padding:6px 0;">${safeName}</td></tr>
          <tr><td style="padding:6px 0; color:#64748b;"><strong>البريد الإلكتروني:</strong></td><td style="padding:6px 0;" dir="ltr"><a href="mailto:${safeEmail}" style="color:#0d9488;">${safeEmail}</a></td></tr>
          <tr><td style="padding:6px 0; color:#64748b;"><strong>الهاتف / واتساب:</strong></td><td style="padding:6px 0;" dir="ltr">${safePhone}</td></tr>
          <tr><td style="padding:6px 0; color:#64748b;"><strong>تصنيف الطلب:</strong></td><td style="padding:6px 0;"><span style="background:#f0fdfa; color:#0f766e; padding:2px 8px; border-radius:6px; border:1px solid #99f6e4; font-size:12px;">${safeType}</span></td></tr>
          <tr><td style="padding:6px 0; color:#64748b;"><strong>الموضوع:</strong></td><td style="padding:6px 0;">${safeSubject}</td></tr>
        </table>
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:16px;">
          <div style="font-size:12px; font-weight:bold; color:#475569; margin-bottom:8px;">تفاصيل الرسالة:</div>
          <div style="color:#1e293b;">${safeMessage}</div>
        </div>
        <div style="margin-top:20px;">
          <a href="mailto:${safeEmail}?subject=${encodeURIComponent("رد: " + (msg.subject || msg.requestTypeLabel || ""))}" style="display:inline-block; background:#0d9488; color:#ffffff; text-decoration:none; padding:10px 18px; border-radius:10px; font-size:13px; font-weight:bold;">
            الرد على ${safeName} عبر البريد
          </a>
        </div>
      </div>
    </div>
  </div>`;

  return { subject, text, html };
}
