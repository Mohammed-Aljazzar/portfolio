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

    const patch: Record<string, any> = {};
    if (body.provider === "smtp" || body.provider === "resend") patch.provider = body.provider;
    if (typeof body.notifyEmail === "string" && body.notifyEmail.trim()) patch.notifyEmail = body.notifyEmail.trim();
    if (typeof body.smtpHost === "string" && body.smtpHost.trim()) patch.smtpHost = body.smtpHost.trim();
    if (body.smtpPort !== undefined && body.smtpPort !== "") patch.smtpPort = Number(body.smtpPort) || 465;
    if (typeof body.smtpUser === "string" && body.smtpUser.trim()) patch.smtpUser = body.smtpUser.trim();
    if (typeof body.smtpPass === "string" && body.smtpPass.trim()) {
      patch.smtpPass = body.smtpPass.replace(/\s+/g, "").trim();
    }
    if (typeof body.resendApiKey === "string" && body.resendApiKey.trim()) {
      patch.resendApiKey = body.resendApiKey.trim();
    }
    if (typeof body.fromEmail === "string") patch.fromEmail = body.fromEmail.trim();

    const saved = Object.keys(patch).length > 0 ? saveServerEmailSettings(patch) : getServerEmailSettings();

    // Test email action (auto-saves any newly entered credentials above before testing)
    if (body?.action === "test") {
      const target = (body?.testTo || saved.notifyEmail || "m.i.aljazzar19@gmail.com").trim();
      if (!target) {
        return NextResponse.json({ success: false, error: "يرجى تحديد بريد الاستقبال أولاً." }, { status: 400 });
      }
      const res = await sendEmailMessage({
        to: target,
        replyTo: saved.smtpUser || target,
        subject: "رسالة اختبار — تفعيل إشعارات التواصل والرد بموقعك",
        text: `تم ربط البريد الإلكتروني (${saved.smtpUser || target}) بنجاح في موقعك الشخصي! ستصلك جميع طلبات التواصل هنا ويمكنك الرد عليها مباشرة.`,
        html: `<div dir="rtl" style="font-family:Arial,sans-serif;padding:20px;background:#f0fdfa;border-radius:12px;border:1px solid #99f6e4;">
          <h3 style="color:#0f766e;margin-top:0;">تم تفعيل الربط مع البريد الإلكتروني بنجاح ✓</h3>
          <p style="color:#1e293b;">حساب الإرسال والاستقبال: <strong dir="ltr">${target}</strong></p>
          <p style="color:#475569;font-size:13px;">ستصلك تفاصيل كل طلب تواصل جديد من صفحة التواصل مباشرة إلى هذا البريد، كما يمكنك إرسال الردود من لوحة التحكم.</p>
        </div>`,
      });
      if (res.status !== "sent") {
        return NextResponse.json(
          {
            success: false,
            configured: isEmailConfigured(saved),
            status: res.status,
            error: res.error || "تعذر إرسال رسالة الاختبار"
          },
          { status: 400 }
        );
      }
      return NextResponse.json({
        success: true,
        configured: isEmailConfigured(saved),
        message: `تم حفظ الربط وإرسال رسالة الاختبار إلى ${target} بنجاح!`
      });
    }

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
