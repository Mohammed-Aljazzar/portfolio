import { NextRequest, NextResponse } from "next/server";
import { translateArabicToEnglish as fallbackDictionaryTranslate } from "@/lib/autoTranslate";

/**
 * Server-side AI Translation API Route
 * Integrates Groq AI (Llama 3 / Mixtral ultra-fast LLM inference) for top-tier neural translation
 * with automatic fallback to cloud translation & specialized portfolio dictionary.
 */
export async function POST(req: NextRequest) {
  try {
    const { text, from = "ar", to = "en", groqApiKey } = await req.json();

    if (!text || typeof text !== "string" || !text.trim()) {
      return NextResponse.json({ success: true, translatedText: "" });
    }

    const trimmed = text.trim();

    // If text contains no Arabic letters and target is English, return directly
    if (to === "en" && !/[\u0600-\u06FF]/.test(trimmed)) {
      return NextResponse.json({ success: true, translatedText: trimmed });
    }

    // 1. Check for Groq API Key (from request body or environment variables)
    const apiKey = groqApiKey || process.env.GROQ_API_KEY || process.env.NEXT_PUBLIC_GROQ_API_KEY;

    if (apiKey) {
      try {
        const groqPrompt = `You are an elite bilingual software engineering technical translator. Translate the following Arabic text into professional, polished English.
Rules:
- Preserve all technical terms, brands, programming languages, and proper nouns (e.g., Odoo, ERPNext, Frappe, Django, Python, React, Next.js, PostgreSQL, UI/UX, Pidea, Sadeem, Aljazzar, Palestine).
- If the text is dates or numbers (e.g. "سبتمبر 2025" or "الآن"), translate appropriately (e.g. "September 2025", "Present").
- If the input is multi-line bullet points / highlights, keep each line translated correspondingly with clear line breaks.
- Output ONLY the translated text, with no explanations, notes, conversational filler, markdown formatting, or quotation marks.

Arabic text to translate:
"""${trimmed}"""`;

        const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
              {
                role: "system",
                content: "You are an elite bilingual technical translator specializing in software engineering, technical career experience, and modern technology portfolios. Output ONLY the translated English text."
              },
              {
                role: "user",
                content: groqPrompt
              }
            ],
            temperature: 0.1,
            max_tokens: 1200
          })
        });

        if (groqRes.ok) {
          const groqData = await groqRes.json();
          let translated = groqData?.choices?.[0]?.message?.content?.trim();

          if (translated) {
            // Remove any surrounding quotes or backticks if returned by the LLM
            translated = translated.replace(/^["'`]+|["'`]+$/g, "").trim();

            return NextResponse.json({
              success: true,
              translatedText: translated,
              engine: "groq-ai (llama-3.3-70b)"
            });
          }
        } else {
          const errText = await groqRes.text();
          console.warn("Groq API error response:", errText);
        }
      } catch (groqErr) {
        console.warn("Groq AI translation call failed:", groqErr);
      }
    }

    // 2. Multi-line chunking or Secondary Neural Translation Cloud API (MyMemory)
    // MyMemory has a strict 500-character limit per request.
    // If text has multiple lines or exceeds 400 characters, translate line by line or sentence by sentence.
    try {
      const translateChunk = async (segment: string): Promise<string> => {
        const segTrim = segment.trim();
        if (!segTrim) return "";
        if (to === "en" && !/[\u0600-\u06FF]/.test(segTrim)) return segTrim;

        // Truncate to safe limit (450 chars) if an individual segment is still oversized
        const safeChunk = segTrim.length > 450 ? segTrim.slice(0, 450) : segTrim;
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(safeChunk)}&langpair=${from}|${to}`;
        const apiRes = await fetch(url, {
          headers: {
            "User-Agent": "MohammedAljazzarPortfolio/2.0 (admin-dashboard)"
          },
          next: { revalidate: 3600 }
        });

        if (apiRes.ok) {
          const data = await apiRes.json();
          let translated = data?.responseData?.translatedText;
          if (
            translated &&
            typeof translated === "string" &&
            translated !== safeChunk &&
            !translated.includes("QUERY LENGTH LIMIT EXCEEDED")
          ) {
            return translated
              .replace(/&#39;/g, "'")
              .replace(/&quot;/g, '"')
              .replace(/&amp;/g, "&")
              .replace(/&lt;/g, "<")
              .replace(/&gt;/g, ">")
              .replace(/bidea/gi, "Pidea")
              .replace(/al-jazzar/gi, "Aljazzar")
              .replace(/odoo/gi, "Odoo");
          }
        }
        return fallbackDictionaryTranslate(safeChunk);
      };

      if (trimmed.includes("\n") || trimmed.length > 400) {
        // Split multi-line highlights or long descriptions into lines/sentences
        const lines = trimmed.split("\n");
        const translatedLines: string[] = [];
        for (const line of lines) {
          if (line.trim()) {
            const lineTrans = await translateChunk(line);
            translatedLines.push(lineTrans);
          } else {
            translatedLines.push("");
          }
        }
        const fullTranslation = translatedLines.join("\n").trim();
        if (fullTranslation && !fullTranslation.includes("QUERY LENGTH LIMIT EXCEEDED")) {
          return NextResponse.json({
            success: true,
            translatedText: fullTranslation,
            engine: "mymemory-chunked-neural"
          });
        }
      } else {
        const singleTranslation = await translateChunk(trimmed);
        if (singleTranslation && !singleTranslation.includes("QUERY LENGTH LIMIT EXCEEDED")) {
          return NextResponse.json({
            success: true,
            translatedText: singleTranslation,
            engine: "mymemory-neural"
          });
        }
      }
    } catch (apiError) {
      console.warn("Cloud translation API failed, using intelligent local engine:", apiError);
    }

    // 3. Guaranteed High-Precision Specialized Dictionary & Tokenizer Fallback
    const localTranslated = fallbackDictionaryTranslate(trimmed);

    return NextResponse.json({
      success: true,
      translatedText: localTranslated,
      engine: "local-dictionary"
    });
  } catch (error) {
    console.error("Translation route error:", error);
    return NextResponse.json(
      { success: false, error: "Translation processing failed" },
      { status: 500 }
    );
  }
}
