import type { Metadata } from "next";
import { localizedMetadata, type Locale } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedMetadata(lang, "training", {
    ar: {
      title: "التدريب والمحاضرات التقنية | محمد الجزار",
      description: "برامج تدريب وورش تقنية يقدمها محمد إبراهيم الجزار في Python وDjango وERP وOdoo وERPNext وتطوير الويب وهندسة البرمجيات.",
    },
    en: {
      title: "Technical Training & Workshops | Mohammed Aljazzar",
      description: "Technical training programs and workshops by Mohammed Ibrahim Aljazzar in Python, Django, ERP, Odoo, ERPNext, web development, and software engineering.",
    },
  });
}

export default function TrainingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
