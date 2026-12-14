import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { initialData } from "@/lib/initialData";
import {
  isProfileDatabaseConfigured,
  readSettings,
} from "@/lib/profile/profileStore";

const siteUrl = "https://mohammed-aljazzar.vercel.app";
const languages = ["ar", "en"] as const;
const publicPages = ["", "/about", "/projects", "/training", "/experience", "/contact"];

async function getPublicProjects() {
  if (!isProfileDatabaseConfigured()) return initialData.projects;

  try {
    const saved = await readSettings<unknown>("projects");
    return Array.isArray(saved) ? saved : initialData.projects;
  } catch {
    return initialData.projects;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Project pages are edited from the dashboard, so expose their current public URLs.
  await connection();
  const projects = (await getPublicProjects()).filter((project: any) => !project.isHidden);
  const lastModified = new Date();

  const pageEntries = publicPages.flatMap((page) =>
    languages.map((lang) => ({
      url: `${siteUrl}/${lang}${page}`,
      lastModified,
      changeFrequency: (page === "" ? "weekly" : "monthly") as "weekly" | "monthly",
      priority: page === "" ? 1 : 0.8,
      alternates: {
        languages: {
          ar: `${siteUrl}/ar${page}`,
          en: `${siteUrl}/en${page}`,
        },
      },
    }))
  );

  const projectEntries = projects.flatMap((project: any) => {
    const slug = project.slug || project.id;
    if (!slug) return [];

    return languages.map((lang) => ({
      url: `${siteUrl}/${lang}/projects/${slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: {
        languages: {
          ar: `${siteUrl}/ar/projects/${slug}`,
          en: `${siteUrl}/en/projects/${slug}`,
        },
      },
    }));
  });

  return [...pageEntries, ...projectEntries];
}
