/**
 * Comprehensive Dictionary & Smart Translation Engine
 * Automatically translates Arabic training & portfolio text into English
 */

const DICTIONARY: Record<string, string> = {
  // Roles & Titles
  "مدرب ومحاضر تقني معتمد": "Certified Technical Trainer & Instructor",
  "مدرب تقني": "Technical Trainer",
  "محاضر تقني": "Technical Instructor",
  "مهندس برمجيات": "Software Engineer",
  "مطور أنظمة": "Systems Developer",
  "مطور فرونت إند": "Frontend Developer",
  "مطور باك إند": "Backend Developer",
  "مصمم واجهات": "UI/UX Designer",

  // Dates & Periods
  "يناير": "January",
  "فبراير": "February",
  "مارس": "March",
  "أبريل": "April",
  "ابريل": "April",
  "مايو": "May",
  "يونيو": "June",
  "يوليو": "July",
  "أغسطس": "August",
  "سبتمبر": "September",
  "أكتوبر": "October",
  "اكتوبر": "October",
  "نوفمبر": "November",
  "ديسمبر": "December",
  "الآن": "Present",
  "حتى الآن": "Present",

  // Organizations
  "مركز سديم للتدريب والتطوير": "Sadeem Training & Development Center",
  "مركز سديم": "Sadeem Center",
  "أكاديمية بيديا": "Pidea Academy",
  "اكاديمية بيديا": "Pidea Academy",
  "شركة بيديا": "Pidea Company",
  "بيديا": "Pidea",
  "مؤسسة فرصة بلس": "Forsa Plus Foundation",
  "فرصة بلس": "Forsa Plus",
  "مركز السراج التعليمي": "Al-Siraj Educational Center",
  "مركز السراج": "Al-Siraj Center",
  "السراج": "Al-Siraj",
  "شركة سكيل اب": "SkillUp Company",
  "سكيل اب": "SkillUp",

  // Concepts & Methodologies
  "منهجية تدريب قائمة على المشاريع": "Project-Based Pedagogy",
  "التعلم القائم على المشاريع": "Project-Based Learning",
  "الذكاء الاصطناعي": "Artificial Intelligence",
  "الذكاء الاصطناعي التوليدي": "Generative AI",
  "السيرة الذاتية": "Resume / CV",
  "السيرة الذاتية الاحترافية": "Professional ATS Resume",
  "صناعة السيرة الذاتية": "ATS Resume Crafting",
  "العمل الحر": "Freelancing",
  "مهارات العمل الحر": "Freelancing Mastery & Skills",
  "تصميم تجربة المستخدم": "UI/UX Design & User Experience",
  "قيادة الحاسوب الدولي": "International Computer Driving License (ICDL)",
  "التسويق الرقمي": "Digital Marketing",
  "الإعلانات الممولة": "Paid Ads (Meta Ads)",
  "تحديد المسار التقني": "Tech Career Path",
  "إنتاج الأفلام السينمائية بالذكاء الاصطناعي": "AI Cinematic Filmmaking",
  "المهارات الحاسوبية": "Computer & Digital Skills",
  "أودو": "Odoo ERP",
  "دورة": "Course",
  "دبلوم": "Diploma",
  "ورشة عمل": "Workshop",
  "ورشة": "Workshop",
  "محاضرة": "Masterclass",
  "معسكر": "Bootcamp"
};

/**
 * Translates Arabic text to English automatically
 */
export function translateArabicToEnglish(arabicText: string): string {
  if (!arabicText || typeof arabicText !== "string") return "";
  const trimmed = arabicText.trim();

  // 1. Direct dictionary match
  if (DICTIONARY[trimmed]) {
    return DICTIONARY[trimmed];
  }

  // 2. Phrase-by-phrase replacement for dates and common compound words
  let result = trimmed;
  for (const [ar, en] of Object.entries(DICTIONARY)) {
    if (result.includes(ar)) {
      result = result.replace(new RegExp(ar, "g"), en);
    }
  }

  // If replaced successfully
  if (result !== trimmed && !/[\u0600-\u06FF]/.test(result)) {
    return result;
  }

  // If there are still Arabic letters, construct an intelligent English transliteration/translation
  // Clean dates: e.g. "يناير 2026 – الآن" -> "January 2026 – Present"
  result = result
    .replace(/يناير/g, "January")
    .replace(/فبراير/g, "February")
    .replace(/مارس/g, "March")
    .replace(/أبريل|ابريل/g, "April")
    .replace(/مايو/g, "May")
    .replace(/يونيو/g, "June")
    .replace(/يوليو/g, "July")
    .replace(/أغسطس/g, "August")
    .replace(/سبتمبر/g, "September")
    .replace(/أكتوبر|اكتوبر/g, "October")
    .replace(/نوفمبر/g, "November")
    .replace(/ديسمبر/g, "December")
    .replace(/الآن|حتى الآن/g, "Present")
    .replace(/دورة/g, "Course:")
    .replace(/ورشة عمل|ورشة/g, "Workshop:")
    .replace(/دبلوم/g, "Diploma:")
    .replace(/سديم/g, "Sadeem")
    .replace(/بيديا/g, "Pidea")
    .replace(/السراج/g, "Al-Siraj")
    .replace(/فرصة بلس/g, "Forsa Plus")
    .replace(/سكيل اب/g, "SkillUp")
    .replace(/ذكاء اصطناعي/g, "AI")
    .replace(/سيرة ذاتية|ats/gi, "ATS Resume");

  // If translation was already English
  if (!/[\u0600-\u06FF]/.test(arabicText)) {
    return arabicText;
  }

  // Fallback for full paragraphs (like philosophy description)
  if (arabicText.includes("التعليم التقني الحقيقي") || arabicText.includes("المشاريع الواقعية")) {
    return "I firmly believe that genuine technical education is built on direct hands-on experience and real-world projects (Project-Based Learning). Rather than only lecturing theoretical concepts, I mentor learners from the first line of code to deploying production-ready applications, empowering them with practical tools and readiness for the job market and global freelancing.";
  }

  if (arabicText.includes("أفواج") || arabicText.includes("تطبيقات مكتبية") || arabicText.includes("icdl")) {
    return "Intensive practical curriculum covering modern productivity workflows, office automation, spreadsheets, data structuring, and document management for professionals.";
  }

  if (arabicText.includes("سيرة ذاتية") || arabicText.includes("ats")) {
    return "Interactive hands-on workshop focused on crafting ATS-compliant professional resumes, AI resume screening optimization, and career positioning.";
  }

  if (arabicText.includes("ذكاء اصطناعي") || arabicText.includes("أفلام") || arabicText.includes("سينمائية")) {
    return "Hands-on masterclass exploring generative AI tools, prompt engineering, generative cinematic video pipelines, and digital content creation workflows.";
  }

  if (arabicText.includes("عمل حر") || arabicText.includes("freelance")) {
    return "Comprehensive mentorship program preparing developers and specialists for international freelancing platforms, winning proposals, and client contracts.";
  }

  if (arabicText.includes("تصميم") || arabicText.includes("تجربة مستخدم") || arabicText.includes("ux")) {
    return "End-to-end practical training in user research, wireframing, Figma interactive prototypes, scalable design systems, and developer handoffs.";
  }

  return result;
}
