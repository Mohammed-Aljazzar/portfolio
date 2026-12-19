import React from "react";
import type { Metadata } from "next";
import { localizedMetadata, type Locale } from "@/lib/seo";

type Props = {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang: Locale = rawLang === "en" ? "en" : "ar";
  return localizedMetadata(lang, "", {
    ar: {
      title: "محمد إبراهيم الجزار | مهندس برمجيات وذكاء اصطناعي",
      description: "الموقع المهني لمحمد إبراهيم الجزار، مهندس برمجيات فلسطيني متخصص في أنظمة ERP وOdoo وERPNext وPython وDjango وNext.js وحلول الذكاء الاصطناعي.",
    },
    en: {
      title: "Mohammed Ibrahim Aljazzar | Software Engineer & AI Solutions Developer",
      description: "Portfolio of Mohammed Ibrahim Aljazzar, a Palestine-based software engineer specializing in ERP, Odoo, ERPNext, Python, Django, Next.js, and AI solutions.",
    },
  });
}

export function generateStaticParams() {
  return [{ lang: "ar" }, { lang: "en" }];
}

export default async function LangLayout({ children, params }: Props) {
  const { lang: rawLang } = await params;
  const lang: Locale = rawLang === "en" ? "en" : "ar";
  const isArabic = lang === "ar";

  // This localized wrapper gives crawlers an explicit language and direction
  // even before client-side navigation synchronizes the document element.
  return <main lang={lang} dir={isArabic ? "rtl" : "ltr"}>{children}</main>;
}
