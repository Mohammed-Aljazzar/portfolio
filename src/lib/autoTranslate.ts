/**
 * Comprehensive Dictionary & Smart Translation Engine
 * Automatically translates Arabic training & portfolio text into English
 */

// 1. Phrasal & Compound Dictionary
const PHRASES: Record<string, string> = {
  // Philosophy paragraphs & Core statements
  "أؤمن بأن التعليم التقني الحقيقي يقوم على التجربة العملية المباشرة وبناء المشاريع الواقعية (Project-Based Learning). لا أكتفي بشرح المفاهيم النظرية، بل أقود المتدربين عبر رحلة تبدأ من كتابة السطر الأول وحتى نشر التطبيقات الجاهزة للإنتاج، مع تزويدهم بالمهارات العملية والجاهزية لدخول سوق العمل والعمل الحر.":
    "I firmly believe that genuine technical education is built on direct hands-on experience and real-world projects (Project-Based Learning). Rather than only lecturing theoretical concepts, I mentor learners from the first line of code to deploying production-ready applications, empowering them with practical tools and readiness for the job market and global freelancing.",

  "أؤمن بأن التعليم التقني الحقيقي يقوم على التجربة العملية المباشرة وبناء المشاريع الواقعية":
    "I firmly believe that genuine technical education is built on direct hands-on experience and real-world projects",

  "لا أكتفي بشرح المفاهيم النظرية، بل أقود المتدربين عبر رحلة تبدأ من كتابة السطر الأول وحتى نشر التطبيقات الجاهزة للإنتاج":
    "Rather than only lecturing theoretical concepts, I mentor learners from the first line of code to deploying production-ready applications",

  "مع تزويدهم بالمهارات العملية والجاهزية لدخول سوق العمل والعمل الحر":
    "empowering them with practical tools and readiness for the job market and global freelancing",

  "التعليم التقني الحقيقي يقوم على التجربة العملية المباشرة وبناء المشاريع الواقعية":
    "genuine technical education is built on direct hands-on experience and real-world projects",
  "مدرب ومحاضر تقني معتمد": "Certified Technical Trainer & Instructor",
  "مدرب تقني معتمد": "Certified Technical Trainer",
  "محاضر تقني معتمد": "Certified Technical Instructor",
  "مدرب ومحاضر تقني": "Technical Trainer & Instructor",
  "مدرب تقني": "Technical Trainer",
  "محاضر تقني": "Technical Instructor",
  "مهندس برمجيات": "Software Engineer",
  "مطور أنظمة": "Systems Developer",
  "مطور فرونت إند": "Frontend Developer",
  "مطور واجهات": "Frontend Developer",
  "مطور باك إند": "Backend Developer",
  "مصمم واجهات": "UI/UX Designer",
  "مصمم تجربة المستخدم": "UI/UX Designer",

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

  // Organizations & Centers
  "مركز سديم للتدريب والتطوير": "Sadeem Training & Development Center",
  "مركز سديم للتدريب": "Sadeem Training Center",
  "مركز سديم": "Sadeem Center",
  "أكاديمية بيديا للتدريب": "Pidea Training Academy",
  "أكاديمية بيديا": "Pidea Academy",
  "اكاديمية بيديا": "Pidea Academy",
  "شركة بيديا": "Pidea Company",
  "مؤسسة فرصة بلس": "Forsa Plus Foundation",
  "فرصة بلس": "Forsa Plus",
  "مركز السراج التعليمي": "Al-Siraj Educational Center",
  "مركز السراج": "Al-Siraj Center",
  "السراج": "Al-Siraj",
  "شركة سكيل اب": "SkillUp Company",
  "سكيل اب": "SkillUp",

  // Initiatives & Concepts
  "مبادرة فراسة الرقمية": "Ferasa Digital Initiative",
  "مبادرة فراسة": "Ferasa Initiative",
  "فراسة الرقمية": "Ferasa Digital",
  "فراسة": "Ferasa",
  "شريك تدريبي معتمد": "Certified Training Partner",
  "شريك تدريبي": "Training Partner",
  "منهجية تدريب قائمة على المشاريع": "Project-Based Pedagogy",
  "التعلم القائم على المشاريع": "Project-Based Learning",
  "التعليم التقني": "Technical Education",
  "الذكاء الاصطناعي التوليدي": "Generative AI",
  "الذكاء الاصطناعي": "Artificial Intelligence",
  "السيرة الذاتية الاحترافية": "Professional ATS Resume",
  "صناعة السيرة الذاتية": "ATS Resume Crafting",
  "السيرة الذاتية": "Resume / CV",
  "سيرة ذاتية": "ATS Resume",
  "العمل الحر": "Freelancing",
  "مهارات العمل الحر": "Freelancing Skills & Mastery",
  "تصميم المنتجات الرقمية": "Digital Product Design",
  "تصميم واجهات المستخدم": "UI/UX Interface Design",
  "قيادة الحاسوب الدولي": "International Computer Driving License (ICDL)",
  "التسويق الرقمي": "Digital Marketing",
  "الإعلانات الممولة": "Paid Advertising (Meta Ads)",
  "تحديد المسار التقني": "Tech Career Path",
  "إنتاج الأفلام السينمائية": "Cinematic Filmmaking",
  "المحتوى البصري": "Visual Storytelling",
  "المهارات الحاسوبية": "Computer & Digital Skills",
  "نظام إدارة الأعمال": "Enterprise Resource Planning (ERP)",
  "أنظمة الأعمال": "Enterprise Systems",

  // Photo gallery & Action descriptors
  "الشرح العملي المباشر": "Live Hands-on Demonstration",
  "الشرح العملي": "Practical Demonstration",
  "التدريب العملي المباشر": "Hands-on Practical Training",
  "التدريب العملي": "Practical Hands-on Training",
  "جلسة نقاشية وتطبيق عملي": "Discussion & Practical Hands-on Session",
  "جلسة تدريبية": "Training Session",
  "جلسة نقاشية": "Discussion Session",
  "ورشة عمل تفاعلية": "Interactive Workshop",
  "ورشة عمل": "Workshop",
  "ورشة تدريبية": "Training Workshop",
  "دورة تدريبية": "Training Course",
  "برنامج تدريبي": "Training Program",
  "تخريج دفعة": "Batch Graduation Ceremony",
  "تسليم الشهادات": "Certificate Awarding",
  "معرض الصور": "Photo Gallery",
  "صورة من التدريب": "Training Snapshot",
  "صورة من الورشة": "Workshop Snapshot",
  "لقطة من التدريب": "Session Snapshot",
  "تفاعل المتدربين": "Trainees Engagement",
  "تطبيق الطلاب": "Students Hands-on Practice",
  "تقديم الورش التقنية": "Delivering Technical Workshops",
  "تمكين الكفاءات وتوجيه المتدربين": "Empowering Tech Talent & Career Mentorship",
  "تمكين الكفاءات": "Empowering Talent",
  "توجيه المتدربين": "Mentoring Trainees",
  "نحو سوق العمل": "Towards the Job Market",
  "سوق العمل": "Job Market"
};

// 2. Word-by-word Dictionary
const WORDS: Record<string, string> = {
  "المهندس": "Eng.",
  // Common nouns
  "محمد الجزار": "Mohammed Aljazzar",
  "محمد": "Mohammed",
  "الجزار": "Aljazzar",
  "تدريب": "Training",
  "التدريب": "Training",
  "المتفوقين": "Distinguished Learners",
  "طلاب": "Students",
  "دفعة": "Batch",
  "دفعة جديدة": "New Batch",
  "صورة من": "Snapshot of",
  "لقطة من": "Snapshot from",
  "مهندس": "Engineer",
  "الأستاذ": "Mr.",
  "أستاذ": "Instructor",
  "المدرب": "Trainer",
  "مدرب": "Trainer",
  "المحاضر": "Lecturer",
  "محاضر": "Lecturer",
  "الطالب": "Student",
  "الطلاب": "Students",
  "المتدرب": "Trainee",
  "المتدربين": "Trainees",
  "المتدربين:": "Trainees:",
  "المشاركين": "Participants",
  "الخريجين": "Graduates",
  "الحضور": "Attendees",
  "صورة": "Photo",
  "الصورة": "The photo",
  "لقطة": "Snapshot",
  "معرض": "Gallery",
  "اليوم": "Today",
  "أمس": "Yesterday",
  "جديد": "New",
  "جديدة": "New",
  "مبادرة": "Initiative",
  "رقمية": "Digital",
  "الرقمية": "Digital",
  "تقنية": "Technical",
  "التقنية": "Technical",
  "تقني": "Technical",
  "برمجة": "Coding",
  "البرمجة": "Programming",
  "تطوير": "Development",
  "التطوير": "Development",
  "تصميم": "Design",
  "التصميم": "Design",
  "مؤسسة": "Foundation",
  "المؤسسة": "Institution",
  "أكاديمية": "Academy",
  "الأكاديمية": "Academy",
  "شركة": "Company",
  "الشركة": "Company",
  "مركز": "Center",
  "المركز": "Center",
  "جامعة": "University",
  "الجامعة": "University",
  "كلية": "College",
  "الكلية": "College",
  "دورة": "Course",
  "الدورة": "Course",
  "دبلوم": "Diploma",
  "الدبلوم": "Diploma",
  "ورشة": "Workshop",
  "الورشة": "Workshop",
  "محاضرة": "Lecture",
  "المحاضرة": "Lecture",
  "معسكر": "Bootcamp",
  "المعسكر": "Bootcamp",
  "مشروع": "Project",
  "المشروع": "Project",
  "مشاريع": "Projects",
  "المشاريع": "Projects",
  "عملي": "Hands-on",
  "العملي": "Practical",
  "تطبيقي": "Applied",
  "مباشر": "Direct",
  "جلسة": "Session",
  "الجلسة": "Session",
  "لقاء": "Meetup",
  "اللقاء": "Gathering",
  "نقاش": "Discussion",
  "تفاعل": "Interaction",
  "شرح": "Explanation",
  "تقديم": "Presenting",
  "تكريم": "Honoring",
  "شهادة": "Certificate",
  "شهادات": "Certificates",
  "شهاداتهم": "Certificates",
  "توزيع": "Distribution",
  "حفل": "Ceremony",
  "اختتام": "Concluding",
  "افتتاح": "Opening",
  "انطلاق": "Kickoff",
  "نجاح": "Success",
  "بنجاح": "Successfully",
  "إنجاز": "Achievement",
  "كفاءات": "Talents",
  "مهارات": "Skills",
  "سوق": "Market",
  "العمل": "Work",
  "فرصة": "Opportunity",
  "فرص": "Opportunities",
  "فريق": "Team",
  "الفريق": "Team",
  "قاعة": "Hall",
  "مختبر": "Lab",
  "المختبر": "Lab",
  "حاسوب": "Computer",
  "الحاسوب": "Computer",
  "أنظمة": "Systems",
  "الأنظمة": "Systems",
  "بيانات": "Data",
  "ذكاء": "Intelligence",
  "اصطناعي": "Artificial",
  "أودو": "Odoo ERP",
  "رياكت": "React",
  "بايثون": "Python",
  "دجانغو": "Django",
  "فيجما": "Figma",
  "موقع": "Website",
  "تطبيق": "Application",
  "ويب": "Web",
  "واجهات": "Interfaces",

  // Prepositions & common connectives
  "في": "in",
  "من": "from",
  "إلى": "to",
  "مع": "with",
  "خلال": "during",
  "أثناء": "during",
  "عبر": "via",
  "حول": "about",
  "على": "on",
  "بين": "between",
  "أمام": "in front of",
  "لدى": "at"
};

// 3. Proper noun transliteration map (Arabic letter sound approximation)
const AR_TO_EN_MAP: Record<string, string> = {
  "ا": "a", "أ": "A", "إ": "E", "آ": "Aa", "ء": "'",
  "ب": "b", "ت": "t", "ث": "th", "ج": "j", "ح": "h", "خ": "kh",
  "د": "d", "ذ": "dh", "ر": "r", "ز": "z", "س": "s", "ش": "sh",
  "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "a", "غ": "gh",
  "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n",
  "ه": "h", "ة": "a", "و": "w", "ي": "y", "ى": "a", "ئ": "y", "ؤ": "o"
};

function transliterateArabicWord(word: string): string {
  // Clean punctuation
  const clean = word.replace(/[^\u0621-\u064A]/g, "");
  if (!clean) return word;

  let out = "";
  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    out += AR_TO_EN_MAP[char] || "";
  }
  if (!out) return word;
  return out.charAt(0).toUpperCase() + out.slice(1);
}

/**
 * Translates Arabic text to English automatically
 * Works on single words ("جديدة"), short titles, or full paragraphs.
 */
export function translateArabicToEnglish(arabicText: string): string {
  if (!arabicText || typeof arabicText !== "string") return "";
  const trimmed = arabicText.trim();
  if (!trimmed) return "";

  // Normalize spaces and remove trailing dots/spaces for matching
  const normalized = trimmed.replace(/\s+/g, " ");

  // Direct match in phrases dictionary
  if (PHRASES[normalized]) {
    return PHRASES[normalized];
  }
  const strippedDot = normalized.replace(/\.+$/, "").trim();
  if (PHRASES[strippedDot]) {
    return PHRASES[strippedDot];
  }

  // 2. Direct match in words dictionary
  if (WORDS[trimmed]) {
    return WORDS[trimmed];
  }

  // Handle common prefixes e.g. "والـ", "فـ", "بـ"
  const strippedPrefix = trimmed.replace(/^(و|ف|ب|ك|ل)/, "");
  if (WORDS[strippedPrefix]) {
    return WORDS[strippedPrefix];
  }

  // 3. Phrase-by-phrase replace from longest to shortest
  let result = trimmed;
  const sortedPhrases = Object.keys(PHRASES).sort((a, b) => b.length - a.length);
  for (const phrase of sortedPhrases) {
    if (result.includes(phrase)) {
      result = result.split(phrase).join(PHRASES[phrase]);
    }
  }

  // If fully translated into English, return
  if (!/[\u0600-\u06FF]/.test(result)) {
    return result;
  }

  // 4. Word-by-word tokenized translation
  // Split on spaces and dashes while preserving structure
  const tokens = result.split(/(\s+|—|-|–|:|,|\.|\(|\))/);
  const translatedTokens = tokens.map((token) => {
    // If whitespace or delimiter, keep as is
    if (/^(\s+|—|-|–|:|,|\.|\(|\))$/.test(token) || !token) {
      return token;
    }
    // If token is already English/numbers
    if (!/[\u0600-\u06FF]/.test(token)) {
      return token;
    }

    const cleanToken = token.trim();
    if (WORDS[cleanToken]) {
      return WORDS[cleanToken];
    }

    // Try without definite article "الـ"
    if (cleanToken.startsWith("ال") && cleanToken.length > 3) {
      const withoutAl = cleanToken.slice(2);
      if (WORDS[withoutAl]) {
        return WORDS[withoutAl];
      }
    }

    // Try without conjunctions "و"
    if (cleanToken.startsWith("و") && cleanToken.length > 2) {
      const withoutWaw = cleanToken.slice(1);
      if (WORDS[withoutWaw]) {
        return "and " + WORDS[withoutWaw];
      }
      if (withoutWaw.startsWith("ال") && WORDS[withoutWaw.slice(2)]) {
        return "and " + WORDS[withoutWaw.slice(2)];
      }
    }

    // Transliterate proper names / unmapped words (e.g. أسماء خاصة)
    return transliterateArabicWord(cleanToken);
  });

  const finalTrans = translatedTokens.join("").trim();
  // Capitalize first letter
  if (finalTrans.length > 0) {
    return finalTrans.charAt(0).toUpperCase() + finalTrans.slice(1);
  }

  return finalTrans;
}
