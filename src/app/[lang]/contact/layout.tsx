import type { Metadata } from "next";
import { localizedMetadata, type Locale } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedMetadata(lang, "contact", {
    ar: {
      title: "تواصل مع محمد الجزار | استشارات وتطوير برمجي",
      description: "تواصل مع محمد إبراهيم الجزار للاستشارات وتطوير أنظمة ERP وOdoo وERPNext وتطبيقات Python Django وNext.js وحلول الذكاء الاصطناعي.",
    },
    en: {
      title: "Contact Mohammed Aljazzar | Software & ERP Consulting",
      description: "Contact Mohammed Ibrahim Aljazzar for ERP, Odoo, ERPNext, Python Django, Next.js, web application development, and AI solutions consulting.",
    },
  });
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
