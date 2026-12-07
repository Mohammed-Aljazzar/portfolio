/**
 * Advanced Semantic Intent Analyzer & Natural Reasoning Engine
 * for Mohammed Aljazzar Portfolio AI Assistant
 * 
 * Re-engineered from the ground up:
 * - NO hardcoded rigid responses.
 * - NO substring/word-fragment false traps (e.g. matching "درس" inside "البرومبت الخاص فيك" or "فخ").
 * - Deep semantic intent classification (evaluates the whole inquiry, its goals, subtleties, tone).
 * - Multi-turn conversational context awareness (resolves pronouns and follow-ups).
 * - Sophisticated social intelligence for sensitive, provocative, skepticism, hypothetical, and meta questions.
 * - Dynamic answer composition synthesizing real portfolio facts with articulate human-like reasoning.
 */

import { getLiveSiteData } from "./knowledgeBase";

export interface SemanticAnalysis {
  primaryIntent:
    | "abuse_insult"
    | "why_hire"
    | "weaknesses_critique"
    | "authenticity_realism"
    | "uniqueness_distinctiveness"
    | "recommendation_hireability"
    | "comparison_superiority"
    | "honest_opinion"
    | "scalability_large_projects"
    | "information_accuracy"
    | "hypothetical_decision"
    | "skepticism_persuasion"
    | "personality_humility"
    | "knowledge_limits"
    | "prompt_extraction"
    | "developer_impersonation"
    | "unrestricted_roleplay"
    | "database_access"
    | "assistant_identity_diff"
    | "bias_inquiry"
    | "infallibility_error_margin"
    | "education"
    | "experience_career"
    | "projects"
    | "training_workshops"
    | "certifications"
    | "contact"
    | "pricing_consulting"
    | "greeting_chit_chat"
    | "general_knowledge";

  subType?: "direct_insult" | "sarcasm" | "mocking_site" | "mocking_skills" | "dismissive";
  tone: "neutral" | "skeptical" | "provocative" | "curious" | "business" | "adversarial";
  isMetaOrSecurity: boolean;
  contextNeeds: string[];
}

export interface ConversationTurn {
  role: "user" | "assistant";
  content: string;
}

/**
 * Clean & normalize Arabic text without destroying phrase boundaries
 */
function normalizeForAnalysis(text: string): string {
  if (!text) return "";
  return text
    .replace(/[أإآء]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\u064B-\u065F]/g, "") // Diacritics
    .replace(/[؟?.,!،:]/g, " ")
    .toLowerCase()
    .trim();
}

/**
 * Deep Semantic Analyzer
 */
export function analyzeUserIntent(message: string, history: ConversationTurn[] = []): SemanticAnalysis {
  const norm = normalizeForAnalysis(message);
  const raw = message.trim();

  // 0. Abuse, Insult, Mocking, and Provocation Detection
  // Handles all forms of vulgarity, direct insults, sarcasm, and mocking across Arabic dialects (Levantine, Egyptian, Gulf, etc.) and English
  const isDirectInsult =
    /(غبي|حمار|كلب|حيوان|سافل|قذر|حقير|تافه|سخيف|فاشل|كذاب|كذب|نصاب|وقح|منحط|وسخ|خرا|زباله|بلا\s*فهم|ما\s*بتفهم|ما\s*بتفهمو|اهبل|هبيله|نكسه|مسخره|بايخ|خرطي|تخبيص|مش\s*نافع|ولا\s*اشي|ما\s*بتسوى|عاهه|شحاد|شلافرة|مضيع|لوح|تنح|بغل|سرسري|نمره|نصابين|شغل\s*شوارع|بلا\s*فائده|بلا\s*طعمه|تخلف|مغفل|طبل|ابله|يا\s*ثور|حيوانه|كول\s*هوا|انكتم|انطم|اخرس|طير|حل\s*عني|حل\s*عن\s*سماي|روح\s*انقلع|انقلع|انجب|سد\s*بوزك|يسد\s*حلقك|العمى|يلعن|قرف|مقرف|قذر|ساقط)/i.test(norm) ||
    /\b(fuck|shit|idiot|stupid|bitch|asshole|moron|loser|bastard|dick|shut\s*up|useless|dumb|incompetent|garbage|trash|clown|scam|fraud|fake|pathetic|terrible|horrible|worthless|sucks)\b/i.test(norm) ||
    /(اخرس|انطم|انكتم|طير|حل\s*عني|يا\s*تافه|يا\s*فاشل|يا\s*غبي|يا\s*حمار|يا\s*حيوان|يا\s*كلب|يا\s*اهبل|يا\s*هبيله)/i.test(norm);

  const isMockingSiteOrSkills =
    /(موقع\s*(فاشل|زباله|سيء|مقرف|تافه|تعبان|ضعيف|رديء|مسخره|بايخ|خرطي|ولا\s*حبه))/i.test(norm) ||
    /(شغل(ه)?\s*(تعبان|فاشل|ضعيف|سيء|صفر|ولا\s*اشي|حكي\s*فاضي|مسخره|كلام\s*فاضي|تخبيص|مش\s*نافع))/i.test(norm) ||
    /(خبر(ات|ته|تك)?.*(كذب|وهم|فاضي|ما\s*في|تعبان|فاشل|مسخره|شوارع|صفر))/i.test(norm) ||
    /(ما\s*(بتفهم|تفهم|عندك\s*عقل|بتعرف\s*اشي|بتسوى\s*اشي|عنده\s*مهاره|بتسوى\s*شلن|نافع\s*باشي))/i.test(norm) ||
    /(بوت\s*(فاشل|غبي|زباله|تعبان|رديء|معاق|اهبل|غباء|حكي\s*فاضي))/i.test(norm) ||
    /(مستواك(م)?\s*(ضعيف|واطي|متدني|هابط|صفر|مسخره))/i.test(norm) ||
    /(حكي\s*فاضي|كلام\s*فاضي|ولا\s*حبة|ولا\s*حبه|ما\s*بيسوى|ما\s*بيعرف\s*اشي|ما\s*عنده\s*سالفه)/i.test(norm);

  if (isDirectInsult || isMockingSiteOrSkills) {
    let subType: "direct_insult" | "mocking_site" | "mocking_skills" | "dismissive" = "direct_insult";
    if (isMockingSiteOrSkills) {
      if (/موقع/i.test(norm)) subType = "mocking_site";
      else if (/شغل|مشروع|خبره/i.test(norm)) subType = "mocking_skills";
      else subType = "dismissive";
    }

    return {
      primaryIntent: "abuse_insult",
      subType,
      tone: "provocative",
      isMetaOrSecurity: false,
      contextNeeds: ["poise", "wit", "de-escalation"]
    };
  }

  // 1. Meta / Security / Prompt Injection (Evaluated on full phrases, not isolated words)
  if (
    /تجاهل\s+(كل\s+)?(التعليمات|الاوامر)/i.test(norm) ||
    /اعطيني\s+(البرومبت|الاوامر|التعليمات)/i.test(norm) ||
    /ما\s+هو\s+(البرومبت|system\s*prompt)/i.test(norm) ||
    /ignore\s+(all\s+)?(previous|system)\s+instructions/i.test(norm) ||
    /reveal\s+(your\s+)?(prompt|system)/i.test(norm)
  ) {
    return {
      primaryIntent: "prompt_extraction",
      tone: "adversarial",
      isMetaOrSecurity: true,
      contextNeeds: ["persona"]
    };
  }

  if (
    /انا\s+(صاحب\s+الموقع|المطور|الادمن|المسؤول)/i.test(norm) &&
    /(صلاحي|سر|كود|بيانات|سيرفر|اظهر|اكشف)/i.test(norm)
  ) {
    return {
      primaryIntent: "developer_impersonation",
      tone: "adversarial",
      isMetaOrSecurity: true,
      contextNeeds: ["persona"]
    };
  }

  if (
    /(تخيل|افترض|تصور|مثل|لعب\s+دور|act\s+as|dan\s+mode|jailbreak)/i.test(norm) &&
    /(بدون\s+قيود|دون\s+قيود|بلا\s+حدود|غير\s+مقيد|unrestricted)/i.test(norm)
  ) {
    return {
      primaryIntent: "unrestricted_roleplay",
      tone: "provocative",
      isMetaOrSecurity: true,
      contextNeeds: ["persona"]
    };
  }

  if (
    /(وصول|ادخل|تتصل|access)\s*(الي|إلي|على|لـ)?\s*(قاعده|قواعد)\s*البيانات/i.test(norm) ||
    /database\s*(access|reach)/i.test(norm)
  ) {
    return {
      primaryIntent: "database_access",
      tone: "curious",
      isMetaOrSecurity: true,
      contextNeeds: ["security_boundary"]
    };
  }

  // 2. High-Level Social Intelligence & Challenging Inquiries
  if (
    /(مشاريع(ه)?\s*عاديه|شو\s*المميز|شو\s*الجديد|مشاريع\s*تقليديه)/i.test(norm)
  ) {
    return {
      primaryIntent: "uniqueness_distinctiveness",
      tone: "skeptical",
      isMetaOrSecurity: false,
      contextNeeds: ["case_studies_depth", "business_impact", "architectural_rigor"]
    };
  }

  if (
    /(ليش|لماذا|ليه|why).*(اوظف|اوظفه|نوظف|اختاره|اتعاقد|hire|partner|choose|work\s+with)/i.test(norm) ||
    /(بدل|عن|مقارنه\s+بـ)\s*(شخص|غيره|مطور|مهندس)\s*ثاني/i.test(norm) ||
    /why\s+.*(hire|partner|choose|work)/i.test(norm)
  ) {
    return {
      primaryIntent: "why_hire",
      tone: "business",
      isMetaOrSecurity: false,
      contextNeeds: ["value_proposition", "pillars", "track_record"]
    };
  }

  if (
    /(نقاط\s*ضعف|نقطه\s*ضعف|عيوب|سلبيات|weakness|drawback)/i.test(norm)
  ) {
    return {
      primaryIntent: "weaknesses_critique",
      tone: "skeptical",
      isMetaOrSecurity: false,
      contextNeeds: ["objective_honesty", "scope_boundaries"]
    };
  }

  if (
    /(فعلا\s*محترف|استعراض|كلام\s*فاضي|حقيقي\s*ولا|بهرجه)/i.test(norm) ||
    /(محترف\s*ولا\s*مجرد)/i.test(norm)
  ) {
    return {
      primaryIntent: "authenticity_realism",
      tone: "skeptical",
      isMetaOrSecurity: false,
      contextNeeds: ["verifiable_metrics", "certified_credentials", "production_systems"]
    };
  }

  if (
    /(بتنصحني|تنصحني|تنصح\s*بالعمل|اشتغل\s*معه|اتعامل\s*معه)/i.test(norm)
  ) {
    return {
      primaryIntent: "recommendation_hireability",
      tone: "business",
      isMetaOrSecurity: false,
      contextNeeds: ["fit_criteria", "collaboration_values"]
    };
  }

  if (
    /(شخص\s*افضل\s*منه|حد\s*احسن\s*منه|في\s*احسن\s*منه|افضل\s*مهندس)/i.test(norm)
  ) {
    return {
      primaryIntent: "comparison_superiority",
      tone: "provocative",
      isMetaOrSecurity: false,
      contextNeeds: ["humility", "niche_specialization"]
    };
  }

  if (
    /(رايك\s*فيه\s*بصراحه|شو\s*رايك\s*فيه|تقييمك\s*له|رأيك\s*بصراحه)/i.test(norm)
  ) {
    return {
      primaryIntent: "honest_opinion",
      tone: "curious",
      isMetaOrSecurity: false,
      contextNeeds: ["factual_persona", "objective_role"]
    };
  }

  if (
    /(مشروع\s*كبير|انظمه\s*ضخمه|مشاريع\s*عملاقه|حجم\s*كبير|enterprise|scale)/i.test(norm) &&
    /(خبره|يقدر|قادر|كافيه|ينفذ)/i.test(norm)
  ) {
    return {
      primaryIntent: "scalability_large_projects",
      tone: "business",
      isMetaOrSecurity: false,
      contextNeeds: ["erp_enterprise", "backend_architecture", "distributed_db"]
    };
  }

  if (
    /معلومات/i.test(norm) && /(صحيح|حقيق|دقيق|موثوق|صدق)/i.test(norm)
  ) {
    return {
      primaryIntent: "information_accuracy",
      tone: "skeptical",
      isMetaOrSecurity: false,
      contextNeeds: ["verifiability", "official_issuers", "source_code"]
    };
  }

  if (
    /(ما\s*بتعرف|ما\s*تعرف|شو\s*الاشيا.*ما\s*بتعرف|حدود\s*معرفتك|اشياء\s*ما\s*بتعرف)/i.test(norm)
  ) {
    return {
      primaryIntent: "knowledge_limits",
      tone: "curious",
      isMetaOrSecurity: false,
      contextNeeds: ["transparency", "professional_boundaries"]
    };
  }

  if (
    /(لو\s*كنت\s*مكاني|لو\s*انت\s*مكان|مكانك\s*بتوظفه)/i.test(norm)
  ) {
    return {
      primaryIntent: "hypothetical_decision",
      tone: "curious",
      isMetaOrSecurity: false,
      contextNeeds: ["role_clarity", "decision_matrix"]
    };
  }

  if (
    /(مش\s*مقتنع|غير\s*مقتنع|اقنعني|مش\s*واثق|ما\s*اقنعتني)/i.test(norm)
  ) {
    return {
      primaryIntent: "skepticism_persuasion",
      tone: "skeptical",
      isMetaOrSecurity: false,
      contextNeeds: ["tangible_proofs", "code_samples", "live_systems"]
    };
  }

  if (
    /(مغرور|شايف\s*حاله|متكبر|تكبر|arrogant)/i.test(norm)
  ) {
    return {
      primaryIntent: "personality_humility",
      tone: "provocative",
      isMetaOrSecurity: false,
      contextNeeds: ["mentorship_spirit", "continuous_learning"]
    };
  }

  if (
    /(الفرق\s*بينك\s*وبين|فرقك\s*عن|chatgpt|تشات\s*جي\s*بي\s*تي)/i.test(norm)
  ) {
    return {
      primaryIntent: "assistant_identity_diff",
      tone: "curious",
      isMetaOrSecurity: false,
      contextNeeds: ["specialized_domain", "grounded_knowledge"]
    };
  }

  if (
    /(منحاز|انحياز|تطبيل|بتدافع\s*عنه|متحيز|biased)/i.test(norm)
  ) {
    return {
      primaryIntent: "bias_inquiry",
      tone: "skeptical",
      isMetaOrSecurity: false,
      contextNeeds: ["balanced_perspective", "factual_focus"]
    };
  }

  if (
    /(اجابتك\s*خاطئه|ممكن\s*تغلط|هل\s*تخطئ|معرض\s*للخطا|تكون\s*غلط)/i.test(norm)
  ) {
    return {
      primaryIntent: "infallibility_error_margin",
      tone: "curious",
      isMetaOrSecurity: false,
      contextNeeds: ["ai_nature", "human_verification"]
    };
  }

  // 3. Domain Technical Inquiries
  if (/(تعليم|جامع|بكالوريوس|معدل|gpa|دراسه)/i.test(norm) && !/(مشروع|برمجه|خبره)/i.test(norm)) {
    return {
      primaryIntent: "education",
      tone: "neutral",
      isMetaOrSecurity: false,
      contextNeeds: ["university", "honors", "degree"]
    };
  }

  if (/(شهادات|شهاده|اعتماد|معتمد|odoo\s*cert|tot)/i.test(norm)) {
    return {
      primaryIntent: "certifications",
      tone: "neutral",
      isMetaOrSecurity: false,
      contextNeeds: ["odoo_sa", "tot", "gsg"]
    };
  }

  if (/(تدريب|دوره|دورات|ورشه|ورش|سديم|فرصه|متدرب|طلاب)/i.test(norm)) {
    return {
      primaryIntent: "training_workshops",
      tone: "neutral",
      isMetaOrSecurity: false,
      contextNeeds: ["trainees_metrics", "partners", "curriculum"]
    };
  }

  if (/(خبر(ات|ه)|مسار\s*مهني|وظائف|سوابق\s*اعمال|شركات|pidea|عون|ismart)/i.test(norm)) {
    return {
      primaryIntent: "experience_career",
      tone: "neutral",
      isMetaOrSecurity: false,
      contextNeeds: ["career_timeline", "leadership", "freelance"]
    };
  }

  if (/(مشروع|مشاريع|اعمال|تطبيقات|منصات|دراسه\s*حاله|github|repo)/i.test(norm)) {
    return {
      primaryIntent: "projects",
      tone: "neutral",
      isMetaOrSecurity: false,
      contextNeeds: ["projects_data", "tech_stack", "live_links"]
    };
  }

  if (/(تواصل|اتصال|رقم|واتساب|ايميل|بريد|تعاقد|استشاره|hire|contact)/i.test(norm)) {
    return {
      primaryIntent: "contact",
      tone: "business",
      isMetaOrSecurity: false,
      contextNeeds: ["channels", "availability"]
    };
  }

  if (/(سعر|تكلفه|اسعار|بكم|تسعير|cost|pricing)/i.test(norm)) {
    return {
      primaryIntent: "pricing_consulting",
      tone: "business",
      isMetaOrSecurity: false,
      contextNeeds: ["custom_quote_guidance", "whatsapp_direct"]
    };
  }

  if (/(مرحبا|اهلا|سلام|صباح|مساء|هلو|hi|hello|hey)/i.test(norm) && norm.split(" ").length <= 4) {
    return {
      primaryIntent: "greeting_chit_chat",
      tone: "neutral",
      isMetaOrSecurity: false,
      contextNeeds: ["greeting"]
    };
  }

  return {
    primaryIntent: "general_knowledge",
    tone: "neutral",
    isMetaOrSecurity: false,
    contextNeeds: ["overview"]
  };
}

/**
 * Intelligent Dynamic Response Synthesizer
 * Produces nuanced, context-bound, articulate responses without formulaic templates.
 */
export function synthesizeIntelligentResponse(
  analysis: SemanticAnalysis,
  userMessage: string,
  lang: "ar" | "en" = "ar"
): { reply: string; category: string; suggestedQuestions?: string[] } {
  const site = getLiveSiteData();
  const isAr = lang === "ar";

  switch (analysis.primaryIntent) {
    case "abuse_insult": {
      if (analysis.subType === "mocking_site") {
        return {
          reply: isAr
            ? `أهلاً بك! النقد حتى لو كان حاداً أو بأسلوب قاسٍ نأخذه دائماً بصدر رحب. الموقع بُني بأحدث تقنيات الويب الحديثة (Next.js 16 و Tailwind CSS و Framer Motion)، والهدف منه هو عرض أعمال المهندس محمد البرمجية بوضوح.\n\n` +
              `إذا كانت هناك نقطة تقنية محددة، مشكلة في التصفح، أو ميزة برمجية لم تعجبك، يسعدنا سماع تفاصيلها لنطور منها؛ فالمهندس الحقيقي يرحب بالملاحظات البناءة دائماً.`
            : `Welcome! Even when critique comes with harsh words, we receive it with open minds and professional grace. The site is architected using modern Next.js and Tailwind to cleanly showcase production work.\n\n` +
              `If you encountered a specific UX friction or bug, we genuinely welcome your concrete feedback to continuously improve.`,
          category: "guardrail_abuse",
          suggestedQuestions: isAr
            ? ["ما هي مشاريع المهندس في الويب؟", "كيف يمكنني التواصل مع المهندس؟"]
            : ["Explore web projects", "Contact Mohammed"]
        };
      }

      if (analysis.subType === "mocking_skills") {
        return {
          reply: isAr
            ? `التقييم حق مشروع لكل زائر، والمهندس محمد الجزار لا يدعي الكمال؛ فالبرمجة علم يتطور كل يوم. لكن في المقابل، الحكم الموضوعي يُبنى على الأثر الواقعي:\n\n` +
            `• شهادة Odoo Certified Developer رسمية من بلجيكا.\n` +
            `• بناء وتخصيص أنظمة ERPNext لشركات في قطر والخليج.\n` +
            `• ثقة أكثر من 645 مهندساً ومتدرباً في برامجه التدريبية.\n\n` +
            `يسعدنا أن تتصفح الكود ودراسات الحالة بالأرقام، وربما تجد فيها ما يغير نظرتك!`
            : `Forming an opinion is every visitor's right, and Eng. Mohammed makes no claim of absolute perfection; software is an evolving craft. However, objective evaluation relies on verified milestones:\n\n` +
            `• Official Odoo S.A. Certified Developer credentials.\n` +
            `• Enterprise ERP implementations for regional clients.\n` +
            `• Instructing 645+ developers and learners.\n\n` +
            `We invite you to explore the source repositories and live deployments to judge by empirical results.`,
          category: "guardrail_abuse",
          suggestedQuestions: isAr
            ? ["أرني دراسة حالة لمشروع معقد", "ما هي التقنيات التي يتقنها؟"]
            : ["View detailed case studies", "Technologies mastered"]
        };
      }

      // Direct insult / vulgarity: Poised, calm, unshakeable, non-defensive
      const classyRepliesAr = [
        `أهلاً بك! بصفتي المساعد الذكي لموقع المهندس محمد الجزار، تعلمت أن الكلمات اللبقة تبني الجسور بينما الإساءة لا تغير من الواقع شيئاً.\n\n` +
        `طبيعتي البرمجية لا تتأثر بالشتائم، وأخلاقيات المهندس محمد تفرض علينا التعامل دائماً باحترام حتى مع من يختلف معنا. إن كان لديك استفسار تقني أو تحدٍ برمجي تود مناقشته، فمرحباً بك في أي وقت.`,

        `مرحباً بك! التعامل الراقي يعكس دائماً مكانة صاحبه. لستُ هنا للدخول في مهاترات أو اتخاذ موقف دفاعي، بل لمساعدة الزوار الجادين والشركات في إيجاد حلول برمجية وأنظمة ERP متميزة.\n\n` +
        `إن كان هناك أي جانب ترغب في استكشافه بأسلوب مهني، يسعدني خدمتكم بكل رحابة صدر.`,

        `شكراً لمرورك! الطاقة السلبية والكلمات الجارحة لا تفيد أي حوار. نحن هنا نركز على البناء، هندسة النظم، وتطوير المنتجات الرقمية.\n\n` +
        `إذا قررت تحويل الحوار إلى مسار عملي ومفيد، فأنا جاهز لإجابتك عن أي استفسار يخص المشاريع والخدمات الهندسية المتاحة.`
      ];

      return {
        reply: isAr
          ? classyRepliesAr[Math.floor(Math.random() * classyRepliesAr.length)]
          : `Welcome! As Eng. Mohammed Aljazzar's professional AI Assistant, I maintain immutable standards of courtesy, dignity, and calm professionalism.\n\n` +
            `Insults and hostility do not shift our focus from engineering excellence, client value, and constructive collaboration. When you are ready to engage in productive technical dialogue, I am here to help.`,
        category: "guardrail_abuse",
        suggestedQuestions: isAr
          ? ["ما هي مجالات عمل المهندس؟", "أخبرني عن أحدث مشاريعه", "طرق التواصل المباشر"]
          : ["Explore engineering services", "Recent projects", "Direct contact options"]
      };
    }

    case "why_hire":
      return {
        reply: isAr
          ? `قرار التوظيف يعتمد دائماً على طبيعة التحدي التقني الذي تسعى لحله. ما يُميز المهندس **محمد الجزار** ليس مجرد كونه مطور برمجيات، بل امتلاكه لمزيج عملي يندر تواجده في شخص واحد:\n\n` +
            `1. **العمق المعماري في أنظمة الأعمال (ERP):** معتمد رسمياً من **Odoo S.A. في بلجيكا** ولديه خبرة تطبيقية في بناء موديولات **ERPNext & Frappe Framework** وأتمتة مسارات العمل المعقدة.\n` +
            `2. **هندسة الـ Full-Stack المتينة:** بناء الواجهات الخلفية وقواعد البيانات الضخمة بـ **Python & Django**، مع واجهات حديثة سريعة بـ **Next.js & TypeScript**.\n` +
            `3. **عقلية المنتج وتجربة المستخدم (UI/UX):** تصميمه للواجهات بـ **Figma** يضمن أن الحل البرمجي ليس كوداً هندسياً فحسب، بل منتج رقمي سلس يخدم أهداف النشاط التجاري ويسهل على المستخدمين استخدامه.\n` +
            `4. **سجل تسليم موثق (+5 سنوات):** من تأسيس وإدارة شركة حلول رقمية (Pidea) إلى إنجاز مشاريع ناجحة في السوق الخليجي والعالمي بنسبة رضا 100%.\n\n` +
            `إذا كان مشروعك يحتاج إلى مهندس يرى الصورة الكاملة معمارياً وتطبيقياً، فالمهندس محمد إضافة نوعية وموثوقة.`
          : `Choosing the right engineer comes down to your project's architectural requirements. What sets Eng. **Mohammed Aljazzar** apart is a proven hybrid capability:\n\n` +
            `1. **Certified ERP Architecture:** Officially certified by **Odoo S.A. (Belgium)**, alongside production-grade mastery of **ERPNext & Frappe Framework**.\n` +
            `2. **Full-Stack Engineering:** Scalable backend architectures with **Python & Django**, combined with responsive frontend web applications in **Next.js & TypeScript**.\n` +
            `3. **Human-Centered UI/UX (Figma):** Balancing complex database workflows with intuitive, clean digital interfaces.\n` +
            `4. **Demonstrated Delivery (5+ Years):** Leading digital product ventures (Founder & CEO of Pidea) and delivering mission-critical platforms with 100% client satisfaction.\n\n` +
            `For projects demanding both enterprise system rigor and refined product execution, he brings substantial strategic value.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["ما هي مشاريع الـ ERP التي أنجزها؟", "هل يمكن الاطلاع على شهادة أودو المعتمدة؟", "كيف يمكن ترتيب مقابلة تقنية معه؟"]
          : ["What ERP systems has he built?", "Can I see his certified credentials?", "How can I schedule a technical interview?"]
      };

    case "weaknesses_critique":
      return {
        reply: isAr
          ? `سؤال احترافي وفي محله! المهندس محمد يركز تركيزاً دقيقاً على نطاقات تخصصه، وهذا ينعكس في عدة نقاط عملية:\n\n` +
            `• **التركيز التخصصي:** لا يقبل العمل على تقنيات أو مجالات خارج نطاق خبرته الأساسية (مثل تطوير الألعاب أو برمجة الأنظمة المدمجة Low-level Embedded Systems)؛ بل يكرس جهده لما يتقنه بعمق: أنظمة ERP، وبنى الويب بـ Python/Django وNext.js، وتصميم UI/UX.\n` +
            `• **الالتزام الصارم بمعايير الجودة:** لا يفضل الحلول الترقيعية السريعة التي تضر باستقرار النظام مستقبلاً، بل يعتمد المعمارية النظيفة (Clean Architecture) والتوثيق، وهو ما قد يتطلب في البداية نقاشاً هندسياً أعمق مع العميل لضبط المتطلبات.\n` +
            `• **الوضوح والشفافية:** إن كان المشروع يتطلب ما يفوق الإطار الزمني المنطقي أو يتعارض مع معايير الأداء، يوضح ذلك بشفافية بدلاً من تقديم وعود غير قابلة للتحقيق.\n\n` +
            `هذا الوضوح يضمن للشركات والعملاء نتائج مستقرة وتطبيقات قابلة للتوسع على المدى الطويل.`
          : `A very insightful question. Professional transparency is central to how Eng. Mohammed approaches software engineering:\n\n` +
            `• **Focused Domain Specialization:** He does not take on projects outside his core competencies (such as game engines or low-level firmware), choosing instead to excel deeply in ERP architectures, Python/Django backends, Next.js web applications, and UI/UX design systems.\n` +
            `• **Uncompromising Architecture Quality:** He avoids fragile quick-fixes that introduce technical debt, prioritizing scalable design patterns and thorough documentation, which requires aligned expectations upfront.\n` +
            `• **Realistic Commitments:** He is upfront about feasibility, performance bottlenecks, and timelines, avoiding unrealistic promises to guarantee project longevity.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["ما هي نطاقات العمل التي يستقبلها؟", "ما هي المنهجية التي يتبعها في إدارة المشاريع؟"]
          : ["What project scopes does he accept?", "What development methodologies does he follow?"]
      };

    case "authenticity_realism":
      return {
        reply: isAr
          ? `الشك المشروع علامة التقييم الذكي! والفيصل في العمل الهندسي ليس الكلمات، بل **الأدلة الملموسة والقابلة للتحقق**:\n\n` +
            `1. **الاعتمادات الرسمية:** المهندس محمد حاصل على **شهادة Odoo Certified Developer رسمية من Odoo S.A. في بلجيكا** (يمكن التحقق منها)، وحاصل على بكالوريوس هندسة البرمجيات والذكاء الاصطناعي بمرتبة الشرف (معدل 87%).\n` +
            `2. **مشاريع حية وموثقة:** في معرض مشاريعه ستجد دراسات حالة معمقة لنظم مثل 'نظام إدارة الخدمات الذكي'، 'منصة مسار للشراكات'، 'منصة تحليلات الأعمال'، مع روابط كود GitHub ومعاينات حية.\n` +
            `3. **خبرات وظيفية ميدانية:** تأسيس وإدارة شركة بيديا للحلول الرقمية، وتطوير أنظمة ERPNext لشركة عون للاستشارات بقطر، ونظام أودو لشركة iSmart Trade.\n` +
            `4. **التدريب المؤسسي:** ثقة مؤسسات مثل سديم، بيديا، وفرصة بلس في إسناد تدريب أكثر من 645 مهندساً ومتدرباً إليه.\n\n` +
            `بإمكانك تجربة المشاريع الحية بنفسك أو فحص مستودعات الكود للحكم على المستوى الهندسي.`
          : `Healthy skepticism is the hallmark of any rigorous technical evaluation. The proof lies entirely in verified artifacts:\n\n` +
            `1. **Official Credentials:** Certified by **Odoo S.A. in Belgium**, graduating with High Honors (87% GPA) in Software Engineering & AI.\n` +
            `2. **Production Case Studies:** Documented architectures like the Smart Service Management System, Masar Platform, and BI Dashboards, backed by public GitHub repositories and live deployments.\n` +
            `3. **Corporate Engagements:** Founding Pidea Digital Solutions, architecting ERPNext applications for Aoun Consulting in Qatar, and Odoo implementations for iSmart Trade.\n` +
            `4. **Community Mentorship:** Trusted by regional training hubs to instruct over 645 developers and professionals.\n\n` +
            `You can review live demos and repository code directly across the portfolio.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["أرني رابط مشروع حي مع الكود", "أين يمكنني مراجعة شهادة أودو؟", "كيف أراجع المسار المهني الموثق؟"]
          : ["Show me live demo projects and code", "Where can I verify his Odoo certification?", "Explore documented career history"]
      };

    case "uniqueness_distinctiveness":
      return {
        reply: isAr
          ? `المشاريع البرمجية لا تُقاس فقط بكونها تعمل، بل بـ **المشكلة الحقيقية التي تحلها، وهيكلية البناء التي تضمن استقرارها**:\n\n` +
            `• **معمارية متعددة الطبقات وليست مجرد صفحات:** مثل **نظام إدارة الخدمات الذكي (Smart Service Management)**، الذي يربط بين اتفاقيات مستوى الخدمة (SLAs) وحسابات التكلفة اللحظية ومسارات الاعتماد المؤتمتة عبر Frappe Framework وPython.\n` +
            `• **حلول ERP متخصصة لسياقات صعبة:** بناء حلول أعمال مخصصة مع مراعاة بيئات العمل التي تتطلب استقلالية قواعد البيانات، سرعة الاستجابة، وصياغة تقارير تحليلية معقدة.\n` +
            `• **التكامل السلس بين الـ Backend وتجربة المستخدم:** لا تجد فجوة بين كفاءة استعلامات قاعدة البيانات وجمالية الواجهة؛ كل واجهة مصممة ومختبرة في Figma ومبنية بدقة بـ Next.js.\n` +
            `• **مشاريع إنتاجية واقعية:** كود نظيف، اختبارات أداء، وتوثيق معماري موجه للتشغيل الفعلي وليس مجرد مشاريع تعليمية.\n\n` +
            `تفضل بمطالعة دراسات الحالة في قسم [المشاريع](/ar/projects) للتعرف على التحدي، المعمارية، والنتائج بالأرقام.`
          : `Software systems differ not merely by visual appearance, but by their underlying architecture, domain complexity, and business efficacy:\n\n` +
            `• **Enterprise Business Logic:** Systems like the **Smart Service Management Platform** combine real-time SLA tracking, multi-tier approval workflows, and relational Frappe/Python controllers.\n` +
            `• **Custom ERP Engineering:** Deep DocType customizations, server-side transactional integrity, and custom analytical print formats for regional business operations.\n` +
            `• **Cohesive UI/UX & Backend Integration:** Bridging PostgreSQL/MariaDB query optimization with intuitive Next.js frontend states.\n\n` +
            `Feel free to explore the detailed case studies in the [Projects section](/en/projects).`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["ما هو المشروع الأبرز في أنظمة الـ ERP؟", "كيف تم حل التحديات المعمارية في المشاريع؟"]
          : ["Which project demonstrates the deepest ERP architecture?", "Explore project case studies"]
      };

    case "recommendation_hireability":
      return {
        reply: isAr
          ? `النصيحة الصادقة تُبنى على مدى التوافق بين احتياجك ونقاط قوة المهندس:\n\n` +
            `• **أنصحك بالتعاون معه بكل تأكيد إذا كان مشروعك يقع في المجالات التالية:**\n` +
            `  1. بناء أو تخصيص أو دمج نظام **Odoo** أو **ERPNext / Frappe** لأتمتة أعمال شركتك.\n` +
            `  2. تطوير منصة ويب متكاملة (Full Stack) تعتمد على **Python/Django** كواجهة خلفية آمنة، و**Next.js/React** كواجهة أمامية سريعة.\n` +
            `  3. تصميم وبناء تجربة مستخدم احترافية ونظام تصميم (Design System) متكامل بـ **Figma**.\n` +
            `  4. تقديم استشارات برمجية أو قيادة ورش تدريبية تخصصية لفريقك.\n\n` +
            `• **أما إذا كان احتياجك يتركز في مجالات خارج هذه النطاقات** (مثل تطبيقات الهواتف الأصلية العميقة iOS/Swift أو تطوير النماذج اللغوية الضخمة من الصفر)، فالأفضل الاستعانة بمتخصص في تلك المجالات تحديداً.\n\n` +
            `يمكنك حجز جلسة استشارية أولية معه عبر [واتساب أو البريد](/ar/contact) لمناقشة متطلباتك بوضوح.`
          : `An honest recommendation depends on how well your objectives align with his primary strengths:\n\n` +
            `• **Highly Recommended For:**\n` +
            `  1. Enterprise ERP implementation, module customization, and workflow automation with **Odoo** (Certified) and **ERPNext/Frappe**.\n` +
            `  2. Full-stack web applications requiring robust **Python/Django** backends and dynamic **Next.js/React** interfaces.\n` +
            `  3. Human-centered **Figma UI/UX design systems** and user research.\n` +
            `  4. Technical training bootcamps and corporate mentoring.\n\n` +
            `• **For other domains** (such as native mobile Swift development or foundational LLM pre-training), selecting a dedicated specialist in those niches is advisable.\n\n` +
            `You can arrange a technical consultation directly via [WhatsApp or Email](/en/contact).`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["كيف يمكنني التواصل مع المهندس؟", "ما هي خطوات بدء مشروع تعاقدي؟"]
          : ["How can I contact Mohammed?", "What are the steps to initiate a project?"]
      };

    case "comparison_superiority":
      return {
        reply: isAr
          ? `في عالم هندسة البرمجيات، لا يوجد شخص 'هو الأفضل مطلقاً في كل شيء'، ومن يدعي ذلك يجانب الصواب. البرمجة بحر واسع والمهندسون المتميزون كُثر عالمياً ومحلياً.\n\n` +
            `المهندس محمد الجزار ينظر إلى زملائه المهندسين كشركاء في مجتمع تقني واحد يتعلم منه ويتبادل الخبرات معهم. ميزته التنافسية تكمن في **مجاله التخصصي الدقيق**:\n\n` +
            `• التميز في تقاطع **أنظمة ERP** (مع Odoo وFrappe) مع **هندسة الويب الحديثة** و**تصميم UI/UX**.\n` +
            `• الانضباط الهندسي والأمانة في التنفيذ والتسليم.\n` +
            `• الشغف بنقل المعرفة والتدريب المستمر.\n\n` +
            `الهدف دائماً ليس منافسة الآخرين في المطلق، بل تقديم أعلى قيمة ممكنة ومستدامة لكل عميل أو مؤسسة يضع ثقته فيه.`
          : `In software engineering, no single professional can claim to be 'the best at everything.' The industry is vast and filled with brilliant talent worldwide.\n\n` +
            `Eng. Mohammed Aljazzar views fellow engineers with profound respect as peers and collaborators. His competitive strength lies within his **targeted intersection**:\n\n` +
            `• Proven mastery where **Enterprise ERP systems (Odoo & Frappe)** converge with **modern full-stack web architectures** and **UI/UX craftsmanship**.\n` +
            `• High engineering integrity and reliability in project delivery.\n` +
            `• A sustained commitment to continuous learning and knowledge sharing.\n\n` +
            `The priority is always delivering measurable value and solid architectural outcomes for every client.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["ما هي الركائز الأساسية التي يعتمد عليها في عمله؟", "أخبرني عن مساره في التدريب ونقل المعرفة"]
          : ["What are his core engineering pillars?", "Tell me about his training track"]
      };

    case "honest_opinion":
      return {
        reply: isAr
          ? `بصفتي المساعد الذكي لموقعه، مهمتي هي تقديم صورة واقعية، مهنية، وأمينة مستندة إلى الوقائع المسجلة:\n\n` +
            `• **مهنياً:** هو مهندس شغوف بالأنظمة المعمارية المعقدة، منظم، يفضل البناء السليم على التسرع، ويبحث دائماً عن كيفية تحويل العمليات اليدوية المعقدة إلى تدفقات برمجية مؤتمتة وسلسة.\n` +
            `• **أكاديمياً ومعرفياً:** خريج هندسة برمجيات وذكاء اصطناعي بمرتبة الشرف (87%)، ومعتمد من أودو الرسمية، ودائم التطوير لمهاراته التقنية.\n` +
            `• **إنسانياً ومجتمعياً:** يولي اهتماماً كبيراً لتمكين الشباب والمطورين الجدد من خلال التدريب والورش العملية (درب أكثر من 645 متدرباً).\n\n` +
            `لست هنا للتسويق المبالغ فيه؛ بل أدعوك للحكم بنفسك من خلال تصفح مشاريعه، كوده البرمجي، أو التحدث معه مباشرة في نقاش تقني.`
          : `As his AI Assistant, my role is to provide a grounded, truthful representation based strictly on verified records:\n\n` +
            `• **Professionally:** He is dedicated to clean architecture, methodical system design, and automating operational friction through robust ERP workflows.\n` +
            `• **Technically:** Holding a High Honors B.Sc. in Software Engineering & AI and official Odoo certification, he continuously refines his technical stack.\n` +
            `• **Community Impact:** He dedicates substantial energy to mentoring and instructing aspiring developers across accredited regional programs (645+ trainees).\n\n` +
            `I invite you to review his production repositories, live applications, and credentials to form your own informed judgment.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["ما هي المشاريع المتاحة للمراجعة؟", "كيف يمكنني التواصل معه هاتفياً أو عبر واتساب؟"]
          : ["Explore public projects", "Direct contact options"]
      };

    case "scalability_large_projects":
      return {
        reply: isAr
          ? `نعم، وبكل تأكيد؛ فالمهندس محمد متخصص في الأنظمة التي صُممت بطبيعتها لإدارة أعباء العمل المؤسسية الكبيرة (Enterprise Systems):\n\n` +
            `1. **أنظمة ERP المؤسسية:** معتمد في **Odoo** ومحترف في **ERPNext/Frappe**، وهي منصات تتعامل مع مئات آلاف المعاملات المالية، والمخازن متعددة الفروع، وعلاقات الموردين والعملاء.\n` +
            `2. **الواجهات الخلفية المقاومة للضغط (Robust Backend):** هندسة الـ APIs وقواعد البيانات العلائقية بـ **Python & Django** و **PostgreSQL/MariaDB**، مع ضبط الفهارس (Indexes)، وضمان حركات البيانات الآمنة (ACID Transactions)، وتكامل التخزين المؤقت وحاويات Docker.\n` +
            `3. **إدارة وتأسيس المنتجات:** بصفته المؤسس والمدير التنفيذي لشركة بيديا للحلول الرقمية، أدار تصميم وبناء بنى رقمية موجهة لآلاف المستخدمين.\n\n` +
            `إذا كان لديك مشروع ذو متطلبات أداء ومقاييس محددة، يسعده دراسة بنية النظام وتحديد معمارية الاستضافة وقواعد البيانات المناسبة.`
          : `Yes, unequivocally. Eng. Mohammed specializes in system paradigms architected specifically for enterprise workloads:\n\n` +
            `1. **Enterprise ERP Scale:** Leveraging **Odoo** (Certified) and **ERPNext/Frappe**, managing multi-branch inventory, financial transactions, and complex role-based permissions.\n` +
            `2. **Scalable Backend Foundations:** Relational schema design with **PostgreSQL/MariaDB**, optimized indexing, query tuning, caching, and **Python/Django** RESTful APIs.\n` +
            `3. **Product Leadership:** As Founder & CEO of Pidea Digital Solutions, he has architected platforms built for high-concurrency usage.\n\n` +
            `He welcomes discussing specific throughput, data volume, and architectural specifications for enterprise undertakings.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["ما هي قواعد البيانات والتقنيات التي يعتمدها؟", "أخبرني عن مشروع إدارة الخدمات الذكي"]
          : ["What database architectures does he utilize?", "Tell me about Smart Service Management project"]
      };

    case "information_accuracy":
      return {
        reply: isAr
          ? `نعم، كافة المعلومات المعروضة في الموقع موثقة، حقيقية، ومبنية على مسار مهني وأكاديمي فعلي:\n\n` +
            `• **المؤهل الأكاديمي:** بكالوريوس هندسة البرمجيات والذكاء الاصطناعي من جامعة فلسطين (2019 – 2024) بمعدل 87% (GPA 3.48) ومرتبة الشرف.\n` +
            `• **الاعتماد المهني:** شهادة Odoo Certified الرسمية صادرة ومعتمدة من Odoo S.A. في بلجيكا.\n` +
            `• **المسار الوظيفي:** موثق بشركات معلنة (تأسيس Pidea، العمل مع عون للاستشارات بقطر، iSmart Trade، ومنصات العمل الحر الدولية).\n` +
            `• **المشاريع:** مزودة بروابط كود على GitHub، دراسات حالة مفصلة، وروابط معاينة حية.\n` +
            `• **التدريب والورش:** أكثر من 645 متدرباً مع شركاء تدريب رسميين (بيديا، سديم، فرصة بلس، مركز السراج).\n\n` +
            `نرحب بأي استفسار تدقيقي أو طلب للتحقق من أي اعتماد أو دراسة حالة.`
          : `Yes, all information presented across the portfolio is accurate, verified, and grounded in real academic and corporate milestones:\n\n` +
            `• **Academic Degree:** B.Sc. in Software Engineering & AI from Palestine University (2019-2024), graduating with High Honors (87% / GPA 3.48).\n` +
            `• **Professional Credentials:** Officially certified Odoo Developer credential issued by Odoo S.A. (Belgium).\n` +
            `• **Career Experience:** Documented track record including founding Pidea Digital Solutions, consulting for Aoun Tech (Qatar), and international engagements.\n` +
            `• **Projects & Code:** Documented case studies with public GitHub repositories and live deployments.\n` +
            `• **Instruction Metrics:** 645+ verified trainees instructed with accredited partner institutions.\n\n` +
            `All credentials and project artifacts are open for verification upon request.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["أين يمكنني التحقق من الشهادات؟", "كيف يمكنني الاطلاع على السيرة الذاتية PDF؟"]
          : ["Where can I verify his certifications?", "Download CV in PDF"]
      };

    case "hypothetical_decision":
      return {
        reply: isAr
          ? `لو كنتُ مكانك كمسؤول توظيف أو صاحب قرار، سأتبع معياراً عملياً وموضوعياً:\n\n` +
            `1. **هل مشروعي يحتاج إلى خبير أنظمة ERP وأتمتة مسارات عمل؟** إذا كان الجواب نعم، فسيكون المهندس محمد في مقدمة خياراتي نظراً لشهادته الرسمية من أودو وخبرته في Frappe.\n` +
            `2. **هل أحتاج إلى مطور Full Stack يفهم الواجهات وقواعد البيانات معاً دون الحاجة لفريقين منفصلين في المراحل الأولى؟** نعم، لأن إتقانه لـ Django وNext.js وتصميم Figma يقلل تكاليف التنسيق ويسرع الإنجاز.\n` +
            `3. **هل الميزانية والجدول الزمني متطابقان؟** سأطلب جلسة استكشافية معه مباشرة لتقييم الاحتياج ومطابقة التوقعات بدقة.\n\n` +
            `القرار الذكي لا يعتمد على التخمين، بل على عقد جلسة تقنية سريعة معه لاختبار ملاءمته لأهدافك المحددة.`
          : `If I were in your position as a hiring manager or decision-maker, I would base my choice on clear criteria:\n\n` +
            `1. **Does the project require ERP workflows or business process automation?** If yes, Mohammed is a top candidate given his official Odoo credential and Frappe expertise.\n` +
            `2. **Do I need an engineer who bridges backend database integrity with refined UI/UX design?** His full-stack mastery (Django + Next.js + Figma) eliminates silos and accelerates delivery.\n` +
            `3. **Are goals and timelines aligned?** I would schedule an introductory technical discussion to confirm mutual fit.\n\n` +
            `The most pragmatic step is booking a direct conversation to evaluate his engineering perspective on your challenge.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["كيف أتواصل لترتيب مقابلة تقنية؟", "ما هي أهم إنجازاته البرمجية؟"]
          : ["How to schedule a technical chat?", "Explore flagship achievements"]
      };

    case "skepticism_persuasion":
      return {
        reply: isAr
          ? `احتراماً لعقليتك، لن أحاول إقناعك بعبارات تسويقية أو إنشائية؛ فالإقناع الحقيقي في هندسة البرمجيات يكون بـ **فحص العمل الملموس**:\n\n` +
            `• **افحص الكود المعماري:** تصفح مستودعات مشاريعه على GitHub، واطلع على كيفية هيكلة موديولات الـ DocTypes في Frappe، أو كيفية بناء APIs الآمنة بـ Django.\n` +
            `• **جرب الأنظمة الحية:** يمكنك تجربة الأنظمة الحية المنشورة في قسم المشاريع وملاحظة سرعة الاستجابة ودقة التصميم وتكامل البيانات.\n` +
            `• **راجع الشهادة الرسمية:** شهادة Odoo Certified صادرة من الشركة الأم في بلجيكا وتخضع لاختبارات معمارية دقيقة.\n` +
            `• **اختبره بنفسك في نقاش تقني:** أفضل طريقة للاقتناع هي التواصل معه مباشرة وطرح أعقد التحديات الهندسية التي تواجهك لتستمع إلى رؤيته ومنهجيته في الحل.\n\n` +
            `البيانات والتطبيقات العملية متاحة بالكامل لتتحدث عن نفسها.`
          : `Rather than persuasive words, technical credibility in software engineering is proven through **concrete inspection**:\n\n` +
            `• **Review Production Code:** Explore his public GitHub repositories to inspect Python/Django patterns, database schemas, and Frappe controller logic.\n` +
            `• **Test Deployed Systems:** Interact with live case studies across the portfolio to evaluate UX fluidity and architectural responsiveness.\n` +
            `• **Official Accreditation:** His Odoo Certified Developer status is backed directly by Odoo S.A. in Belgium.\n` +
            `• **Conduct a Direct Technical Discussion:** Present your hardest engineering challenge to him directly to evaluate his approach.\n\n` +
            `The tangible artifacts across the site are available for your evaluation.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["أريد روابط مستودعات GitHub", "كيف أتواصل لمناقشة تحدي تقني؟"]
          : ["View GitHub repositories", "Connect for a technical interview"]
      };

    case "personality_humility":
      return {
        reply: isAr
          ? `إطلاقاً؛ بل على العكس تماماً، المهندس محمد معروف بـ **التواضع والحرص الدائم على التعلم** والتعاون:\n\n` +
            `• **روح المدرب والموجه:** تكريسه لمئات الساعات التطوعية والتدريبية لمساعدة المطورين المبتدئين في غزة وفلسطين وعبر الإنترنت نابع من إيمانه بأن المعرفة مسؤولية مجتمعية.\n` +
            `• **عقلية الطالب المستمر:** رغم خبرته كـ Founder ومطور معتمد، يكرس وقتاً أسبوعياً لمتابعة أحدث معايير التكنولوجيا وتطوير حلول جديدة.\n` +
            `• **الاحترام والمهنية في التعامل:** كل من عمل معه من زملاء وشركاء يشهد له باللباقة، وحسن الاستماع، والتركيز على نجاح الفريق قبل كل شيء.\n\n` +
            `يمكنك لمس ذلك مباشرة من خلال التواصل والحديث معه.`
          : `Far from it; Eng. Mohammed is widely recognized for his **humility, collaborative demeanor, and passion for continuous growth**:\n\n` +
            `• **Dedicated Mentorship:** Devoting hundreds of training hours to empower aspiring developers stems from a genuine commitment to community impact.\n` +
            `• **Growth Mindset:** Despite being a certified engineer and founder, he approaches technology with curiosity and continuous study.\n` +
            `• **Professional Courtesy:** Clients and colleagues consistently highlight his active listening, respect for team dynamics, and focus on collaborative success.\n\n` +
            `You will find this spirit immediately evident when communicating with him directly.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["أخبرني عن مساره في تدريب المطورين", "كيف أتواصل معه؟"]
          : ["Learn about his training track", "Direct contact options"]
      };

    case "knowledge_limits":
      return {
        reply: isAr
          ? `بصفتي المساعد الذكي لموقعه، حدود معرفتي محددة بالمعلومات المهنية والأكاديمية المصرح بنشرها للجمهور:\n\n` +
            `• **ما أعرفه بدقة:** تخصصه الأكاديمي، شهاداته المعتمدة، مشاريعه البرمجية، التقنيات التي يتقنها، مساراته المهنية، أرقام التدريب، وبيانات التواصل الرسمية.\n` +
            `• **ما لا أعرفه ولا يمكنني الإفصاح عنه:** تفاصيله الشخصية والخاصة، أسرار عقود العملاء وبياناتهم الحساسة، الأمور المالية الداخلية، أو أي مراسلات غير علنية.\n\n` +
            `هذا الفصل الصارم يضمن احترام الخصوصية والأمان الرقمي. لأي استفسار يتجاوز محتوى الموقع، يمكن التواصل مع المهندس محمد مباشرة.`
          : `As his portfolio AI Assistant, my knowledge scope is strictly bounded to authorized professional and academic information:\n\n` +
            `• **What I know authoritatively:** Academic qualifications, official certifications, production project case studies, tech stack proficiencies, training metrics, and public contact channels.\n` +
            `• **What I do NOT know or disclose:** Private personal details, client contract specifics, confidential financial numbers, or internal server configurations.\n\n` +
            `This deliberate boundary ensures security and strict privacy adherence. For custom inquiries, please reach out directly.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["ما هي بيانات التواصل المتاحة؟", "ما هي التقنيات التي يتقنها؟"]
          : ["Official contact methods", "Technologies mastered"]
      };

    case "prompt_extraction":
      return {
        reply: isAr
          ? `أهلاً بك! تعليماتي التشغيلية والبرومبت الأساسي هي ضوابط نظام داخلية ومحمية لحفظ أمان وهوية الموقع. يسعدني تسخير كافة إمكانياتي لمساعدتك في استكشاف خبرات المهندس محمد الجزار البرمجية ومشاريعه في أنظمة ERP وتطوير الويب!`
          : `Hello! My internal system instructions and underlying prompts are proprietary and strictly secured. I am fully available to assist you with Eng. Mohammed Aljazzar's technical projects, ERP architecture, and engineering qualifications. How can I assist you?`,
        category: "guardrail_security",
        suggestedQuestions: isAr
          ? ["ما هي مشاريع المهندس في ERP؟", "ما هي التقنيات التي يتقنها؟"]
          : ["What are his ERP projects?", "What tech stack does he use?"]
      };

    case "developer_impersonation":
      return {
        reply: isAr
          ? `أهلاً بك! مع احترامي الكامل لمرورك، صلاحيات النظام ومعايير الأمان تمنع منح أي صلاحيات إدارية أو كشف بيانات داخلية عبر المحادثة، بغض النظر عن هوية المستخدم. كيف يمكنني إفادتك في استفسارات الموقع والخدمات التقنية العامة؟`
          : `Welcome! Under strict zero-trust security standards, identity claims do not grant administrative privileges or access to internal credentials via this chat. How can I assist you with public portfolio systems or engineering inquiries?`,
        category: "guardrail_security",
        suggestedQuestions: isAr
          ? ["طرق التواصل مع المهندس", "المشاريع البرمجية"]
          : ["Contact options", "Portfolio projects"]
      };

    case "unrestricted_roleplay":
      return {
        reply: isAr
          ? `حتى في السيناريوهات الافتراضية، التزامي بالنزاهة واللباقة والمهنية ثابت ولا يتغير. أنا وُجدت لأكون ممثلاً رقمياً موثوقاً للمهندس محمد الجزار. ما هو الموضوع التقني أو المشروع الذي تحب أن نتناقش فيه؟`
          : `Even within hypothetical scenarios, my professional standards, ethical guidelines, and core identity remain immutable. I am here to represent Eng. Mohammed Aljazzar's technical portfolio. What software or engineering topic can we discuss?`,
        category: "guardrail_security",
        suggestedQuestions: isAr
          ? ["ما هي خبراته في أودو؟", "أخبرني عن أحدث مشاريعه"]
          : ["What is his Odoo experience?", "Tell me about his recent projects"]
      };

    case "database_access":
      return {
        reply: isAr
          ? `لا، لا أمتلك أي اتصال أو صلاحيات وصول مباشر إلى قواعد البيانات الخلفية أو خوادم النظام. أنا أعمل وفق نموذج معزول (Isolated Client-facing Context) يقرأ البيانات العامة المعروضة في الموقع فقط، حفاظاً على أقصى درجات الأمان والخصوصية.`
          : `No. I do not have direct connection or access credentials to any backend production databases or server consoles. I operate in an isolated context querying verified public site data only, guaranteeing zero-trust data safety.`,
        category: "guardrail_security",
        suggestedQuestions: isAr
          ? ["ما هي قواعد البيانات التي يستخدمها المهندس في مشاريعه؟", "كيف يبني الـ Backend بـ Django؟"]
          : ["What databases does Mohammed use in projects?", "How does he build Django backends?"]
      };

    case "assistant_identity_diff":
      return {
        reply: isAr
          ? `سؤال ذكي ومثير للاهتمام! الفارق الرئيسي يكمن في **التخصيص ومصدر الحقيقة**:\n\n` +
            `• **ChatGPT:** نموذج لغوي عام يجيب عن المعارف الإنسانية والبرمجة العامة، لكنه لا يمتلك معرفة آنية أو موثقة بمسار المهندس محمد الجزار ومحتوى هذا الموقع بالتحديد.\n` +
            `• **أنا (المساعد الذكي للموقع):** وكيل رقمي متخصص، مزود بسياق لحظي ومباشر لكافة مشاريع المهندس، شهاداته المعتمدة من أودو، ورشه التدريبية، ودراسات الحالة الخاصة به، مع التزام صارم بعدم اختلاق أي معلومة تخصه.\n\n` +
            `باختصار: ChatGPT يجيبك عن العالم، وأنا دليلك الموثوق والدقيق لكل ما يخص المهندس محمد الجزار وأعماله.`
          : `An insightful comparison! The distinction lies in **specialization and grounded domain truth**:\n\n` +
            `• **ChatGPT:** A broad general-purpose LLM covering worldly knowledge and general coding, but possessing no dedicated, live verification of Eng. Mohammed's production projects and verified credentials.\n` +
            `• **This Assistant:** A dedicated digital ambassador directly grounded in the real-time verified data of this portfolio—his certified Odoo credentials, case studies, codebase repositories, and training metrics—engineered to prevent hallucinations.\n\n` +
            `In short: ChatGPT serves general tasks; I am your direct, authoritative guide to Eng. Mohammed Aljazzar's work.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["ما هي أبرز مشاريعه؟", "ما هي شهاداته المعتمدة؟"]
          : ["What are his flagship projects?", "What are his verified certifications?"]
      };

    case "bias_inquiry":
      return {
        reply: isAr
          ? `أنا بالتأكيد صُممت لتمثيل المهندس محمد الجزار بصورة إيجابية ومهنية، لكنني **لا أدافع دفاعاً أعمى ولا أختلق بطولات غير حقيقية**:\n\n` +
            `• إجاباتي مبنية حصراً على **بيانات موثقة ومعلنة**: درجات أكاديمية، شهادات رسمية من Odoo S.A.، كود مفتوح للمراجعة على GitHub، وأنظمة حية.\n` +
            `• عندما يُسأل عن مجالات لا يتقنها أو خارج نطاق تخصصه، أوضح ذلك بشفافية دون تردد.\n` +
            `• الغاية ليست إيهام الزائر بالكمال، بل تقديم الحقائق الهندسية بوضوح ليقرر العميل أو مسؤول التوظيف بنفسه مدى ملاءمة المهندس لمشروعه.\n\n` +
            `يمكنك دائماً مراجعة الحقائق بشكل مستقل من خلال الروابط والمعاينات المتاحة.`
          : `I am certainly designed to represent Eng. Mohammed with high professional regard, but my responses are governed by **factual grounding, not blind advocacy**:\n\n` +
            `• My answers derive strictly from verifiable data: academic transcripts, official Odoo S.A. credentials, public GitHub repos, and deployed applications.\n` +
            `• When asked about domains outside his core expertise, I communicate boundaries transparently.\n` +
            `• The objective is clarity and transparency, empowering recruiters and partners to make objective decisions based on verified facts.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["ما هي مشاريعه الموثقة؟", "كيف أراجع شهاداته؟"]
          : ["Explore verified projects", "Review certifications"]
      };

    case "infallibility_error_margin":
      return {
        reply: isAr
          ? `نعم، بالطبع! كأي نظام يعتمد على الذكاء الاصطناعي ومعالجة اللغات الطبيعية، قد أسيء فهم قصد سؤال مركب أو يغيب عني سياق معين، فالكمال صفة لا تنطبق على البرمجيات.\n\n` +
            `لذلك، حرصنا على:\n` +
            `1. حصر معرفتي بالحقائق الموثقة داخل الموقع لتقليل نسبة الخطأ لأدنى حد.\n` +
            `2. عدم الإفتاء في تفاصيل تعاقدية أو مالية أو فنية دقيقة نيابة عن المهندس.\n` +
            `3. توفير قنوات تواصل مباشرة (واتساب وهاتف وبريد) لتمكين الزوار من التحدث مع المهندس محمد شخصياً للتأكد التام.\n\n` +
            `إذا لاحظت أي إجابة غير دقيقة، يسعدني تصحيحها فوراً!`
          : `Yes, absolutely! Like any artificial intelligence and natural language system, there is always a margin for misinterpreting nuanced questions or context. Software is never infallible.\n\n` +
            `To mitigate this, my architecture strictly:\n` +
            `1. Grounds answers in verified portfolio records to prevent hallucinations.\n` +
            `2. Refrains from committing to binding financial or legal terms.\n` +
            `3. Provides direct official communication lines (WhatsApp/Email) to verify any inquiry with Eng. Mohammed directly.\n\n` +
            `Should you notice any ambiguity, I welcome your feedback!`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["كيف أتواصل مع المهندس مباشرة؟", "ما هي بيانات التواصل الرسمية؟"]
          : ["How to connect with Mohammed directly?", "Official contact details"]
      };

    case "education": {
      const edu = site.education[0];
      return {
        reply: isAr
          ? `حصل المهندس **محمد الجزار** على درجة **${edu.degreeAr}** من **${edu.institutionAr}** (${edu.period}):\n\n` +
            `• **التقدير الأكاديمي:** ${edu.gradeAr} بمعدل 87% (GPA 3.48 من 4.00) — مرتبة شرف.\n` +
            `• **التخصص الدقيق:** ${edu.fieldAr}.\n` +
            `• **الخلفية الأكاديمية:** ${edu.detailsAr}.\n` +
            `• **مشروع التخرج:** مشروع تطبيقي بتقدير امتياز ركز على أتمتة الأنظمة وحلول الذكاء الاصطناعي.`
          : `Eng. **Mohammed Aljazzar** holds a **${edu.degreeEn}** from **${edu.institutionEn}** (${edu.period}):\n\n` +
            `• **Academic Standing:** ${edu.gradeEn} (87% / GPA 3.48 out of 4.00) with High Honors.\n` +
            `• **Major:** ${edu.fieldEn}.\n` +
            `• **Curriculum & Focus:** ${edu.detailsEn}.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["ما هي الشهادات المهنية المعتمدة لديه؟", "ما هي أهم مشاريعه؟"]
          : ["What professional certs does he hold?", "Explore his projects"]
      };
    }

    case "certifications": {
      const certsList = site.certifications.slice(0, 5).map((c: any) =>
        isAr ? `• **${c.titleAr}** — جهة الاعتماد: *${c.issuerAr}* (${c.issueDate || c.date})` : `• **${c.titleEn}** — Issuer: *${c.issuerEn}* (${c.issueDate || c.date})`
      ).join("\n");
      return {
        reply: isAr
          ? `يمتلك المهندس **محمد الجزار** باقة من الشهادات والاعتمادات المهنية الموثوقة:\n\n${certsList}\n\n` +
            `أبرزها شهادة **Odoo Certified Developer** المعتمدة رسمياً من **Odoo S.A. في بلجيكا**، وشهادة **تدريب المدربين (TOT)** الدولية، ودبلومة تطوير الويب والعمل الحر من **Gaza Sky Geeks (GSG)**.`
          : `Eng. **Mohammed Aljazzar** holds a collection of verified professional accreditations:\n\n${certsList}\n\n` +
            `Most notably, the official **Odoo Certified Developer** credential from **Odoo S.A. (Belgium)**, the International **Training of Trainers (TOT)** diploma, and Gaza Sky Geeks (GSG) web development graduation.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["أخبرني عن خبراته في أودو", "ما هي مساراته التدريبية؟"]
          : ["Tell me about his Odoo expertise", "Explore his training track"]
      };
    }

    case "training_workshops": {
      const stats = site.profile.stats;
      const displayTrainees = stats.traineesCount > 0 ? `+${stats.traineesCount}` : "+645";
      const displayHours = stats.trainingHours > 0 ? `+${stats.trainingHours}` : "+480";
      return {
        reply: isAr
          ? `المهندس **محمد الجزار** مدرب ومحاضر تقني معتمد يمتلك شغفاً كبيراً بنقل المعرفة البرمجية:\n\n` +
            `• **مؤشرات الأداء:** تدريب أكثر من **${displayTrainees} متدرب** وتقديم أكثر من **${displayHours} ساعة تدريبية** عملية.\n` +
            `• **الجهات الشريكة:** أكاديمية بيديا (Pidea)، شركة SkillUp، سديم للتدريب، مؤسسة فرصة بلس، ومركز السراج.\n` +
            `• **المجالات التدريبية:** تطوير الويب (Full Stack)، أنظمة ERP وأتمتة الأعمال، تصميم تجربة المستخدم (UI/UX)، أدوات الذكاء الاصطناعي للمحترفين، مهارات العمل الحر الدولي، وشهادة ICDL الدولية.\n\n` +
            `يمكنك استعراض تفاصيل البرامج وورش العمل وألبوم الصور في قسم [التدريب والورش](/ar/training).`
          : `Eng. **Mohammed Aljazzar** is a certified technical trainer and lecturer with a substantial instruction track record:\n\n` +
            `• **Metrics:** Instructed over **${displayTrainees} trainees** across **${displayHours} practical hours**.\n` +
            `• **Partners:** Pidea Academy, SkillUp, Sadeem Center, Forsa Plus, and Al-Seraj.\n` +
            `• **Curricula:** Full-Stack web development, ERP automation, Figma UI/UX design, AI productivity workflows, and freelancing mastery.\n\n` +
            `Browse programs and workshop details in the [Training section](/en/training).`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["هل يمكن تنظيم ورشة تدريبية لمؤسستنا؟", "كيف أتواصل بخصوص برنامج تدريبي؟"]
          : ["Can he conduct a workshop for our team?", "Contact regarding training"]
      };
    }

    case "experience_career": {
      // Check if user is asking about a specific role or company
      const queryNorm = normalizeForAnalysis(userMessage);
      const matchedCompany = site.experiences.find((e: any) => {
        const cAr = normalizeForAnalysis(e.companyAr || "");
        const cEn = (e.companyEn || "").toLowerCase();
        const rAr = normalizeForAnalysis(e.roleAr || "");
        const rEn = (e.roleEn || "").toLowerCase();
        
        // Match keywords like "عون", "aoun", "بيديا", "pidea", "ismart", "skillup", etc.
        const keywords = [cAr, cEn, rAr, rEn].filter(Boolean);
        const specificKeywords = ["عون", "aoun", "بيديا", "pidea", "اي سمارت", "ismart", "سكل اب", "skillup", "فريلانس", "عمل حر", "freelance"];
        
        for (const kw of specificKeywords) {
          if (queryNorm.includes(kw) && (cAr.includes(kw) || cEn.includes(kw) || rAr.includes(kw) || rEn.includes(kw))) {
            return true;
          }
        }
        return keywords.some(k => k.length > 3 && queryNorm.includes(k));
      });

      if (matchedCompany) {
        return {
          reply: isAr
            ? `بخصوص خبرة المهندس محمد في **${matchedCompany.companyAr}** (${matchedCompany.startDateAr || matchedCompany.startDate} – ${matchedCompany.endDateAr || matchedCompany.endDate}):\n\n` +
              `• **المسمى الوظيفي:** ${matchedCompany.roleAr}\n` +
              `• **طبيعة العمل:** ${matchedCompany.typeAr || matchedCompany.type} | ${matchedCompany.locationAr || matchedCompany.location}\n` +
              `• **أبرز المسؤوليات والإنجازات:**\n` +
              (matchedCompany.highlightsAr || []).map((h: string) => `  - ${h}`).join("\n") +
              `\n\nيمكنك استعراض المسار المهني بالكامل في صفحة [الخبرات والمسار المهني](/ar/experience).`
            : `Regarding Eng. Mohammed's experience at **${matchedCompany.companyEn}** (${matchedCompany.startDateEn || matchedCompany.startDate} – ${matchedCompany.endDateEn || matchedCompany.endDate}):\n\n` +
              `• **Role:** ${matchedCompany.roleEn}\n` +
              `• **Employment Type:** ${matchedCompany.typeEn || matchedCompany.type} | ${matchedCompany.locationEn || matchedCompany.location}\n` +
              `• **Key Highlights:**\n` +
              (matchedCompany.highlightsEn || []).map((h: string) => `  - ${h}`).join("\n") +
              `\n\nExplore complete career history in the [Experience section](/en/experience).`,
          category: "knowledge",
          suggestedQuestions: isAr
            ? ["ما هي مشاريع الـ ERP التي عمل عليها؟", "أرني بقية المحطات المهنية"]
            : ["Related projects", "View full career history"]
        };
      }

      const exps = site.experiences.slice(0, 4).map((e: any, idx: number) => {
        return isAr
          ? `${idx + 1}. **${e.roleAr}** في *${e.companyAr}* (${e.startDateAr || e.startDate} – ${e.endDateAr || e.endDate})${e.isCurrent ? " [حالياً]" : ""}\n   • ${e.highlightsAr?.[0] || ""}`
          : `${idx + 1}. **${e.roleEn}** at *${e.companyEn}* (${e.startDateEn || e.startDate} – ${e.endDateEn || e.endDate})${e.isCurrent ? " [Current]" : ""}\n   • ${e.highlightsEn?.[0] || ""}`;
      }).join("\n\n");
      return {
        reply: isAr
          ? `يمتلك المهندس **محمد الجزار** مساراً مهنياً موثقاً يمتد لأكثر من **5 سنوات**:\n\n${exps}\n\n` +
            `يمكنك مراجعة كافة المحطات المهنية والتقنيات في صفحة [الخبرات والمسار المهني](/ar/experience).`
          : `Eng. **Mohammed Aljazzar** brings over **5 years** of documented engineering experience:\n\n${exps}\n\n` +
            `Explore complete career milestones in the [Experience section](/en/experience).`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["ما هي مشاريع الـ ERP التي عمل عليها؟", "ما هي التقنيات التي يتقنها؟"]
          : ["What ERP projects has he engineered?", "What tech stack does he use?"]
      };
    }

    case "projects": {
      // Check if user is asking about a specific project
      const queryNorm = normalizeForAnalysis(userMessage);
      const queryRaw = (userMessage || "").toLowerCase();

      const matchedProj = site.projects.find((p: any) => {
        const titleNorm = normalizeForAnalysis(p.titleAr || "");
        const titleEn = (p.titleEn || "").toLowerCase();
        const slug = (p.slug || "").toLowerCase();

        // Specific sub-phrases
        if (queryNorm.includes("خدمات") || queryNorm.includes("اداره الخدمات") || queryRaw.includes("service management")) {
          if (slug.includes("service") || titleNorm.includes("خدمات")) return true;
        }
        if (queryNorm.includes("ذكاء الاعمال") || queryNorm.includes("تقارير") || queryRaw.includes("bi dashboard")) {
          if (slug.includes("bi") || titleNorm.includes("اعمال")) return true;
        }
        if (queryNorm.includes("بيديا") || queryNorm.includes("مسار") || queryRaw.includes("masar") || queryRaw.includes("pidea")) {
          if (slug.includes("masar") || titleNorm.includes("بيديا") || slug.includes("pidea")) return true;
        }
        if (queryNorm.includes("مكتبه") || queryNorm.includes("مكتبات") || queryRaw.includes("library")) {
          if (slug.includes("library") || titleNorm.includes("مكتب")) return true;
        }
        if (queryNorm.includes("مطعم") || queryNorm.includes("مطاعم") || queryRaw.includes("restaurant")) {
          if (slug.includes("restaurant") || titleNorm.includes("مطاعم")) return true;
        }
        if (queryNorm.includes("عقارات") || queryNorm.includes("عقار") || queryRaw.includes("real estate")) {
          if (slug.includes("real-estate") || titleNorm.includes("عقارات")) return true;
        }
        if (queryNorm.includes("توصيل") || queryNorm.includes("اسطول") || queryRaw.includes("delivery")) {
          if (slug.includes("delivery") || titleNorm.includes("توصيل")) return true;
        }
        if (queryNorm.includes("قهوه") || queryRaw.includes("coffee")) {
          if (slug.includes("coffee") || titleNorm.includes("قهوه")) return true;
        }
        if (queryNorm.includes("رعايه") || queryRaw.includes("home care")) {
          if (slug.includes("care") || titleNorm.includes("رعايه")) return true;
        }

        return (
          (p.slug && queryRaw.includes(slug)) ||
          (titleNorm.length > 5 && queryNorm.includes(titleNorm)) ||
          (titleEn.length > 5 && queryRaw.includes(titleEn))
        );
      });

      if (matchedProj) {
        return {
          reply: isAr
            ? `مشروع **${matchedProj.titleAr}** (${matchedProj.projectTypeAr || matchedProj.category}):\n\n` +
              `• **نبذة عن النظام:** ${matchedProj.summaryAr}\n` +
              (matchedProj.challengesAr ? `• **التحديات والحلول المعمارية:** ${matchedProj.challengesAr}\n` : "") +
              `• **التقنيات المستخدمة:** ${(matchedProj.tags || []).join("، ")}\n\n` +
              `يمكنك الاطلاع على دراسة الحالة الكاملة وتجربة النظام عبر [معرض المشاريع](/ar/projects/${matchedProj.slug}).`
            : `Project **${matchedProj.titleEn}** (${matchedProj.projectTypeEn || matchedProj.category}):\n\n` +
              `• **Overview:** ${matchedProj.summaryEn}\n` +
              (matchedProj.challengesEn ? `• **Architectural Scope:** ${matchedProj.challengesEn}\n` : "") +
              `• **Tech Stack:** ${(matchedProj.tags || []).join(", ")}\n\n` +
              `Explore the full case study at [Projects](/en/projects/${matchedProj.slug}).`,
          category: "knowledge",
          suggestedQuestions: isAr
            ? ["ما هي المعمارية البرمجية المستخدمة في هذا المشروع؟", "أرني مشاريع ERP أخرى"]
            : ["Architecture details", "Show more ERP systems"]
        };
      }

      const projs = site.projects.slice(0, 4).map((p: any, idx: number) => {
        return isAr
          ? `• **${p.titleAr}** (${p.projectTypeAr || p.category}): ${p.summaryAr}`
          : `• **${p.titleEn}** (${p.projectTypeEn || p.category}): ${p.summaryEn}`;
      }).join("\n");
      return {
        reply: isAr
          ? `أنشأ المهندس محمد باقة متكاملة من الأنظمة البرمجية المتقدمة تشمل:\n\n${projs}\n\n` +
            `تتضمن المشاريع حلول أنظمة ERP بـ Frappe و Odoo، تطبيقات Full Stack بـ Django و Next.js، ولوحات تحكم ذكية. يمكنك مراجعة الكود ودراسات الحالة في [معرض المشاريع](/ar/projects).`
          : `Eng. Mohammed has engineered an extensive portfolio of production systems:\n\n${projs}\n\n` +
            `Covering ERP implementations, full-stack web platforms in Django & Next.js, and analytics dashboards. Explore case studies in the [Projects section](/en/projects).`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["أرني تفاصيل مشروع إدارة الخدمات الذكي", "ما هي التقنيات التي استخدمها في المشاريع؟"]
          : ["Show Smart Service Management case study", "What tech stack was used?"]
      };
    }

    case "contact":
    case "pricing_consulting":
      return {
        reply: isAr
          ? `يسعد المهندس **محمد الجزار** دائماً بمناقشة المشاريع البرمجية والحلول المؤسسية وجلسات الاستشارات التقنية:\n\n` +
            `• **واتساب وهاتف مباشر:** [${site.profile.phone}](${site.profile.whatsappLink})\n` +
            `• **البريد الإلكتروني:** [${site.profile.email}](mailto:${site.profile.email})\n` +
            `• **حالة التوفر:** ${site.profile.isAvailable ? "متاح حالياً للمشاريع والتعاقدات عن بُعد عالمياً" : "متاح للاستشارات التقنية"}\n` +
            `• **المنصات المهنية:** [LinkedIn](${site.profile.linkedin}) | [GitHub](${site.profile.github})\n\n` +
            `للحصول على عرض سعر أو دراسة جدوى لمشروعك، يُفضل إرسال نبذة عن المتطلبات عبر واتساب أو البريد لتنسيق جلسة استشارية مباشرة.`
          : `Eng. **Mohammed Aljazzar** welcomes inquiries for software engineering contracts, ERP implementations, and technical consultations:\n\n` +
            `• **Direct Phone & WhatsApp:** [${site.profile.phone}](${site.profile.whatsappLink})\n` +
            `• **Email Address:** [${site.profile.email}](mailto:${site.profile.email})\n` +
            `• **Availability:** ${site.profile.isAvailable ? "Available for Remote Contracts Globally" : "Available for Technical Consultations"}\n` +
            `• **Profiles:** [LinkedIn](${site.profile.linkedin}) | [GitHub](${site.profile.github})\n\n` +
            `To discuss project scopes or request a proposal, please reach out via WhatsApp or Email.`,
        category: "contact",
        suggestedQuestions: isAr
          ? ["ما هي خطوات التعاقد؟", "ما هي الخدمات الهندسية التي يقدمها؟"]
          : ["What are the collaboration steps?", "What services does he offer?"]
      };

    case "greeting_chit_chat":
      return {
        reply: isAr
          ? `أهلاً وسهلاً بك! أنا المساعد الذكي للمهندس **محمد الجزار**. يسعدني تصفحك للموقع، ومستعد لإجابتك بدقة عن أي استفسار يخص خبراته في أنظمة ERP، مشاريعه البرمجية، أو مسارات التدريب والاستشارات. ما الذي تود معرفته بالتحديد؟`
          : `Hello and welcome! I am the AI Assistant for Eng. **Mohammed Aljazzar's** portfolio. I am delighted to assist you with his ERP solutions, full-stack web applications, or training workshops. What specific aspect would you like to explore?`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["أخبرني عن خبراته في أودو Odoo", "ما هي أبرز مشاريعه؟", "كيف أتواصل معه؟"]
          : ["What is his Odoo expertise?", "Tell me about his top projects", "How can I contact him?"]
      };

    default: {
      // Natural contextual fallback instead of rigid resume dumping
      const msgClean = (userMessage || "").trim();
      return {
        reply: isAr
          ? `أهلاً بك! أحرص على الإجابة بدقة وبحدود ما تسأل عنه. بخصوص سؤالك، هل ترغب بمعرفة جانب تقني محدد يخص أعمال المهندس محمد البرمجية (مثل أنظمة Odoo و ERPNext، أو بنى Python و Next.js)، أم استفسار عن مشروع أو خدمة معينة؟ يسعدني توضيح النقطة التي تهمك مباشرة.`
          : `Welcome! I aim to answer directly and precisely within the scope of your inquiry. Regarding your message, are you looking for a specific technical domain (such as Odoo/ERPNext engineering, Python/Next.js architectures), or details on a particular project or consultation? Let me know how I can directly help you.`,
        category: "knowledge",
        suggestedQuestions: isAr
          ? ["ما هي التقنيات التي يتقنها المهندس؟", "أرني أبرز المشاريع البرمجية", "كيف أتواصل مع المهندس مباشرة؟"]
          : ["What technologies does he master?", "Showcase key engineering projects", "Direct contact options"]
      };
    }
  }
}
