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

export function retrieveRelevantContext(query: string, lang: "ar" | "en" = "ar"): RetrievedContext {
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
