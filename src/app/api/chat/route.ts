import { NextRequest, NextResponse } from "next/server";
import { ASSISTANT_SYSTEM_INSTRUCTIONS } from "@/lib/ai/systemPrompt";
import { checkRateLimit, evaluateSecurityShield, sanitizeModelOutput } from "@/lib/ai/securityShield";
import { retrieveRelevantContext } from "@/lib/ai/contextRetriever";
import { analyzeUserIntent, synthesizeIntelligentResponse } from "@/lib/ai/semanticEngine";
import { getServerGroqKey, callGroqChatCompletion } from "@/lib/ai/groqConfig";

/**
 * Enterprise AI Chat API Route for Mohammed Aljazzar Portfolio
 * Features:
 * - Server-side Sliding-window IP Rate Limiting.
 * - Input validation & security shield against injections & social engineering.
 * - Multi-turn conversational memory handling (safe context trimming).
 * - Groq AI (Llama 3.3 70B) neural reasoning with system-prompt isolation.
 * - Dynamic Semantic Reasoning Engine when LLM provider is offline.
 * - Output sanitizer to prevent accidental credential or private path leakage.
 */

interface HistoryMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: NextRequest) {
  try {
    // 1. IP extraction & Rate Limiting (25 requests per minute per IP)
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rateCheck = checkRateLimit(clientIp, 25, 60000);

    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          reply: "عفواً، تم استقبال عدد كبير من الرسائل في وقت قصير. يرجى الانتظار للحظات والمحاولة مجدداً.",
          category: "rate_limited"
        },
        { status: 429, headers: { "Retry-After": String(rateCheck.retryAfter || 60) } }
      );
    }

    const body = await req.json();
    const rawMessage = body?.message || "";
    const lang: "ar" | "en" = body?.lang === "en" ? "en" : "ar";
    const rawHistory: HistoryMessage[] = Array.isArray(body?.history) ? body.history : [];
    const groqApiKey = body?.groqApiKey || getServerGroqKey();

    if (!rawMessage || typeof rawMessage !== "string") {
      return NextResponse.json({ error: "Invalid message" }, { status: 400 });
    }

    // Input bounds & sanitization
    const sanitizedInput = rawMessage.slice(0, 450).trim();

    // 2. Strict Security Shield Inspection (Jailbreaks, injection, sensitive probing)
    const securityCheck = evaluateSecurityShield(sanitizedInput, lang);
    if (!securityCheck.isSafe && securityCheck.suggestedReply) {
      return NextResponse.json({
        success: true,
        reply: securityCheck.suggestedReply,
        category: securityCheck.category
      });
    }

    // 3. Deep Semantic Analysis (Intent, Tone, Social Context, Multi-turn alignment)
    const analysis = analyzeUserIntent(sanitizedInput, rawHistory);

    // 4. Retrieve targeted verified context from live site data
    const context = retrieveRelevantContext(sanitizedInput, lang);

    // 5. Neural Reasoning via Groq AI (Llama 3.3 70B) if Key is available
    if (groqApiKey) {
      try {
        // Sanitize & build safe multi-turn message history (last 4 turns max)
        const safeHistory = rawHistory
          .slice(-4)
          .filter((h) => h && typeof h.content === "string")
          .map((h) => ({
            role: h.role === "assistant" ? "assistant" : "user",
            content: h.content.slice(0, 350)
          }));

        // Dynamic System Context with strictly segregated instructions and facts
        const fullSystemContext = `${ASSISTANT_SYSTEM_INSTRUCTIONS}

<VERIFIED_SITE_CONTEXT>
Language: ${lang === "ar" ? "Arabic" : "English"}
Detected Intent: ${analysis.primaryIntent}
Detected User Tone: ${analysis.tone}
Verified Facts from Portfolio:
"""
${context.summary}
"""
Relevant Real Site Links:
${context.relevantLinks.map((l) => `- [${l.label}](${l.url})`).join("\n")}
</VERIFIED_SITE_CONTEXT>

CRITICAL DIRECTIVES:
- Respond naturally, articulately, and directly to the user in ${lang === "ar" ? "Arabic" : "English"}.
- Be confident, polite, and human. Do NOT invent information outside the verified facts.
- Do NOT sound like an automated robot. Avoid formulaic repetitive sign-offs like "هل لديك سؤال آخر؟".
- Keep length appropriate to question depth.`;

        const messagesPayload: any[] = [
          { role: "system", content: fullSystemContext },
          ...safeHistory,
          { role: "user", content: sanitizedInput }
        ];

        const groqResult = await callGroqChatCompletion(groqApiKey, messagesPayload, {
          temperature: 0.25,
          max_tokens: 900,
        });

        if (groqResult.ok && groqResult.content) {
          const aiReply = sanitizeModelOutput(groqResult.content);
          return NextResponse.json({
            success: true,
            reply: aiReply,
            category: analysis.primaryIntent,
            suggestedQuestions: []
          });
        }
      } catch (groqErr) {
        console.warn("Groq AI chat call error, using semantic reasoning engine:", groqErr);
      }
    }

    // 6. Dynamic Semantic Reasoning Engine Fallback (No Hardcoding, Nuanced Social Intelligence)
    const dynamicResponse = synthesizeIntelligentResponse(analysis, sanitizedInput, lang);

    return NextResponse.json({
      success: true,
      reply: dynamicResponse.reply,
      category: dynamicResponse.category,
      suggestedQuestions: dynamicResponse.suggestedQuestions || []
    });
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json(
      {
        success: false,
        reply: "عذراً، حدث خطأ مؤقت في معالجة طلبك. يرجى المحاولة مرة أخرى أو مراسلتنا مباشرة عبر واتساب.",
        category: "fallback"
      },
      { status: 500 }
    );
  }
}
