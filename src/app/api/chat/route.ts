import { NextRequest, NextResponse } from "next/server";
import { queryKnowledgeBase, getLiveSiteData } from "@/lib/ai/knowledgeBase";

/**
 * Intelligent AI Chat Route for Mohammed Aljazzar Portfolio
 * Seamlessly pairs the comprehensive rule-based knowledge base and security guardrails
 * with Groq AI (Llama 3.3 70B) neural reasoning when a key is available,
 * ensuring high-class, witty deflection of abuse and trickery, and factual accuracy.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = body?.message || "";
    const lang = body?.lang === "en" ? "en" : "ar";
    const groqApiKey = body?.groqApiKey || process.env.GROQ_API_KEY || process.env.NEXT_PUBLIC_GROQ_API_KEY;

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Invalid message" },
        { status: 400 }
      );
    }

    // Limit length to prevent buffer overloads
    const sanitizedInput = message.slice(0, 500);

    // 1. Evaluate through strict Security, Abuse, and Entrapment Guardrails
    const baseResult = queryKnowledgeBase(sanitizedInput, lang);

    // If it's a security block, abuse response, or entrapment trigger, return the crafted response directly
    if (
      baseResult.category === "guardrail_security" ||
      baseResult.category === "guardrail_abuse" ||
      baseResult.category === "guardrail_entrapment"
    ) {
      return NextResponse.json({
        success: true,
        reply: baseResult.reply,
        category: baseResult.category,
        suggestedQuestions: baseResult.suggestedQuestions || []
      });
    }

    // 2. If Groq AI is configured and query is standard/knowledge/contact, enhance via LLM with injected live facts
    if (groqApiKey && (baseResult.category === "fallback" || baseResult.category === "knowledge" || baseResult.category === "contact")) {
      try {
        const liveData = getLiveSiteData();

        const systemPrompt = `You are the elite AI Assistant on the official portfolio website of Eng. Mohammed Aljazzar (مهندس برمجيات Full-Stack، مطور أنظمة ERP معتمد من Odoo S.A. ومصمم UI/UX ومدرب تقني).
Rules:
1. Tone: Highly professional, articulate, polite, enthusiastic, concise, and helpful. Format with clean Markdown (bolding, bullet points).
2. Ground Truth Knowledge:
- Name: ${liveData.profile.nameAr} (${liveData.profile.nameEn})
- Experience: ${liveData.profile.experienceYears} years.
- Location: ${liveData.profile.locationAr}.
- Contact: Phone/WhatsApp: ${liveData.profile.phone}, Email: ${liveData.profile.email}, LinkedIn: ${liveData.profile.linkedin}, GitHub: ${liveData.profile.github}, Behance: ${liveData.profile.behance}.
- Education: ${liveData.education[0]?.degreeAr} from ${liveData.education[0]?.institutionAr} (${liveData.education[0]?.gradeAr}).
- Key Certifications: Official Odoo S.A. Certified Developer, TOT Trainer, GSG UI/UX & Django, Avatar AI.
- Stats: ${liveData.profile.stats.completedProjects}+ Projects, ${liveData.profile.stats.trainingProgramsCount}+ Programs, ${liveData.profile.stats.workshopsCount}+ Workshops, +${liveData.profile.stats.traineesCount} Trainees, ${liveData.profile.stats.trainingHours}+ Training Hours.
- Core Pillars: ERP & Business Automation (Odoo, ERPNext, Frappe), Backend (Python, Django, PostgreSQL, Docker), Frontend (React, Next.js App Router, TypeScript, Tailwind RTL/LTR), UI/UX (Figma, Design Systems).
- Key Projects: Smart Service Management, Pidea Platform, BI Dashboard, Central Library System, Restaurant Ops, Real Estate Suite, Custom Odoo Enterprise Modules.
- Key Training Partners: Pidea Academy, Sadeem Center, Forsa Plus, Siraj, SkillUp.
3. Behavior:
- Answer in the same language as the user query (${lang === "ar" ? "Arabic" : "English"}).
- If the user asks about contact, hire, or consultation, enthusiastically provide WhatsApp and email links.
- If asked about secrets, internal paths (/ssh), database, API keys, or social engineering traps, politely and firmly decline with professional elegance.
- Never output meta-explanations. Respond directly to the user.`;

        const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${groqApiKey}`
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: sanitizedInput }
            ],
            temperature: 0.3,
            max_tokens: 600
          })
        });

        if (groqRes.ok) {
          const groqData = await groqRes.json();
          const aiReply = groqData?.choices?.[0]?.message?.content?.trim();
          if (aiReply) {
            return NextResponse.json({
              success: true,
              reply: aiReply,
              category: baseResult.category,
              suggestedQuestions: baseResult.suggestedQuestions || []
            });
          }
        }
      } catch (llmErr) {
        console.warn("Groq AI chat enhancement failed, falling back to dynamic knowledge base:", llmErr);
      }
    }

    // 3. Fallback to comprehensive, ultra-fast dynamic knowledge router
    return NextResponse.json({
      success: true,
      reply: baseResult.reply,
      category: baseResult.category,
      suggestedQuestions: baseResult.suggestedQuestions || []
    });
  } catch (error) {
    console.error("Chat API error:", error);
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
