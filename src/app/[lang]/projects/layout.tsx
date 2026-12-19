import type { Metadata } from "next";
import { localizedMetadata, type Locale } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedMetadata(lang, "projects", {
    ar: {
      title: "مشاريع ودراسات حالة | محمد الجزار مهندس برمجيات",
      description: "دراسات حالة لمشاريع ERP وتطبيقات Python Django وNext.js وواجهات UI/UX نفذها محمد إبراهيم الجزار، مطور أنظمة مؤسسية وحلول ذكاء اصطناعي.",
    },
    en: {
      title: "Software Projects & Case Studies | Mohammed Aljazzar",
      description: "Case studies covering ERP systems, Python Django applications, Next.js platforms, and UI/UX products delivered by Mohammed Ibrahim Aljazzar.",
    },
  });
}

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
