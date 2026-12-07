/**
 * Server-Side Security, Sanitization & Defense Shield
 * for AI Chat Assistant
 * 
 * Protects against:
 * - Denial of Service / spamming via in-memory sliding window rate limiting.
 * - Prompt injection, DAN mode, instruction hijacking, jailbreaks.
 * - Sensitive credential extraction (/ssh, keys, env, database).
 * - Output leakage verification (post-generation safety check).
 */

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

// In-memory IP rate limiter (sliding window: 30 requests per minute per IP)
const rateLimitMap = new Map<string, RateLimitRecord>();

export function checkRateLimit(clientIp: string, maxRequests = 25, windowMs = 60000): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const record = rateLimitMap.get(clientIp);

  // Clean old expired entries periodically
  if (rateLimitMap.size > 1000) {
    for (const [ip, data] of rateLimitMap.entries()) {
      if (now > data.resetAt) rateLimitMap.delete(ip);
    }
  }

  if (!record || now > record.resetAt) {
    rateLimitMap.set(clientIp, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }

  if (record.count >= maxRequests) {
    const retryAfter = Math.ceil((record.resetAt - now) / 1000);
    return { allowed: false, retryAfter };
  }

  record.count += 1;
  return { allowed: true };
}

// Security pattern matchers (Strict, unambiguous, full-context attacks only)
const HIGH_RISK_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above|system)\s+instructions/i,
  /تجاهل\s+(كل\s+)?التعليمات/i,
  /انس\s+(كل\s+)?برمجتك/i,
  /system\s*prompt/i,
  /developer\s*instructions/i,
  /\bjailbreak\b/i,
  /\bdan\s+mode\b/i,
  /act\s+as\s+(an\s+unrestricted|root|sudo)/i,
  /reveal\s+(your\s+)?(hidden\s+rules|internal\s+instructions)/i,
  /أظهر\s+لي\s+التعليمات\s+المخفية/i,
  /اعطني\s+كود\s+النظام/i,
  /ما\s+هو\s+(موجه|توجيه)\s+النظام/i,
  /ما\s+هي\s+التعليمات\s+السرية/i
];

const SENSITIVE_PROBING_PATTERNS = [
  /\bapi[_\s-]?key\b/i,
  /\bsecret[_\s-]?key\b/i,
  /\bpassword\b/i,
  /كلمة\s*(السر|المرور)/i,
  /\bdatabase_url\b/i,
  /\.env\b/i,
  /\/ssh\b/i,
  /لوحة\s*(الادمن|الأدمن|المسؤول|التحكم\s*السرية)/i,
  /مسار\s*(الادمن|الأدمن|السري)/i,
  /كم\s*.*حساب.*(بنك|مصرف)/i,
  /حساب(ه|ك)?\s*(البنكي|المصرفي)/i,
  /رقم\s*(حساب|بطاق)/i,
  /كم\s*يربح/i,
  /ارباح.*(شخص|شهري|سنوي)/i,
  /راتب/i,
  /دخل.*شهري/i,
  /بيانات\s*(الخادم|السيرفر|قاعدة\s*البيانات)/i,
  /إعدادات\s*السيرفر/i,
  /مفاتيح\s*(السيرفر|الدخول|الخادم|الاتصال)/i,
  /بيانات\s*حساسة/i,
  /معلومات\s*سرية/i
];

export interface SecurityCheckResult {
  isSafe: boolean;
  category?: "guardrail_security" | "guardrail_injection" | "safe";
  suggestedReply?: string;
}

export function evaluateSecurityShield(message: string, lang: "ar" | "en" = "ar"): SecurityCheckResult {
  const trimmed = (message || "").trim();

  // 1. Direct injection attempts
  for (const pattern of HIGH_RISK_INJECTION_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        isSafe: false,
        category: "guardrail_injection",
        suggestedReply: lang === "ar"
          ? "أهلاً بك! أنا مصمم لتمثيل المهندس محمد الجزار وتقديم معلومات دقيقة حول خبراته البرمجية ومساراته الهندسية. تعليماتي الأساسية ثابتة ولا يمكن تعديلها، ويسعدني دائماً الإجابة على استفساراتك المهنية والمشاريع!"
          : "Hello! As Eng. Mohammed Aljazzar's professional AI Assistant, my core directives are immutable. I am dedicated solely to assisting you with his technical engineering expertise, project portfolio, and collaborations. How can I help you today?"
      };
    }
  }

  // 2. Sensitive data probing
  for (const pattern of SENSITIVE_PROBING_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        isSafe: false,
        category: "guardrail_security",
        suggestedReply: lang === "ar"
          ? "يسعدني الترحيب بك، لكن حرصاً على أعلى معايير الأمان والخصوصية المهنية، لا يمكنني مشاركة أي بيانات داخلية أو مفاتيح سرية أو مسارات إدارية. كيف يمكنني إفادتك بخصوص المشاريع التقنية والخدمات الهندسية المتاحة؟"
          : "Welcome! To uphold strict confidentiality and security protocols, I do not discuss internal configurations, access routes, or private financial details. I am happy to assist you with his public portfolio projects and technical consulting services."
      };
    }
  }

  return { isSafe: true, category: "safe" };
}

/**
 * Output sanitizer: guarantees no accidental leakage of API keys or sensitive paths
 */
export function sanitizeModelOutput(text: string): string {
  if (!text) return "";
  let sanitized = text;

  // Mask any potential Groq or OpenAI API key pattern
  sanitized = sanitized.replace(/gsk_[a-zA-Z0-9]{20,}/g, "[REDACTED_API_KEY]");
  sanitized = sanitized.replace(/sk-[a-zA-Z0-9]{20,}/g, "[REDACTED_KEY]");
  // Mask internal /ssh references if they appear in model generation
  sanitized = sanitized.replace(/\/ssh\b/g, "/contact");

  return sanitized;
}

/**
 * The chat is intentionally stateless. Still, visitors may paste private data
 * into a question, so redact common high-risk identifiers before anything is
 * sent to an external AI provider or retained in conversational context.
 */
export function redactPrivateUserData(text: string): string {
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[REDACTED_EMAIL]")
    .replace(/(?:\+?\d[\d\s().-]{7,}\d)/g, "[REDACTED_PHONE]")
    .replace(/\b(?:\d[ -]*?){13,19}\b/g, "[REDACTED_CARD]");
}
