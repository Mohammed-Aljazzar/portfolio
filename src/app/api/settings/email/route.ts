import { NextRequest, NextResponse } from "next/server";
import {
  getServerEmailSettings,
  saveServerEmailSettings,
  isEmailConfigured,
  sendEmailMessage,
} from "@/lib/email/emailConfig";

function maskSecret(val: string): string {
  if (!val) return "";
  if (val.length <= 6) return "••••••";
  return `${val.slice(0, 3)}••••${val.slice(-2)}`;
}

export async function GET() {
  const settings = getServerEmailSettings();
  return NextResponse.json(
    {
      success: true,
      configured: isEmailConfigured(settings),
      data: {
        provider: settings.provider,
        notifyEmail: settings.notifyEmail,
        smtpHost: settings.smtpHost,
        smtpPort: settings.smtpPort,
        smtpUser: settings.smtpUser,
        hasSmtpPass: Boolean(settings.smtpPass),
        maskedSmtpPass: maskSecret(settings.smtpPass),
        hasResendKey: Boolean(settings.resendApiKey),
        maskedResendKey: maskSecret(settings.resendApiKey),
        fromEmail: settings.fromEmail,
        updatedAt: settings.updatedAt,
      },
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Test email action
    if (body?.action === "test") {
      const settings = getServerEmailSettings();
      const target = (body?.testTo || settings.notifyEmail || "").trim();
      if (!target) {
        return NextResponse.json({ success: false, error: "يرجى تحديد بريد الاستقبال أولاً." }, { status: 400 });
      }
      const res = await sendEmailMessage({
        to: target,
        subject: "رسالة اختبار — تفعيل إشعارات التواصل بموقعك",
        text: "تم ربط نظام إشعارات البريد الإلكتروني في موقعك الشخصي بنجاح! ستصلك جميع طلبات التواصل الجديدة هنا تلقائياً.",
        html: `<div dir="rtl" style="font-family:Arial,sans-serif;padding:20px;background:#f0fdfa;border-radius:12px;border:1px solid #99f6e4;">
          <h3 style="color:#0f766e;margin-top:0;">تم تفعيل إشعارات البريد بنجاح ✓</h3>
          <p style="color:#1e293b;">ستصلك تفاصيل كل طلب تواصل جديد من صفحة التواصل مباشرة إلى هذا البريد.</p>
        </div>`,
      });
      if (res.status !== "sent") {
        return NextResponse.json(
          { success: false, status: res.status, error: res.error || "تعذر إرسال رسالة الاختبار" },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true, message: `تم إرسال رسالة الاختبار إلى ${target} بنجاح!` });
    }

    const patch: Record<string, any> = {};
    if (body.provider === "smtp" || body.provider === "resend") patch.provider = body.provider;
    if (typeof body.notifyEmail === "string") patch.notifyEmail = body.notifyEmail.trim();
    if (typeof body.smtpHost === "string") patch.smtpHost = body.smtpHost.trim();
    if (body.smtpPort !== undefined) patch.smtpPort = Number(body.smtpPort) || 465;
    if (typeof body.smtpUser === "string") patch.smtpUser = body.smtpUser.trim();
    if (typeof body.smtpPass === "string" && body.smtpPass.trim()) patch.smtpPass = body.smtpPass.trim();
    if (typeof body.resendApiKey === "string" && body.resendApiKey.trim()) patch.resendApiKey = body.resendApiKey.trim();
    if (typeof body.fromEmail === "string") patch.fromEmail = body.fromEmail.trim();

    const saved = saveServerEmailSettings(patch);
    return NextResponse.json({
      success: true,
      configured: isEmailConfigured(saved),
      message: "تم حفظ إعدادات البريد الإلكتروني بنجاح.",
    });
  } catch (err) {
    console.error("Email settings save error:", err);
    return NextResponse.json({ success: false, error: "فشل حفظ إعدادات البريد." }, { status: 500 });
  }
}
