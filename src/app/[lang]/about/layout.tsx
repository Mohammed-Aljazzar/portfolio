import type { Metadata } from "next";
import { localizedMetadata, type Locale } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedMetadata(lang, "about", {
    ar: {
      title: "عن محمد إبراهيم الجزار | مهندس برمجيات فلسطين",
      description: "تعرف على محمد إبراهيم الجزار، مهندس برمجيات فلسطيني ومطور Odoo وERPNext وPython Django وNext.js، ومدرب تقني في هندسة الأنظمة وتجربة المستخدم.",
    },
    en: {
      title: "About Mohammed Ibrahim Aljazzar | Software Engineer in Palestine",
      description: "Learn about Mohammed Ibrahim Aljazzar, a Palestine-based software engineer, Odoo and ERPNext developer, Python Django and Next.js specialist, and technical trainer.",
    },
  });
}

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
