/**
 * Contextual Knowledge Retrieval & Multi-Intent Semantic Matcher
 * for Mohammed Aljazzar Portfolio
 * 
 * Provides targeted, verified facts without stuffing the model context
 * with unnecessary noise, ensuring fast responses and zero hallucination.
 */

import { getLiveSiteData } from "./knowledgeBase";

export interface RetrievedContext {
  summary: string;
  relevantLinks: { label: string; url: string }[];
  detectedIntent: "education" | "certifications" | "project_specific" | "projects_general" | "career" | "erp" | "backend" | "frontend" | "uiux" | "training" | "contact" | "general";
}

function retrieveLegacyContext(query: string, lang: "ar" | "en" = "ar"): RetrievedContext {
  const site = getLiveSiteData();
  const q = query.toLowerCase();

  // Helper normalizer
  const qClean = query
    .replace(/[أإآءئؤ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .toLowerCase();

  const isAr = lang === "ar";

  // 1. Education Intent
  if (qClean.includes("تعليم") || qClean.includes("جامع") || qClean.includes("بكالوريوس") || qClean.includes("درس") || qClean.includes("معدل") || q.includes("bachelor") || q.includes("university") || q.includes("education")) {
    const edu = site.education[0];
    return {
      detectedIntent: "education",
      summary: isAr
        ? `المؤهل الأكاديمي: ${edu.degreeAr} من ${edu.institutionAr} (${edu.period}). التقدير: ${edu.gradeAr}. التخصص: ${edu.fieldAr}. التفاصيل: ${edu.detailsAr}.`
        : `Academic Degree: ${edu.degreeEn} from ${edu.institutionEn} (${edu.period}). Grade: ${edu.gradeEn}. Details: ${edu.detailsEn}.`,
      relevantLinks: [
        { label: isAr ? "صفحة السيرة الذاتية وعن المهندس" : "About Eng. Mohammed", url: `/${lang}/about` }
      ]
    };
  }

  // 2. Specific Project lookup
  const foundProj = site.projects.find((p: any) => {
    return (
      (p.id && q.includes(p.id.toLowerCase())) ||
      (p.slug && q.includes(p.slug.toLowerCase())) ||
      (p.titleAr && qClean.includes(p.titleAr.split(" ")[0].replace(/[أإآ]/g, "ا"))) ||
      (p.titleEn && q.includes(p.titleEn.toLowerCase().split(" ")[0]))
    );
  });

  if (foundProj) {
    const tech = Array.isArray(foundProj.techStack) ? foundProj.techStack.join(", ") : foundProj.techStack;
    const feats = isAr
      ? (foundProj.keyFeaturesAr || []).slice(0, 3).join(" | ")
      : (foundProj.keyFeaturesEn || []).slice(0, 3).join(" | ");

    return {
      detectedIntent: "project_specific",
      summary: isAr
        ? `مشروع "${foundProj.titleAr}": الدور: ${foundProj.roleAr}. النوع: ${foundProj.projectTypeAr || foundProj.category}. نبذة: ${foundProj.summaryAr}. التقنيات: ${tech}. أبرز المميزات: ${feats}.${foundProj.githubUrl ? ` GitHub: ${foundProj.githubUrl}` : ""}${foundProj.liveDemoUrl ? ` معاينة: ${foundProj.liveDemoUrl}` : ""}`
        : `Project "${foundProj.titleEn}": Role: ${foundProj.roleEn}. Category: ${foundProj.projectTypeEn || foundProj.category}. Summary: ${foundProj.summaryEn}. Tech Stack: ${tech}. Highlights: ${feats}.${foundProj.githubUrl ? ` GitHub: ${foundProj.githubUrl}` : ""}${foundProj.liveDemoUrl ? ` Live Demo: ${foundProj.liveDemoUrl}` : ""}`,
      relevantLinks: [
        { label: isAr ? `دراسة حالة ${foundProj.titleAr}` : `Case Study: ${foundProj.titleEn}`, url: `/${lang}/projects/${foundProj.slug || foundProj.id}` }
      ]
    };
  }

  // 3. Certifications
  if (qClean.includes("شهادات") || qClean.includes("شهاده") || qClean.includes("اعتماد") || qClean.includes("معتمد") || q.includes("cert") || q.includes("tot")) {
    const certsStr = site.certifications.slice(0, 5).map((c: any) => isAr ? `• ${c.titleAr} (${c.issuerAr})` : `• ${c.titleEn} (${c.issuerEn})`).join("\n");
    return {
      detectedIntent: "certifications",
      summary: isAr
        ? `الشهادات والاعتمادات الرسمية:\n${certsStr}\n(بما فيها شهادة Odoo Certified الرسمية من بلجيكا، دبلومة GSG، شهادة TOT الدولية).`
        : `Verified Professional Certifications:\n${certsStr}\n(Including Official Odoo S.A. Certified Developer, GSG Diploma, International TOT).`,
      relevantLinks: [
        { label: isAr ? "قسم الشهادات المعتمدة" : "Verified Certifications", url: `/${lang}/about` }
      ]
    };
  }

  // 4. Contact & Availability
  if (qClean.includes("تواصل") || qClean.includes("اتصال") || qClean.includes("واتساب") || qClean.includes("ايميل") || qClean.includes("رقم") || qClean.includes("هاتف") || qClean.includes("تعاقد") || qClean.includes("توظيف") || qClean.includes("متاح") || q.includes("contact") || q.includes("hire") || q.includes("email")) {
    return {
      detectedIntent: "contact",
      summary: isAr
        ? `بيانات التواصل الرسمية: هاتف وواتساب: ${site.profile.phone}، البريد: ${site.profile.email}، الحالة: ${site.profile.isAvailable ? "متاح حالياً للمشاريع والتعاقدات عن بُعد عالمياً" : "متاح للاستفسارات الاستشارية"}. روابط المنصات: لينكد إن: ${site.profile.linkedin}، جيت هاب: ${site.profile.github}.`
        : `Official Contact Details: Phone & WhatsApp: ${site.profile.phone}, Email: ${site.profile.email}, Status: Available for remote contracts globally. Platforms: LinkedIn: ${site.profile.linkedin}, GitHub: ${site.profile.github}.`,
      relevantLinks: [
        { label: isAr ? "صفحة التواصل المباشر" : "Contact Page", url: `/${lang}/contact` },
        { label: "WhatsApp", url: site.profile.whatsappLink }
      ]
    };
  }

  // 5. Training, Workshops, Partnerships
  if (qClean.includes("تدريب") || qClean.includes("دوره") || qClean.includes("ورشه") || qClean.includes("سديم") || qClean.includes("بيديا") || qClean.includes("متدرب") || qClean.includes("ساعات") || q.includes("training") || q.includes("workshop")) {
    const stats = site.profile.stats;
    const partners = site.partners.slice(0, 4).map((pt: any) => pt.nameAr).join("، ");
    return {
      detectedIntent: "training",
      summary: isAr
        ? `مجال التدريب التقني: درب المهندس محمد أكثر من +${stats.traineesCount} متدرب، وقدم أكثر من +${stats.trainingHours} ساعة تدريبية، شملت دورات ICDL، أدوات الذكاء الاصطناعي، ومسارات البرمجة بالتعاون مع شركاء معتمدين (${partners}).`
        : `Technical Training: Eng. Mohammed has instructed over +${stats.traineesCount} trainees across +${stats.trainingHours} practical training hours, covering ICDL, modern AI tools, and full-stack modules.`,
      relevantLinks: [
        { label: isAr ? "صفحة التدريب والورش" : "Training & Workshops", url: `/${lang}/training` }
      ]
    };
  }

  // 6. Experience & Career
  if (qClean.includes("خبر") || qClean.includes("مسار") || qClean.includes("عون") || qClean.includes("ismart") || qClean.includes("وظي") || q.includes("experience") || q.includes("career")) {
    const expOverview = site.experiences.slice(0, 4).map((e: any) => isAr ? `• ${e.roleAr} في ${e.companyAr}` : `• ${e.roleEn} at ${e.companyEn}`).join("\n");
    return {
      detectedIntent: "career",
      summary: isAr
        ? `المسار المهني (+5 سنوات خبرة):\n${expOverview}\nيشمل قيادة وتأسيس Pidea، العمل على أنظمة Frappe/ERPNext مع عون للاستشارات بقطر، وتطوير أودو مع iSmart، والعمل الحر الدولي بتقييم 100%.`
        : `Career Track (5+ years):\n${expOverview}\nIncludes founding Pidea Digital Solutions, ERPNext engineering with Aoun Tech, certified Odoo development, and freelance delivery.`,
      relevantLinks: [
        { label: isAr ? "صفحة المسار المهني والخبرات" : "Career & Experience", url: `/${lang}/experience` }
      ]
    };
  }

  // 7. General Portfolio Overview
  return {
    detectedIntent: "general",
    summary: isAr
      ? `المهندس محمد الجزار: مهندس برمجيات Full-Stack ومطور أنظمة ERP معتمد من Odoo S.A. ومصمم UI/UX ومدرب تقني بخبرة 5 سنوات. أتم 18+ مشروعاً برمجياً ودرب +650 متدرباً.`
      : `Eng. Mohammed Aljazzar: Full-Stack Engineer, Officially Certified Odoo Developer, UI/UX Designer, and Technical Instructor with 5 years experience, 18+ enterprise projects, and 650+ trainees.`,
    relevantLinks: [
      { label: isAr ? "معرض المشاريع ودراسات الحالة" : "Projects Showcase", url: `/${lang}/projects` },
      { label: isAr ? "عن المهندس والسيرة الذاتية" : "About & Resume", url: `/${lang}/about` },
      { label: isAr ? "التواصل والتعاقد" : "Contact & Hire", url: `/${lang}/contact` }
    ]
  };
}

/** A compact semantic index over every public collection rendered on the site. */
type PublicRecord = {
  intent: RetrievedContext["detectedIntent"];
  title: string;
  body: string;
  keywords: string;
  link: { label: string; url: string };
};

const COMMON_TERMS = new Set(["ما", "ماذا", "من", "عن", "في", "هل", "هو", "هي", "الى", "إلى", "على", "مع", "كيف", "كم", "اي", "أي", "كل", "the", "and", "for", "with", "what", "who", "how", "about"]);

function normalizePublicText(value: unknown) {
  return String(value ?? "")
    .replace(/[أإآءئؤ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\u064B-\u065F]/g, "")
    .replace(/[^\p{L}\p{N}+.#/-]+/gu, " ")
    .toLowerCase()
    .trim();
}

function publicTerms(value: string) {
  const terms = normalizePublicText(value).split(/\s+/).filter((term) => term.length > 1 && !COMMON_TERMS.has(term));
  return [...new Set(terms.flatMap((term) => term.startsWith("ال") && term.length > 4 ? [term, term.slice(2)] : [term]))];
}

function publicValue(item: any, field: string, isAr: boolean) {
  return item?.[`${field}${isAr ? "Ar" : "En"}`] || item?.[field] || "";
}

function publicList(value: unknown, max = 5) {
  return Array.isArray(value) ? value.filter(Boolean).slice(0, max).join(" | ") : "";
}

function inferPublicIntent(query: string): RetrievedContext["detectedIntent"] {
  const q = normalizePublicText(query);
  if (/(تواصل|اتصال|واتساب|ايميل|بريد|هاتف|رقم|contact|email|phone|whatsapp|hire|available)/.test(q)) return "contact";
  if (/(جامع|بكالوريوس|دراسه|تعليم|معدل|education|university|bachelor|degree|gpa)/.test(q)) return "education";
  if (/(شهاد|اعتماد|معتمد|certif|credential|tot)/.test(q)) return "certifications";
  if (/(تدريب|دوره|دورات|برنامج|ورشه|ورش|متدرب|اكاديم|training|course|program|workshop|trainee)/.test(q)) return "training";
  if (/(اودو|odoo|erpnext|frappe|erp|workflow|doctype)/.test(q)) return "erp";
  if (/(بايثون|django|api|backend|postgres|mysql|redis|docker|خلفي)/.test(q)) return "backend";
  if (/(react|next|typescript|tailwind|frontend|واجهات امامي|front end)/.test(q)) return "frontend";
  if (/(figma|ui ux|ui\/ux|تصميم|wireframe|prototype)/.test(q)) return "uiux";
  if (/(خبره|وظيف|مسار|شركه|career|experience|worked|role|company)/.test(q)) return "career";
  if (/(مشروع|مشاريع|project|portfolio|case study)/.test(q)) return "projects_general";
  return "general";
}

function buildPublicRecords(site: ReturnType<typeof getLiveSiteData>, lang: "ar" | "en"): PublicRecord[] {
  const isAr = lang === "ar";
  const label = (ar: string, en: string) => isAr ? ar : en;
  const records: PublicRecord[] = [];
  const add = (intent: PublicRecord["intent"], title: string, body: string, keywords: string, url: string, linkLabel: string) =>
    records.push({ intent, title, body, keywords, link: { label: linkLabel, url } });

  add("general", label("نبذة مهنية", "Professional profile"), isAr
    ? `${site.profile.nameAr} — ${site.profile.titleAr}. ${site.profile.bioAr} الخبرة: ${site.profile.experienceYears} سنوات. ${site.profile.locationAr}.`
    : `${site.profile.nameEn} — ${site.profile.titleEn}. ${site.profile.bioEn} Experience: ${site.profile.experienceYears} years. ${site.profile.locationEn}.`, "profile about services expertise", `/${lang}/about`, label("عن المهندس", "About"));
  add("contact", label("التواصل والتوفر", "Contact and availability"), isAr
    ? `الحالة: ${site.profile.isAvailable ? "متاح للمشاريع والتعاقد عن بُعد" : "متاح للاستفسارات"}. الهاتف وواتساب: ${site.profile.phone}. البريد: ${site.profile.email}.`
    : `Status: ${site.profile.isAvailable ? "Available for projects and remote contracts" : "Available for inquiries"}. Phone and WhatsApp: ${site.profile.phone}. Email: ${site.profile.email}.`, "contact hire whatsapp email phone available", `/${lang}/contact`, label("التواصل", "Contact"));

  for (const pillar of site.pillars || []) {
    const intent = pillar.number === "01" ? "erp" : pillar.number === "02" ? "backend" : pillar.number === "03" ? "frontend" : "uiux";
    add(intent, publicValue(pillar, "title", isAr), `${publicValue(pillar, "description", isAr)} التقنيات: ${publicList(pillar.technologies, 20)}.`, `${publicValue(pillar, "subtitle", isAr)} ${publicList(pillar.technologies, 20)}`, `/${lang}/about`, label("المهارات", "Skills"));
  }
  for (const [group, skills] of Object.entries(site.skills || {})) {
    const intent = group === "erp" ? "erp" : group === "backend" ? "backend" : group === "frontend" ? "frontend" : "uiux";
    const names = Array.isArray(skills) ? skills.map((skill: any) => publicValue(skill, "name", isAr)).filter(Boolean).join("، ") : "";
    add(intent, label(`مهارات ${group}`, `${group} skills`), isAr ? `المهارات المنشورة: ${names}.` : `Published skills: ${names}.`, names, `/${lang}/about`, label("المهارات", "Skills"));
  }
  for (const project of site.projects || []) {
    const title = publicValue(project, "title", isAr);
    const body = isAr
      ? `السنة: ${project.year || "غير مذكورة"}. الدور: ${publicValue(project, "role", true)}. العميل: ${publicValue(project, "client", true)}. النوع: ${publicValue(project, "projectType", true) || project.category || ""}. الملخص: ${publicValue(project, "summary", true)}. التحدي: ${publicValue(project, "challenge", true)}. الحل: ${publicValue(project, "solution", true)}. المميزات: ${publicList(project.keyFeaturesAr)}. المساهمة: ${publicList(project.myContributionsAr, 4)}. النتائج: ${publicList(project.outcomesAr, 4)}. التقنيات: ${publicList(project.techStack, 20)}.`
      : `Year: ${project.year || "Not stated"}. Role: ${publicValue(project, "role", false)}. Client: ${publicValue(project, "client", false)}. Type: ${publicValue(project, "projectType", false) || project.category || ""}. Summary: ${publicValue(project, "summary", false)}. Challenge: ${publicValue(project, "challenge", false)}. Solution: ${publicValue(project, "solution", false)}. Features: ${publicList(project.keyFeaturesEn)}. Contributions: ${publicList(project.myContributionsEn, 4)}. Outcomes: ${publicList(project.outcomesEn, 4)}. Tech: ${publicList(project.techStack, 20)}.`;
    add("project_specific", title, body, `${project.id || ""} ${project.slug || ""} ${publicValue(project, "client", isAr)} ${publicValue(project, "projectType", isAr)} ${publicList(project.techStack, 20)}`, `/${lang}/projects/${project.slug || project.id}`, title);
  }
  const projectNames = (site.projects || []).map((project: any) => publicValue(project, "title", isAr)).filter(Boolean).join("، ");
  add("projects_general", label("فهرس المشاريع", "Projects catalogue"), isAr ? `المشاريع المنشورة (${(site.projects || []).length}): ${projectNames}.` : `Published projects (${(site.projects || []).length}): ${projectNames}.`, projectNames, `/${lang}/projects`, label("جميع المشاريع", "All projects"));
  for (const experience of site.experiences || []) {
    const title = `${publicValue(experience, "role", isAr)} — ${publicValue(experience, "company", isAr)}`;
    add("career", title, `${title}. ${publicValue(experience, "period", isAr)}. ${publicValue(experience, "description", isAr)} الإنجازات: ${publicList(isAr ? experience.highlightsAr : experience.highlightsEn)}. التقنيات: ${publicList(experience.techStack, 20)}.`, `${publicValue(experience, "company", isAr)} ${publicValue(experience, "role", isAr)} ${publicList(experience.techStack, 20)}`, `/${lang}/experience`, label("المسار المهني", "Career"));
  }
  for (const item of [...(site.trainingPrograms || []), ...(site.workshops || [])]) {
    const program = "totalHours" in item;
    const title = publicValue(item, "title", isAr);
    const count = program ? item.traineesCount : item.beneficiariesCount;
    add("training", title, `${title}. ${publicValue(item, "organization", isAr)}. ${publicValue(item, "description", isAr)} ${label("الساعات", "Hours")}: ${item.totalHours || item.hours || "غير مذكور"}. ${label(program ? "المتدربون" : "المستفيدون", program ? "Trainees" : "Beneficiaries")}: ${count || "غير مذكور"}.`, program ? `${publicValue(item, "organization", isAr)} course courses training program دورة دورات تدريب برنامج` : `${publicValue(item, "organization", isAr)} workshop workshops training ورشة ورش تدريب`, `/${lang}/training`, label("التدريب والورش", "Training"));
  }
  for (const partner of site.partners || []) add("training", publicValue(partner, "name", isAr), `${publicValue(partner, "role", isAr)}. ${publicValue(partner, "description", isAr)}.`, `${publicValue(partner, "role", isAr)} partner شريك`, `/${lang}/training`, label("الشركاء", "Partners"));
  for (const item of site.education || []) add("education", publicValue(item, "degree", isAr), `${publicValue(item, "institution", isAr)}. ${publicValue(item, "period", isAr)}. ${publicValue(item, "grade", isAr)}. ${publicValue(item, "details", isAr)}.`, `${publicValue(item, "institution", isAr)} ${publicValue(item, "field", isAr)}`, `/${lang}/about`, label("التعليم", "Education"));
  for (const item of site.certifications || []) add("certifications", publicValue(item, "title", isAr), `${label("الجهة", "Issuer")}: ${publicValue(item, "issuer", isAr)}. ${label("التاريخ", "Date")}: ${publicValue(item, "date", isAr)}.`, `${publicValue(item, "issuer", isAr)} شهادة اعتماد certified`, `/${lang}/about`, label("الشهادات", "Certifications"));
  return records;
}

export function retrieveRelevantContext(query: string, lang: "ar" | "en" = "ar"): RetrievedContext {
  const intent = inferPublicIntent(query);
  const records = buildPublicRecords(getLiveSiteData(), lang);
  const normalizedQuery = normalizePublicText(query);
  const ranked = records.map((record) => {
    const searchable = normalizePublicText(`${record.title} ${record.body} ${record.keywords}`);
    let score = record.intent === intent ? 12 : 0;
    for (const term of publicTerms(query)) if (searchable.includes(term)) score += term.length > 4 ? 5 : 3;
    if (normalizedQuery.includes(normalizePublicText(record.title))) score += 30;
    return { record, score };
  }).filter(({ record, score }) => score > 0 || record.intent === intent).sort((a, b) => b.score - a.score);

  const maxRecords = intent === "training" ? 12 : intent === "projects_general" ? 10 : 6;
  const selected = ranked.slice(0, maxRecords).map(({ record }) => record);
  const usedUrls = new Set<string>();
  return {
    detectedIntent: intent,
    summary: selected.map((record) => `### ${record.title}\n${record.body}`).join("\n\n"),
    relevantLinks: selected.map((record) => record.link).filter((link) => !usedUrls.has(link.url) && Boolean(usedUrls.add(link.url))).slice(0, 5)
  };
}
