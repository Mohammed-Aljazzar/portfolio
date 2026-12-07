import { NextRequest, NextResponse } from "next/server";
import { getServerGroqKey, callGroqChatCompletion } from "@/lib/ai/groqConfig";

/**
 * Server-side AI Translation API Route
 * Uses Groq AI exclusively as requested.
 */
export async function POST(req: NextRequest) {
  try {
    const { text, from = "ar", to = "en", groqApiKey } = await req.json();

    if (!text || typeof text !== "string" || !text.trim()) {
      return NextResponse.json({ success: true, translatedText: "", engine: "groq-ai" });
    }

    const trimmed = text.trim();

    // If text contains no Arabic letters and target is English, return directly
    if (to === "en" && !/[\u0600-\u06FF]/.test(trimmed)) {
      return NextResponse.json({ success: true, translatedText: trimmed, engine: "groq-ai" });
    }

    // Read Groq API Key (from request body, persisted server key, or env)
    const apiKey = (groqApiKey && String(groqApiKey).trim()) || getServerGroqKey();

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          requiresGroqKey: true,
          error: "يرجى إضافة مفتاح Groq API لتشغيل الترجمة التلقائية بالذكاء الاصطناعي (Groq AI)."
        },
        { status: 400 }
      );
    }

    const targetLanguageLabel = to === "ar" ? "Arabic" : "English";
    const sourceLanguageLabel = from === "en" ? "English" : "Arabic";

    const groqPrompt = `You are an elite bilingual software engineering technical translator. Translate the following ${sourceLanguageLabel} text into professional, polished ${targetLanguageLabel}.
Rules:
- Preserve all technical terms, brands, programming languages, and proper nouns (e.g., Odoo, ERPNext, Frappe, Django, Python, React, Next.js, TypeScript, PostgreSQL, Figma, UI/UX, Pidea, Sadeem, Aljazzar, Palestine).
- If the text is dates or numbers (e.g. "سبتمبر 2025" or "الآن"), translate appropriately (e.g. "September 2025", "Present").
- If the input is multi-line bullet points / highlights, keep each line translated correspondingly with clear line breaks.
- Output ONLY the translated text, with no explanations, notes, conversational filler, markdown formatting, or quotation marks.

Text to translate:
"""${trimmed}"""`;

    const groqResult = await callGroqChatCompletion(
      apiKey,
      [
        {
          role: "system",
          content: `You are an elite bilingual technical translator specializing in software engineering, ERP systems, and technology portfolios. Output ONLY the translated ${targetLanguageLabel} text.`
        },
        {
          role: "user",
          content: groqPrompt
        }
      ],
      { temperature: 0.1, max_tokens: 1500 }
    );

    if (!groqResult.ok) {
      console.warn("Groq API translation error:", groqResult.status, groqResult.errorText);
      const isAuthError = groqResult.status === 401 || groqResult.status === 403;
      return NextResponse.json(
        {
          success: false,
          requiresGroqKey: isAuthError,
          error: isAuthError
            ? "مفتاح Groq API غير صالح أو منتهي الصلاحية. يرجى التحقق من المفتاح."
            : "تعذرت الترجمة عبر Groq AI مؤقتاً. يرجى المحاولة مرة أخرى."
        },
        { status: isAuthError ? 401 : 502 }
      );
    }

    let translated = groqResult.content;

    if (!translated) {
      return NextResponse.json(
        { success: false, error: "لم يُرجع نموذج Groq AI نصاً مترجماً." },
        { status: 502 }
      );
    }

    translated = translated.replace(/^["'`]+|["'`]+$/g, "").trim();

    return NextResponse.json({
      success: true,
      translatedText: translated,
      engine: `groq-ai (${groqResult.model})`
    });
  } catch (error) {
    console.error("Translation route error:", error);
    return NextResponse.json(
      { success: false, error: "حدث خطأ أثناء الاتصال بخدمة Groq AI للترجمة." },
      { status: 500 }
    );
  }
}
