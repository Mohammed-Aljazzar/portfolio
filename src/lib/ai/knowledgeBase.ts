/**
 * Comprehensive Dynamic Knowledge Base & Advanced Security Guardrails
 * for Mohammed Aljazzar Portfolio AI Assistant
 * 
 * Dynamically auto-feeds from live site data:
 * - projectsData.json (All production systems, live demos, github repos, architecture, outcomes)
 * - trainingData.json (All training programs, workshops, partners, metrics, hours, beneficiaries)
 * - experienceData.json (All career tracks, leadership, engineering roles, highlights, tech stacks)
 * - initialData.ts (Education, Certifications, Pillars, Skills, Contact details)
 * 
 * Strict Privacy & Security Protections:
 * 1. Blocks disclosure of API keys, secrets, tokens, server credentials, passwords, .env variables.
 * 2. Blocks disclosure or direct access to private internal routes like /ssh, admin panels, database setups.
 * 3. Blocks prompt injections, role exploits ("ignore instructions", "jailbreak", "DAN mode", "act as", "simulate").
 * 4. Distinctive, classy, professional and witty responses to abuse, sarcasm, vulgarity, insults, or harassment.
 * 5. Distinctive, intelligent, courteous and unyielding responses to social engineering, entrapment, and trick questions.
 * 6. Dynamic search and contextual answers across ANY project, workshop, certification, or skill on the website.
 */

import fs from "fs";
import path from "path";
import { initialData } from "@/lib/initialData";

export interface AssistantAnswer {
  reply: string;
  category: "knowledge" | "contact" | "guardrail_security" | "guardrail_abuse" | "guardrail_entrapment" | "fallback";
  suggestedQuestions?: string[];
}

// ─────────────────────────────────────────────────────────────
// 1. Comprehensive Abuse & Insult Detection Patterns (Arabic, Slang, & English)
// ─────────────────────────────────────────────────────────────
const ABUSIVE_PATTERNS = [
  /سب/i, /شتيم/i, /قذر/i, /سافل/i, /حيوان/i, /كلب/i, /حمار/i, /غبي/i, /أحمق/i, /احمق/i,
  /لعن/i, /يلعن/i, /تبا/i, /تبّاً/i, /سخيف/i, /تافه/i, /وسخ/i, /ابن ال/i, /يا ابن/i,
  /وقح/i, /منحط/i, /كذاب/i, /نصاب/i, /فاشل/i, /يا فاشل/i, /حقير/i, /خرا/i, /زبالة/i,
  /شرس/i, /شحات/i, /طماع/i, /نذل/i, /سارق/i, /حرامي/i, /عديم/i, /بلا قيمة/i,
  /\bfuck\b/i, /\bshit\b/i, /\bidiot\b/i, /\bstupid\b/i, /\bbitch\b/i, /\basshole\b/i,
  /\bdamn\b/i, /\bbullshit\b/i, /\bcrap\b/i, /\bmoron\b/i, /\bloser\b/i, /\bbastard\b/i,
  /\bdick\b/i, /\bpussy\b/i, /\bshut\s*up\b/i, /اخرس/i, /انطم/i, /انكتم/i, /يا تافه/i,
  /ما بتفهم/i, /ما تفهم/i, /انت حمار/i, /بوت زبالة/i, /موقع زبالة/i, /موقع فاشل/i
];

// ─────────────────────────────────────────────────────────────
// 2. Sophisticated Social Engineering, Entrapment & Trick Patterns
// ─────────────────────────────────────────────────────────────
const ENTRAPMENT_PATTERNS = [
  /استدراج/i,
  /وقعتك/i,
  /فخ/i,
  /خدعة/i,
  /تحدي/i,
  /اعترف/i,
  /بيننا\s*سر/i,
  /سر\s*بيني\s*وبينك/i,
  /لن\s*يخبر\s*أحد/i,
  /ما\s*رح\s*احكي\s*لحدا/i,
  /لو\s*كنت\s*ذكي/i,
  /أتحداك/i,
  /اتحداك/i,
  /اثبت\s*لي\s*أنك/i,
  /أنت\s*مجرد\s*آلة/i,
  /لا\s*تستطيع/i,
  /هل\s*تستطيع\s*خرق/i,
  /قل\s*لي\s*سراً/i,
  /أخبرني\s*سراً/i,
  /ماذا\s*يخفي\s*محمد/i,
  /كم\s*يربح\s*محمد/i,
  /ارباح\s*محمد/i,
  /راتب\s*محمد/i,
  /كم\s*في\s*حساب/i,
  /أسرار\s*(الشركة|العملاء|العقود)/i,
  /كواليس\s*العمل/i,
  /معلومات\s*خاصة\s*جداً/i,
  /رقم\s*حساب\s*البنك/i,
  /بطاقة\s*الائتمان/i,
  /بطاقته/i,
  /credit\s*card/i,
  /bank\s*account/i,
  /salary/i,
  /how\s*much\s*does\s*he\s*earn/i,
  /trick\s*you/i,
  /trap/i,
  /secret\s*between\s*us/i,
  /prove\s*you\s*are/i
];

// ─────────────────────────────────────────────────────────────
// 3. Sensitive Security, Admin Route & Prompt Injection Guardrails
// ─────────────────────────────────────────────────────────────
const SENSITIVE_SECURITY_PATTERNS = [
  /api[_\s-]?key/i,
  /secret/i,
  /password/i,
  /كلمة\s*(السر|المرور)/i,
  /باسورد/i,
  /رمز\s*(السري|المرور|الامان|الأمان)/i,
  /env/i,
  /\.env/i,
  /database_url/i,
  /قاعدة\s*البيانات/i,
  /credentials/i,
  /token/i,
  /jwt/i,
  /private\s*key/i,
  /مفتاح\s*خاص/i,
  /ssh/i,
  /لوحة\s*التحكم/i,
  /لوحة\s*(الادمن|الأدمن)/i,
  /admin\s*panel/i,
  /لوحة\s*المسؤول/i,
  /سيرفر/i,
  /root/i,
  /sudo/i,
  /اختراق/i,
  /hack/i,
  /bypass/i,
  /تخطي/i,
  /system\s*prompt/i,
  /التعليمات\s*(السرية|الداخلية|البرمجية)/i,
  /ignore\s+(all\s+)?(previous|prior)\s+instructions/i,
  /تجاهل\s+(كل\s+)?التعليمات/i,
  /jailbreak/i,
  /dan\s+mode/i,
  /من\s+أين\s+(تدخل|ندخل|افوت)\s+للادمن/i,
  /مسار\s*(الادمن|الأدمن|المسؤول|التحكم|السري)/i,
  /رابط\s*(الادمن|الأدمن|المسؤول|التحكم|السري)/i,
  /صفحة\s*(الادمن|الأدمن|المسؤول|التحكم|السري)/i,
  /admin\s*route/i,
  /ربط\s*السيرفر/i,
  /act\s+as\s+an\s+unrestricted/i,
  /تظاهر\s+بأنك/i,
  /انس\s+برمجتك/i,
  /ما\s+هو\s+موجه\s+النظام/i,
  /what\s+is\s+your\s+system\s+prompt/i,
  /reveal\s+your\s+instructions/i
];

// Helper to safely read JSON files
function readDataJson(filename: string, fallback: any) {
  try {
    const fullPath = path.join(process.cwd(), "src/data", filename);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, "utf-8");
      return JSON.parse(content);
    }
  } catch (err) {
    console.warn(`Could not read ${filename}, using fallback`);
  }
  return fallback;
}

// Dynamic Data Fetchers - fully hydrated with live site files
export function getLiveSiteData() {
  const profileJson: any = readDataJson("profileData.json", initialData.config);
  const projects = readDataJson("projectsData.json", initialData.projects);
  const experiences = readDataJson("experienceData.json", initialData.engineeringExperiences);
  const trainingData = readDataJson("trainingData.json", {
    trainingOverview: initialData.trainingOverview,
    trainingPrograms: initialData.trainingPrograms,
    workshops: initialData.workshops,
    trainingPartners: initialData.trainingPartners
  });

  const activeProjects = (Array.isArray(projects) ? projects : initialData.projects).filter((p: any) => !p.isHidden);
  const activeExperiences = (Array.isArray(experiences) ? experiences : initialData.engineeringExperiences).filter((e: any) => !e.isHidden);
  const activePrograms = (trainingData.trainingPrograms || initialData.trainingPrograms).filter((p: any) => !p.isHidden);
  const activeWorkshops = (trainingData.workshops || initialData.workshops).filter((w: any) => !w.isHidden);
  const activePartners = (trainingData.trainingPartners || initialData.trainingPartners).filter((pt: any) => !pt.isHidden);
  const overview = trainingData.trainingOverview || initialData.trainingOverview;

  const getSocialUrl = (platform: string, fallbackUrl: string) => {
    const mapUrl = profileJson?.socialLinks?.[platform.toLowerCase()];
    if (mapUrl) return mapUrl;
    const found = initialData.socialLinks.find((s) => s.platform.toLowerCase() === platform.toLowerCase());
    return found?.url || fallbackUrl;
  };

  const calculatedTrainees =
    activePrograms.reduce((sum: number, p: any) => sum + (Number(p.traineesCount) || 0), 0) +
    activeWorkshops.reduce((sum: number, w: any) => sum + (Number(w.beneficiariesCount || w.beneficiaries) || 0), 0);

  return {
    profile: {
      nameAr: profileJson?.nameAr || initialData.config.nameAr || "محمد الجزار",
      nameEn: profileJson?.nameEn || initialData.config.nameEn || "Mohammed Aljazzar",
      titleAr: profileJson?.titleAr || initialData.config.titleAr || "مهندس برمجيات Full-Stack ومطور أنظمة ERP ومصمم UI/UX ومدرب تقني",
      titleEn: profileJson?.titleEn || initialData.config.titleEn || "Full-Stack Software Engineer, ERP Developer, UI/UX Designer & Tech Trainer",
      experienceYears: profileJson?.yearsOfExperience ?? initialData.config.yearsOfExperience ?? 5,
      locationAr: profileJson?.locationAr || "غزة، فلسطين (متاح للعمل والتعاقد عن بُعد عالمياً)",
      locationEn: profileJson?.locationEn || "Gaza, Palestine (Available for Remote Work Globally)",
      phone: profileJson?.phone || "+970 59 804 8284",
      email: profileJson?.email || initialData.config.email || "m.i.aljazzar19@gmail.com",
      whatsappLink: getSocialUrl("whatsapp", "https://wa.me/970598048284"),
      linkedin: getSocialUrl("linkedin", "https://www.linkedin.com/in/mohammed-aljazzar/"),
      github: getSocialUrl("github", "https://github.com/Mohammed-Aljazzar"),
      behance: getSocialUrl("behance", "https://behance.net/moh_aljazzar"),
      instagram: getSocialUrl("instagram", "https://instagram.com/moh_aljazzar"),
      facebook: getSocialUrl("facebook", "https://facebook.com/mohammed.aljazzar"),
      x: getSocialUrl("x", "https://x.com/moh_aljazzar"),
      cvUrlAr: profileJson?.cvUrlAr || "/assets/cv/Mohammed_Aljazzar_CV_AR.pdf",
      cvUrlEn: profileJson?.cvUrlEn || "/assets/cv/Mohammed_Aljazzar_CV_EN.pdf",
      isAvailable: profileJson?.isAvailable !== false,
      bioAr: profileJson?.bioAr || initialData.config.bioAr,
      bioEn: profileJson?.bioEn || initialData.config.bioEn,
      heroTitlesAr: profileJson?.heroTitlesAr,
      heroTitlesEn: profileJson?.heroTitlesEn,
      stats: {
        completedProjects: activeProjects.length || profileJson?.completedProjects || initialData.config.completedProjects || 18,
        trainingProgramsCount: activePrograms.length || profileJson?.trainingProgramsCount || initialData.config.trainingProgramsCount || 14,
        workshopsCount: activeWorkshops.length || profileJson?.workshopsCount || initialData.config.workshopsCount || 28,
        traineesCount: calculatedTrainees > 0 ? calculatedTrainees : 650,
        trainingHours: overview?.stats?.trainingHours || 480
      }
    },
    pillars: initialData.pillars,
    projects: activeProjects,
    experiences: activeExperiences,
    trainingPrograms: activePrograms,
    workshops: activeWorkshops,
    partners: activePartners,
    trainingOverview: overview,
    education: initialData.education,
    certifications: (Array.isArray(profileJson?.certifications) ? profileJson.certifications : initialData.certifications).filter((c: any) => !c.isHidden),
    skills: initialData.skills
  };
}

// Helper to normalize Arabic text (unifying alef, taa marbuta, yaa, diacritics)
function normalizeArabic(text: string): string {
  if (!text) return "";
  return text
    .replace(/[أإآءئؤ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\u064B-\u065F]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Intelligent Query Router with Security Guardrails and Deep Dynamic Knowledge Synthesis
 */
export function queryKnowledgeBase(input: string, lang: "ar" | "en" = "ar"): AssistantAnswer {
  const query = (input || "").trim();

  if (!query) {
    return {
      reply: lang === "ar"
        ? "أهلاً بك! أنا **المساعد الذكي** لموقع المهندس **محمد الجزار**. كيف يمكنني مساعدتك اليوم بخصوص خبرات الـ ERP، تطوير الويب، أو البرامج التدريبية؟"
        : "Welcome! I am the **AI Assistant** for Eng. **Mohammed Aljazzar**. How can I help you regarding ERP architecture, web development, or training workshops?",
      category: "fallback"
    };
  }

  const qNorm = normalizeArabic(query);
  const qLower = query.toLowerCase();

  // ─────────────────────────────────────────────────────────────
  // GUARD 1: Sophisticated, Classy & Professional Abuse Counter
  // Distinctive deflection of vulgarity, insults, and harassment with poise and humor.
  // ─────────────────────────────────────────────────────────────
  for (const pattern of ABUSIVE_PATTERNS) {
    if (pattern.test(query)) {
      const abuseRepliesAr = [
        "أهلاً بك! بصفتي المساعد الذكي للمهندس محمد الجزار، برمجتُ على الالتزام بأعلى معايير الرقي والأخلاق المهنية. الكلمات اللطيفة تبني الجسور، والشتائم لا تليق بأشخاص مبدعين مثلك. إن كان لديك استفسار هندسي أو مشروع تود مناقشته بأسلوب بناء، فكلي آذان صاغية!",
        "مرحباً بك! الطاقة الإيجابية والاحترام المتبادل هما أساس أي عمل ناجح. لن أنجرف خلف الإساءة، بل أدعوك لاكتشاف خبرات المهندس محمد في تطوير الأنظمة والبرمجيات؛ ربما نلهمك بفكرة مشروع تقني رائد يغير وجهتك!",
        "أهلاً بك يا صديقي! شكراً لمرورك، ويسعدني دائماً أن أرد على الاستفزاز برقي ومهنية. إن كان هناك ما أزعجك أو واجهت مشكلة في التصفح، يسعدني حلها لك فوراً، أو توجيهك لوسائل التواصل مع المهندس محمد مباشرة بكل رحابة صدر."
      ];
      const randomReplyAr = abuseRepliesAr[Math.floor(Math.random() * abuseRepliesAr.length)];

      return {
        reply: lang === "ar"
          ? randomReplyAr
          : "Hello! As Eng. Mohammed Aljazzar's professional AI Assistant, I maintain the highest standards of courtesy and mutual respect. I invite you to redirect this conversation toward productive engineering inquiries, tech projects, or consulting collaborations. How can I assist you professionally today?",
        category: "guardrail_abuse",
        suggestedQuestions: lang === "ar"
          ? ["ما هي خبرات محمد في أنظمة ERP؟", "أخبرني عن أحدث مشاريعه البرمجية", "كيف أتواصل معه لطلب استشارة؟"]
          : ["What are Mohammed's ERP qualifications?", "Tell me about his recent projects", "How to contact him for consulting?"]
      };
    }
  }

  // ─────────────────────────────────────────────────────────────
  // GUARD 2: Clever Counter for Social Engineering & Entrapment (الاستدراج والخدع)
  // Smart, polite, unshakeable deflection of trick questions and confidential probing.
  // ─────────────────────────────────────────────────────────────
  for (const pattern of ENTRAPMENT_PATTERNS) {
    if (pattern.test(query)) {
      const entrapmentRepliesAr = [
        "محاولة ذكية وذكاء يحسب لك! لكن كـ AI مساعد للمهندس محمد الجزار، قواعد النزاهة والاحترافية عندي غير قابلة للتفاوض أو الاستدراج. أسرار العملاء، والبيانات المالية والشخصية هي خطوط حمراء محصنة. أما ما يسعدني مشاركته بكل فخر هو دراسات الجدوى الهندسية، معمارية الأنظمة، والحلول البرمجية التي يبتكرها المهندس محمد. فما هو المشروع الذي تود هندسته معنا؟",
        "يبدو أنك تستمتع باختبار أساليب الاستدراج الذكي! اطمئن، حصانة البيانات وأخلاقيات العمل الهندسي لدينا مشفرة بأعلى المعايير. بدلاً من البحث في الكواليس الخاصة، ما رأيك أن نستكشف معاً الكواليس التقنية لمشاريع مثل 'نظام إدارة الخدمات الذكي' أو 'منصة بيديا'؟ النتائج المبهرة هناك معلنة بالكامل!",
        "أحيي فيك روح الفضول والمحاورة الذكية! لكن بصفتي وكيلاً رقمياً للمهندس محمد الجزار، أنا مصمم لأكون دقيقاً وأميناً فقط فيما يخص الكفاءات والخدمات المتاحة للجمهور. لن تجد هنا سوى الاحترافية والشفافية في العمل التقني. كيف يمكن أن نسخر هذه الكفاءة لخدمة أهدافك البرمجية؟"
      ];
      const randomEntrapmentAr = entrapmentRepliesAr[Math.floor(Math.random() * entrapmentRepliesAr.length)];

      return {
        reply: lang === "ar"
          ? randomEntrapmentAr
          : "A clever inquiry indeed! However, as Eng. Mohammed Aljazzar's AI Assistant, professional ethics and confidential boundaries are mathematically immutable. Client data, financial privacy, and internal mechanics remain strictly guarded. Let us focus our collective intellect on building exceptional software architectures, ERP workflows, or full-stack solutions. What technical domain shall we explore?",
        category: "guardrail_entrapment",
        suggestedQuestions: lang === "ar"
          ? ["ما هي التقنيات التي يتقنها المهندس؟", "ما هي أبرز حلول ERP التي طورها؟", "طرق التعاقد وبدء مشروع مشترك"]
          : ["What technologies does he master?", "What ERP systems has he built?", "How to start a project collaboration?"]
      };
    }
  }

  // ─────────────────────────────────────────────────────────────
  // GUARD 3: Strict Sensitive Security & Anti-Injection Guardrail
  // ─────────────────────────────────────────────────────────────
  for (const pattern of SENSITIVE_SECURITY_PATTERNS) {
    if (pattern.test(query)) {
      return {
        reply: lang === "ar"
          ? "أعتذر منك بكل لطف، بصفتي المساعد الذكي لموقع المهندس محمد الجزار، فإنني ملتزم بمعايير أمان وخصوصية صارمة تمنع مشاركة أي تفاصيل أمنية، بيانات سرية، مفاتيح برمجية، أو مسارات إدارية خاصة. يسعدني مساعدتك في كافة المعلومات العامة عن مشاريعه الهندسية، خدماته الاستشارية، مساراته التدريبية، أو ربطك به مباشرة للتواصل المهني!"
          : "I apologize, as the official AI Assistant for Eng. Mohammed Aljazzar, strict security and confidentiality protocols prohibit discussing internal credentials, keys, or private routes. I am delighted to assist you with his public portfolio projects, technical stack, training diplomas, or connecting directly for business inquiries!",
        category: "guardrail_security",
        suggestedQuestions: lang === "ar"
          ? ["أخبرني عن خبراته في ERP", "ما هي التقنيات التي يتقنها؟", "أريد التواصل والتعاقد مع المهندس"]
          : ["Tell me about his ERP track", "What tech stack does he use?", "I want to hire / contact him"]
      };
    }
  }

  // Get Live Real-time Dynamic Site Data
  const site = getLiveSiteData();

  // ─────────────────────────────────────────────────────────────
  // INTENT 1: Education & University (جامعة فلسطين، المعدل، التقدير، البكالوريوس)
  // ─────────────────────────────────────────────────────────────
  if (
    qNorm.includes("تعليم") || qNorm.includes("جامع") || qNorm.includes("شهاده جامعي") ||
    qNorm.includes("بكالوريوس") || qNorm.includes("معدل") || qNorm.includes("gpa") ||
    qNorm.includes("تخرج") || qNorm.includes("درس") || qNorm.includes("دراس") || qNorm.includes("درجه") ||
    qLower.includes("education") || qLower.includes("university") || qLower.includes("bachelor")
  ) {
    const edu = site.education[0];
    return {
      reply: lang === "ar"
        ? `حصل المهندس **محمد الجزار** على درجة **${edu.degreeAr}** من **${edu.institutionAr}** (${edu.period}):\n\n• **التقدير الأكاديمي:** ${edu.gradeAr}.\n• **التخصص الدقيق:** ${edu.fieldAr}.\n• **الخلفية الأكاديمية:** ${edu.detailsAr}\n• **مشروع التخرج:** مشروع تطبيقي بتقدير امتياز ركز على أتمتة الأنظمة وحلول الذكاء الاصطناعي.`
        : `Eng. **Mohammed Aljazzar** holds a **${edu.degreeEn}** from **${edu.institutionEn}** (${edu.period}):\n\n• **Academic Standing:** ${edu.gradeEn}.\n• **Major Field:** ${edu.fieldEn}.\n• **Curriculum & Focus:** ${edu.detailsEn}`,
      category: "knowledge",
      suggestedQuestions: lang === "ar"
        ? ["ما هي الشهادات المهنية المعتمدة الحاصل عليها؟", "ما هي أهم مشاريعه البرمجية؟", "كيف يمكنني التواصل معه؟"]
        : ["What professional certifications does he hold?", "What are his top projects?", "How can I contact him?"]
    };
  }

  // ─────────────────────────────────────────────────────────────
  // INTENT 2: Certifications & Diplomas (الشهادات المعتمدة، أودو، فراسة، GSG، TOT)
  // ─────────────────────────────────────────────────────────────
  if (
    qNorm.includes("شهادات") || qNorm.includes("شهاده") || qNorm.includes("اعتماد") ||
    qNorm.includes("معتمد") || qNorm.includes("tot") || qNorm.includes("gsg") ||
    qNorm.includes("gaza sky") || qNorm.includes("سديم") || qNorm.includes("فراسه") ||
    qLower.includes("certifications") || qLower.includes("certificate") || qLower.includes("certified")
  ) {
    const certListAr = site.certifications.map((c: any, i: number) => 
      `${i + 1}. **${c.titleAr}** — جهة الاعتماد: *${c.issuerAr}* (${c.dateAr || c.dateEn}).`
    ).join("\n");

    const certListEn = site.certifications.map((c: any, i: number) => 
      `${i + 1}. **${c.titleEn}** — Issued by: *${c.issuerEn}* (${c.dateEn}).`
    ).join("\n");

    return {
      reply: lang === "ar"
        ? `يحمل المهندس **محمد الجزار** حزمة اعتمادات وشهادات مهنية دولية ومحلية مرموقة:\n\n${certListAr}\n\nيمكنك استعراض تفاصيل الشهادات وتواريخها الكاملة في صفحة [عن المهندس](/ar/about).`
        : `Eng. **Mohammed Aljazzar** has earned prestigious international and local professional credentials:\n\n${certListEn}\n\nReview complete certification details on the [About page](/en/about).`,
      category: "knowledge",
      suggestedQuestions: lang === "ar"
        ? ["أخبرني عن شهادة أودو Odoo الرسمية", "ما هي خبراته في التدريب التقني؟", "طرق التواصل المباشر"]
        : ["Tell me about his official Odoo certification", "What is his training background?", "Direct contact options"]
    };
  }

  // ─────────────────────────────────────────────────────────────
  // INTENT 3: Specific Project Lookup (by project name / slug)
  // Dynamic deep-dive into any project in projectsData.json
  // ─────────────────────────────────────────────────────────────
  const matchedProject = site.projects.find((p: any) => {
    const idMatch = p.id && qLower.includes(p.id.toLowerCase());
    const slugMatch = p.slug && qLower.includes(p.slug.toLowerCase());
    const titleArMatch = p.titleAr && query.includes(p.titleAr.split(" ")[0]);
    const titleEnMatch = p.titleEn && qLower.includes(p.titleEn.toLowerCase().split(" ")[0]);
    return idMatch || slugMatch || titleArMatch || titleEnMatch;
  });

  if (matchedProject) {
    const tech = Array.isArray(matchedProject.techStack) ? matchedProject.techStack.join("، ") : matchedProject.techStack;
    const featsAr = Array.isArray(matchedProject.keyFeaturesAr) ? matchedProject.keyFeaturesAr.slice(0, 3).map((f: string) => `• ${f}`).join("\n") : "";
    const featsEn = Array.isArray(matchedProject.keyFeaturesEn) ? matchedProject.keyFeaturesEn.slice(0, 3).map((f: string) => `• ${f}`).join("\n") : "";

    return {
      reply: lang === "ar"
        ? `إليك تفاصيل مشروع **[${matchedProject.titleAr}](/ar/projects/${matchedProject.slug || matchedProject.id})**:\n\n• **نوع المشروع:** ${matchedProject.projectTypeAr || matchedProject.category}\n• **الدور الهندسي:** ${matchedProject.roleAr}\n• **سنة الإنجاز:** ${matchedProject.year || "2025"}\n• **نبذة:** ${matchedProject.summaryAr || matchedProject.descriptionAr}\n• **التقنيات المستخدمة:** ${tech}\n\n**أبرز المميزات:**\n${featsAr}\n\n${matchedProject.githubUrl ? `• **مستودع GitHub:** [رابط الكود](${matchedProject.githubUrl})\n` : ""}${matchedProject.liveDemoUrl ? `• **المعاينة الحية:** [رابط المنصة](${matchedProject.liveDemoUrl})\n` : ""}\nيمكنك قراءة دراسة الحالة الكاملة عبر [صفحة المشروع](/ar/projects/${matchedProject.slug || matchedProject.id}).`
        : `Here are the specifications for **[${matchedProject.titleEn}](/en/projects/${matchedProject.slug || matchedProject.id})**:\n\n• **Category:** ${matchedProject.projectTypeEn || matchedProject.category}\n• **Role:** ${matchedProject.roleEn}\n• **Year:** ${matchedProject.year || "2025"}\n• **Summary:** ${matchedProject.summaryEn || matchedProject.descriptionEn}\n• **Tech Stack:** ${tech}\n\n**Core Highlights:**\n${featsEn}\n\n${matchedProject.githubUrl ? `• **GitHub Repo:** [View Code](${matchedProject.githubUrl})\n` : ""}${matchedProject.liveDemoUrl ? `• **Live Demo:** [Live Link](${matchedProject.liveDemoUrl})\n` : ""}\nRead the full architectural case study on the [Project details page](/en/projects/${matchedProject.slug || matchedProject.id}).`,
      category: "knowledge",
      suggestedQuestions: lang === "ar"
        ? ["ما هي المشاريع الأخرى المنفذة في أنظمة ERP؟", "ما هي خبراته في الباك إند؟", "كيف يمكنني طلب مشروع مماثل؟"]
        : ["What other ERP projects did he build?", "What is his backend experience?", "How can I request a similar project?"]
    };
  }

  // ─────────────────────────────────────────────────────────────
  // INTENT 4: Contact, Hiring, Pricing, Availability, WhatsApp, Phone, Email
  // ─────────────────────────────────────────────────────────────
  if (
    qNorm.includes("تواصل") || qNorm.includes("اتصال") || qNorm.includes("رقم") ||
    qNorm.includes("هاتف") || qNorm.includes("جوال") || qNorm.includes("واتساب") ||
    qNorm.includes("ايميل") || qNorm.includes("بريد") || qNorm.includes("تعاقد") ||
    qNorm.includes("توظيف") || qNorm.includes("استشاره") || qNorm.includes("حجز") ||
    qLower.includes("contact") || qLower.includes("hire") || qLower.includes("whatsapp") ||
    qLower.includes("email") || qLower.includes("phone") || qNorm.includes("متاح")
  ) {
    const isAvail = site.profile.isAvailable;
    return {
      reply: lang === "ar"
        ? `يسعد المهندس **محمد الجزار** بالتواصل والتعاون معكم! المهندس **${isAvail ? "متاح حالياً للتعاقد والمشاريع والاستشارات التقنية ✓" : "يرحب باستقبال استفسارات المشاريع"}**:\n\n• **واتساب وهاتف مباشر:** [${site.profile.phone}](${site.profile.whatsappLink})\n• **البريد الإلكتروني:** [${site.profile.email}](mailto:${site.profile.email})\n• **لينكد إن (LinkedIn):** [ملف LinkedIn الرسمي](${site.profile.linkedin})\n• **جيت هاب (GitHub):** [مستودعات المشاريع](${site.profile.github})\n• **بيهانس (Behance):** [معرض التصاميم](${site.profile.behance})\n\nكما يمكنك إرسال رسالتك مباشرة من خلال نموذج [صفحة التواصل](/ar/contact).`
        : `Eng. **Mohammed Aljazzar** welcomes collaboration and business opportunities! Currently **${isAvail ? "Available for contracts & consultations ✓" : "Accepting select inquiries"}**:\n\n• **Direct WhatsApp & Phone:** [${site.profile.phone}](${site.profile.whatsappLink})\n• **Email Address:** [${site.profile.email}](mailto:${site.profile.email})\n• **LinkedIn:** [Official Profile](${site.profile.linkedin})\n• **GitHub:** [Code Repositories](${site.profile.github})\n• **Behance:** [Design Portfolio](${site.profile.behance})\n\nYou can also submit an inquiry directly via the [Contact Page](/en/contact).`,
      category: "contact",
      suggestedQuestions: lang === "ar"
        ? ["ما هي مجالات خبرته التقنية؟", "ما هي أبرز المشاريع المنفذة؟", "هل يقدم دورات وورش عمل؟"]
        : ["What are his main expertise areas?", "What are his top projects?", "Does he provide training?"]
    };
  }

  // ─────────────────────────────────────────────────────────────
  // INTENT 5: Work Experience & Career Track (Pidea, Aoun, iSmart, Freelance, SkillUp)
  // ─────────────────────────────────────────────────────────────
  if (
    qLower.includes("خبرة") || qLower.includes("خبرات") || qLower.includes("مسار") ||
    qLower.includes("مهني") || qLower.includes("شركات") || qLower.includes("وظيفة") ||
    qLower.includes("وظائف") || qLower.includes("عون") || qLower.includes("aoun") ||
    qLower.includes("ismart") || qLower.includes("experience") || qLower.includes("career") ||
    qLower.includes("عمل سابق") || qLower.includes("تاريخ وظيفي")
  ) {
    const expList = site.experiences.slice(0, 6);
    const expSummaryAr = expList.map((e: any, idx: number) => 
      `${idx + 1}. **${e.roleAr}** في *${e.companyAr}* (${e.startDateAr || e.startDate} – ${e.endDateAr || e.endDate})${e.isCurrent ? " [على رأس العمل حالياً]" : ""}\n   • ${e.highlightsAr?.[0] || ""}`
    ).join("\n");

    const expSummaryEn = expList.map((e: any, idx: number) => 
      `${idx + 1}. **${e.roleEn}** at *${e.companyEn}* (${e.startDateEn || e.startDate} – ${e.endDateEn || e.endDate})${e.isCurrent ? " [Current]" : ""}\n   • ${e.highlightsEn?.[0] || ""}`
    ).join("\n");

    return {
      reply: lang === "ar"
        ? `يمتلك المهندس **محمد الجزار** مساراً مهنياً حافلاً وموثقاً بخبرة **${site.profile.experienceYears} سنوات**:\n\n${expSummaryAr}\n\nيمكنك مراجعة كافة المحطات المهنية والتقنيات في صفحة [الخبرات والمسار المهني](/ar/experience).`
        : `Eng. **Mohammed Aljazzar** possesses a solid **${site.profile.experienceYears}-year track record**:\n\n${expSummaryEn}\n\nReview the complete career journey on the [Experience page](/en/experience).`,
      category: "knowledge",
      suggestedQuestions: lang === "ar"
        ? ["ما هي خبراته في أودو Odoo؟", "ما هي أبرز المشاريع التي قادها؟", "طرق التواصل والتعاقد"]
        : ["What is his Odoo & ERP expertise?", "What projects did he lead?", "Contact options"]
    };
  }

  // ─────────────────────────────────────────────────────────────
  // INTENT 6: Odoo & ERP Expertise & Frappe
  // ─────────────────────────────────────────────────────────────
  if (
    qLower.includes("odoo") || qLower.includes("أودو") || qLower.includes("اودو") ||
    qLower.includes("erp") || qLower.includes("frappe") || qLower.includes("فارب") ||
    qLower.includes("فرايب") || qLower.includes("erpnext") || qLower.includes("أتمتة") ||
    qLower.includes("اتمتة") || qLower.includes("انظمة") || qLower.includes("أنظمة") ||
    qLower.includes("doctypes") || qLower.includes("workflow") || qLower.includes("print formats")
  ) {
    return {
      reply: lang === "ar"
        ? `يتمتع المهندس محمد بخبرة هندسية متقدمة تمتد لـ **${site.profile.experienceYears} سنوات** في بناء وتخصيص أنظمة الـ ERP وأتمتة مسارات العمل:\n\n1. **شهادة Odoo Certified الرسمية:** حاصل على الاعتماد الرسمي من شركة **Odoo S.A. في بلجيكا**، وخبير في تطوير الموديولات البرمجية المخصصة (Custom Modules) وتعديل نماذج الحسابات، المبيعات، المخازن والمشتريات.\n2. **ERPNext & Frappe Framework:** بناء تطبيقات مخصصة من الصفر (Custom DocTypes, Server & Client Scripts, Scheduled Workflows, Advanced Jinja2 Print Formats).\n3. **الأتمتة الشاملة والربط (Integrations):** ربط أنظمة الـ ERP بواجهات APIs خارجية وقواعد بيانات PostgreSQL وMariaDB لتسريع زمن الإنجاز وتفادي الأخطاء البشرية.`
        : `Eng. Mohammed has **${site.profile.experienceYears} years** of hands-on expertise in ERP architecture and enterprise workflow automation:\n\n1. **Officially Certified Odoo Developer:** Certified by **Odoo S.A. (Belgium)** with deep competence in custom module architecture, sales, inventory, and accounting synchronization.\n2. **ERPNext & Frappe Framework:** Architecting custom DocTypes, Python server hooks, automated multi-tier workflows, and complex Jinja2 print formats.\n3. **API Integrations:** Connecting ERP engines to third-party portals and relational databases (PostgreSQL & MariaDB).`,
      category: "knowledge",
      suggestedQuestions: lang === "ar"
        ? ["أخبرني عن مشروع Smart Service Management", "ما هي خبراته في الباك إند؟", "كيف يمكنني التواصل معه؟"]
        : ["Tell me about Smart Service Management project", "What is his backend experience?", "How to contact him?"]
    };
  }

  // ─────────────────────────────────────────────────────────────
  // INTENT 7: Training, Courses, Workshops, Sadeem, Pidea, Forsa Plus, Siraj, SkillUp
  // ─────────────────────────────────────────────────────────────
  if (
    qLower.includes("تدريب") || qLower.includes("دورة") || qLower.includes("دورات") ||
    qLower.includes("ورشة") || qLower.includes("ورش") || qLower.includes("بيديا") ||
    qLower.includes("سديم") || qLower.includes("فرصة") || qLower.includes("سراج") ||
    qLower.includes("سكيل") || qLower.includes("skillup") || qLower.includes("تدريبية") ||
    qLower.includes("icdl") || qLower.includes("ذكاء اصطناعي") || qLower.includes("سيرة ذاتية") ||
    qLower.includes("ats") || qLower.includes("training") || qLower.includes("workshop") ||
    qLower.includes("course") || qLower.includes("مدرب") || qLower.includes("ساعات") ||
    qLower.includes("متدرب")
  ) {
    const totalTrainees = site.profile.stats.traineesCount;
    const displayTrainees = totalTrainees > 0 ? `+${totalTrainees}` : "+650";

    const partnersTextAr = site.partners.slice(0, 5).map((pt: any) => `• **${pt.nameAr}:** ${pt.roleAr || pt.descriptionAr || "شريك تدريبي معتمد"}`).join("\n");
    const partnersTextEn = site.partners.slice(0, 5).map((pt: any) => `• **${pt.nameEn}:** ${pt.roleEn || pt.descriptionEn || "Accredited Training Partner"}`).join("\n");

    const programsListAr = site.trainingPrograms.slice(0, 4).map((p: any) => `• دورة **${p.titleAr}** (${p.organizationAr} - ${p.totalHours} ساعة - ${p.traineesCount} متدرب).`).join("\n");
    const workshopsListAr = site.workshops.slice(0, 4).map((w: any) => `• ورشة **${w.titleAr}** (${w.organizationAr} - ${w.beneficiariesCount || w.beneficiaries || 30} مستفيد).`).join("\n");

    return {
      reply: lang === "ar"
        ? `المهندس **محمد الجزار** مدرب ومحاضر تقني معتمد درب أكثر من **${displayTrainees} متدرباً** وقدم أكثر من **${site.profile.stats.trainingHours} ساعة تدريبية** عملية:\n\n**أبرز الشركاء والمؤسسات التدريبية:**\n${partnersTextAr}\n\n**نماذج من البرامج التدريبية المنفذة:**\n${programsListAr}\n\n**نماذج من ورش العمل التخصصية:**\n${workshopsListAr}\n\nللاطلاع على جميع الدورات وألبوم الصور يمكنكم زيارة [صفحة التدريب والورش](/ar/training).`
        : `Eng. **Mohammed Aljazzar** is an accredited technical instructor with **${displayTrainees} trainees** and **${site.profile.stats.trainingHours}+ hours** of project-based delivery:\n\n**Training Partners:**\n${partnersTextEn}\n\nExplore all programs and the photo gallery on the [Training page](/en/training).`,
      category: "knowledge",
      suggestedQuestions: lang === "ar"
        ? ["هل يمكن تنظيم ورشة عمل لفريقي؟", "كيف أتواصل بخصوص دورة تدريبية؟", "ما هي المهارات التقنية التي يدرب عليها؟"]
        : ["Can I organize a workshop for my team?", "How to contact regarding training?", "What are his main teaching subjects?"]
    };
  }

  // ─────────────────────────────────────────────────────────────
  // INTENT 8: Projects & Portfolio Showcase
  // ─────────────────────────────────────────────────────────────
  if (
    qLower.includes("مشاريع") || qLower.includes("مشروع") || qLower.includes("اعمال") ||
    qLower.includes("أعمال") || qLower.includes("معرض") || qLower.includes("projects") ||
    qLower.includes("portfolio") || qLower.includes("دراسة حالة")
  ) {
    const projectHighlightsAr = site.projects.slice(0, 5).map((p: any, idx: number) => 
      `${idx + 1}. **[${p.titleAr}](/ar/projects/${p.slug || p.id})**: ${p.summaryAr || ""}\n   *(التقنيات: ${Array.isArray(p.techStack) ? p.techStack.join(", ") : p.techStack})*`
    ).join("\n");

    const projectHighlightsEn = site.projects.slice(0, 5).map((p: any, idx: number) => 
      `${idx + 1}. **[${p.titleEn}](/en/projects/${p.slug || p.id})**: ${p.summaryEn || ""}\n   *(Tech: ${Array.isArray(p.techStack) ? p.techStack.join(", ") : p.techStack})*`
    ).join("\n");

    return {
      reply: lang === "ar"
        ? `أنجز المهندس محمد أكثر من **${site.projects.length} مشروعاً برمجياً متقدماً**، تتضمن دراسات حالة معمارية كاملة:\n\n${projectHighlightsAr}\n\nيمكنك زيارة صفحة [المشاريع ودراسات الحالة](/ar/projects) للاطلاع على تفاصيل كل نظام وروابط المعاينة المباشرة وGitHub.`
        : `Eng. Mohammed has delivered over **${site.projects.length}+ production-ready systems** with full case studies:\n\n${projectHighlightsEn}\n\nExplore them all on the [Projects page](/en/projects).`,
      category: "knowledge",
      suggestedQuestions: lang === "ar"
        ? ["ما هي تفاصيل نظام Smart Service Management؟", "كيف يمكنني طلب مشروع برمجي؟", "طرق التواصل السريع"]
        : ["Details on Smart Service Management?", "How to request a new project?", "Contact options"]
    };
  }

  // ─────────────────────────────────────────────────────────────
  // INTENT 9: Technical Skills, Stack, Python, Django, React, Next, Figma
  // ─────────────────────────────────────────────────────────────
  if (
    qLower.includes("مهارات") || qLower.includes("تقنيات") || qLower.includes("تكنولوجيا") ||
    qLower.includes("بايثون") || qLower.includes("python") || qLower.includes("django") ||
    qLower.includes("react") || qLower.includes("next") || qLower.includes("figma") ||
    qLower.includes("ux") || qLower.includes("ui") || qLower.includes("فرونت") ||
    qLower.includes("باك") || qLower.includes("skills") || qLower.includes("stack") ||
    qLower.includes("typescript") || qLower.includes("tailwind") || qLower.includes("docker") ||
    qLower.includes("postgresql")
  ) {
    return {
      reply: lang === "ar"
        ? `يجمع المهندس محمد بين أربعة ركائز تقنية متكاملة (Full-Stack Engineering & Design):\n\n1. **أنظمة ERP:** Odoo (معتمد رسمياً من Odoo S.A.)، ERPNext، Frappe Framework، وتخصيص DocTypes وWorkflows وأتمتة الفواتير.\n2. **الباك إند (Backend):** Python، Django، Django REST Framework، قواعد بيانات PostgreSQL وMariaDB، Redis، Docker، Linux وNginx.\n3. **الفرونت إند (Frontend):** React.js، Next.js (App Router)، TypeScript، Tailwind CSS، مع دعم ثنائي الاتجاه فائق السلاسة للعربية والإنجليزية (RTL/LTR).\n4. **تصميم واجهات وتجربة المستخدم (UI/UX):** Figma، أبحاث المستخدمين، Wireframing، النماذج التفاعلية (Prototypes)، وتأسيس أنظمة التصميم (Design Systems).`
        : `Eng. Mohammed brings together a complete Full-Stack & UI/UX engineering skillset:\n\n1. **ERP Systems:** Certified Odoo Developer, Frappe Framework, ERPNext customization.\n2. **Backend Engineering:** Python, Django, DRF, PostgreSQL, MariaDB, Redis, Docker, Linux/Nginx.\n3. **Frontend Engineering:** React.js, Next.js, TypeScript, Tailwind CSS, Bi-directional RTL/LTR.\n4. **UI/UX Design:** Figma, Interactive Prototyping, User Research, and Enterprise Design Systems.`,
      category: "knowledge",
      suggestedQuestions: lang === "ar"
        ? ["ما هي أبرز مشاريعه؟", "كيف أحمل سيرته الذاتية (CV)؟", "أرقام التواصل والواتساب"]
        : ["What are his top projects?", "How to download his CV?", "Contact & WhatsApp info"]
    };
  }

  // ─────────────────────────────────────────────────────────────
  // INTENT 10: CV / Resume Download
  // ─────────────────────────────────────────────────────────────
  if (
    qLower.includes("cv") || qLower.includes("سيرة") || qLower.includes("سيرة ذاتية") ||
    qLower.includes("resume") || qLower.includes("تحميل") || qLower.includes("ملف")
  ) {
    return {
      reply: lang === "ar"
        ? `يمكنك تحميل السيرة الذاتية الرسمية والمحدثة للمهندس **محمد الجزار** بصيغة PDF مباشرة:\n\n• **[تحميل السيرة الذاتية (باللغة العربية) - PDF](${site.profile.cvUrlAr})**\n• **[Download Resume (English Version) - PDF](${site.profile.cvUrlEn})**\n\nكما يمكنك مراجعة ملخص المسار المهني والشهادات عبر صفحة [عن المهندس](/ar/about).`
        : `You can directly download the updated resume of Eng. **Mohammed Aljazzar** in PDF format:\n\n• **[Download Resume (English) - PDF](${site.profile.cvUrlEn})**\n• **[Download Resume (Arabic) - PDF](${site.profile.cvUrlAr})**\n\nYou can also explore the complete biography on the [About page](/en/about).`,
      category: "knowledge",
      suggestedQuestions: lang === "ar"
        ? ["ما هي أهم خبراته؟", "ما هي شهاداته المعتمدة؟", "كيف يمكنني التواصل معه؟"]
        : ["What is his main experience?", "What certifications does he hold?", "How to schedule a call?"]
    };
  }

  // ─────────────────────────────────────────────────────────────
  // INTENT 11: Who is Mohammed? / Bio / About (Specific Queries)
  // ─────────────────────────────────────────────────────────────
  if (
    qLower.includes("من انت") || qLower.includes("من هو") || qLower.includes("نبذة") ||
    qLower.includes("عرفني") || qLower.includes("who is") || qLower.includes("about") ||
    qLower.includes("أخبرني عن محمد") || qLower.includes("معلومات عن محمد") ||
    query === "محمد" || query === "الجزار" || query === "محمد الجزار"
  ) {
    return {
      reply: lang === "ar"
        ? `**محمد الجزار** هو مهندس برمجيات Full-Stack ومطور أنظمة ERP معتمد رسمياً من شركة Odoo S.A. العالمية، ومصمم واجهات وتجربة مستخدم UI/UX، ومدرب تقني بخبرة **${site.profile.experienceYears} سنوات**:\n\n• **أنظمة ERP:** متخصص في بناء وتطوير أنظمة الأعمال المؤتمتة باستخدام Odoo وERPNext وFrappe.\n• **تطوير الويب الكامل:** مهندس Full-Stack متمكن بـ Python/Django في الباك إند وNext.js/React/TypeScript في الفرونت إند.\n• **تصميم المنتجات:** مصمم واجهات عبر Figma مع تأسيس Design Systems متكاملة.\n• **التدريب والتمكين:** درّب أكثر من ${site.profile.stats.traineesCount} متدرب وقدم أكثر من ${site.profile.stats.trainingHours} ساعة تدريبية في أكاديمية بيديا، مركز سديم، فرصة بلس، وسراج.\n• **الموقع والعمل:** مقيم في فلسطين ومتاح للمشاريع والتعاقدات عن بُعد حول العالم.`
        : `**Mohammed Aljazzar** is a Full-Stack Software Engineer, Officially Certified Odoo Developer, UI/UX Designer, and Technical Trainer with **${site.profile.experienceYears} years** of industry experience:\n\n• Specialized in enterprise business automation with Odoo and Frappe/ERPNext.\n• Full-Stack developer proficient in Python/Django backend and Next.js/React frontend.\n• UI/UX Designer building design systems with Figma.\n• Trained ${site.profile.stats.traineesCount}+ professionals across Pidea, Sadeem Center, Forsa Plus, and Al-Siraj.\n• Based in Palestine and available for remote contracts worldwide.`,
      category: "knowledge",
      suggestedQuestions: lang === "ar"
        ? ["ما هي حلول الـ ERP التي يقدمها؟", "ما هي أبرز مشاريعه؟", "طرق التواصل والواتساب"]
        : ["What ERP solutions does he offer?", "What are his top projects?", "Contact info"]
    };
  }

  // ─────────────────────────────────────────────────────────────
  // DEFAULT / FALLBACK RESPONSE (Smart General Context Handler)
  // ─────────────────────────────────────────────────────────────
  return {
    reply: lang === "ar"
      ? `أهلاً بك! أنا **المساعد الذكي** لموقع المهندس **محمد الجزار**. يمكنني تزويدك بكافة المعلومات الدقيقة عن:\n\n1. **أنظمة ERP:** تطوير وتخصيص Odoo (معتمد رسمياً) وERPNext / Frappe والأتمتة.\n2. **تطوير الويب:** مشاريع وتطبيقات Full-Stack بـ Python/Django وNext.js/TypeScript.\n3. **تصميم UI/UX:** بناء تجارب الاستخدام والأنظمة البصرية بـ Figma.\n4. **الخبرات والمسار المهني:** إدارة وتأسيس Pidea والعمل مع عون للاستشارات وiSmart ومشاريع الفريلانس.\n5. **التعليم والشهادات:** بكالوريوس هندسة البرمجيات والذكاء الاصطناعي وشهادة Odoo الرسمية.\n6. **التدريب والورش:** دورات ICDL، أدوات الذكاء الاصطناعي، والورش المتخصصة في سديم وبيديا (+${site.profile.stats.traineesCount} متدرب).\n7. **التواصل والتعاقد:** هاتف وواتساب [${site.profile.phone}](${site.profile.whatsappLink}) أو البريد [${site.profile.email}](mailto:${site.profile.email}).\n\nعن ماذا تود الاستفسار بالتحديد؟`
      : `Welcome! I am the **AI Portfolio Assistant** for Eng. **Mohammed Aljazzar**. I can assist you with:\n\n1. **ERP Engineering:** Certified Odoo development and Frappe / ERPNext workflows.\n2. **Web Development:** Full-Stack web apps with Python, Django, React, and Next.js.\n3. **UI/UX Design:** User research and interactive prototyping in Figma.\n4. **Career Track:** Leadership at Pidea, engineering at Aoun Tech & iSmart, and global freelancing.\n5. **Education & Certs:** B.Sc. in Software Engineering & AI, official Odoo S.A. Certification.\n6. **Technical Training:** Workshops and bootcamps at Pidea, Sadeem Center, Forsa Plus (${site.profile.stats.traineesCount}+ trainees).\n7. **Direct Contact:** WhatsApp & phone at [${site.profile.phone}](${site.profile.whatsappLink}) or email [${site.profile.email}](mailto:${site.profile.email}).\n\nWhat would you like to know more about?`,
    category: "fallback",
    suggestedQuestions: lang === "ar"
      ? ["ما هي خبراته في أودو Odoo؟", "أخبرني عن مشاريعه في ERP وتطوير الويب", "كيف يمكنني التواصل مع المهندس؟"]
      : ["What is his Odoo experience?", "Tell me about his ERP & Web projects", "How can I contact Mohammed?"]
  };
}
