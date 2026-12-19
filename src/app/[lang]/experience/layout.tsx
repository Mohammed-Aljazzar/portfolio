import type { Metadata } from "next";
import { localizedMetadata, type Locale } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedMetadata(lang, "experience", {
    ar: {
      title: "الخبرات المهنية | محمد الجزار مطور ERP",
      description: "الخبرات المهنية لمحمد إبراهيم الجزار في تطوير أنظمة ERP وOdoo وERPNext وPython Django وNext.js، وهندسة المنتجات الرقمية والتدريب التقني.",
    },
    en: {
      title: "Professional Experience | Mohammed Aljazzar, ERP Developer",
      description: "Professional experience of Mohammed Ibrahim Aljazzar across ERP, Odoo, ERPNext, Python Django, Next.js, digital product engineering, and technical training.",
    },
  });
}

export default function ExperienceLayout({ children }: { children: React.ReactNode }) {
  return children;
}
