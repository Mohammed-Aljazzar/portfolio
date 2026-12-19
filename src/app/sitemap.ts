import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { initialData } from "@/lib/initialData";
import {
  isProfileDatabaseConfigured,
  readSettingsWithMeta,
} from "@/lib/profile/profileStore";
import { SITE_URL } from "@/lib/seo";

const languages = ["ar", "en"] as const;
const publicPages = ["", "/about", "/projects", "/training", "/experience", "/contact"];

async function getPublicProjects() {
  if (!isProfileDatabaseConfigured()) return { projects: initialData.projects, lastModified: undefined };

  try {
    const saved = await readSettingsWithMeta<unknown>("projects");
    return {
      projects: saved && Array.isArray(saved.value) ? saved.value : initialData.projects,
      // This is the actual database timestamp for the project collection. If
      // data came from the code fallback, omit lastmod rather than guessing.
      lastModified: saved && saved.updatedAt.getTime() > 0 ? saved.updatedAt : undefined,
    };
  } catch {
    return { projects: initialData.projects, lastModified: undefined };
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Project pages are edited from the dashboard, so expose their current public URLs.
  await connection();
  const { projects: savedProjects, lastModified } = await getPublicProjects();
  const projects = savedProjects.filter((project: any) => !project.isHidden && (project.slug || project.id));

  const pageEntries = publicPages.flatMap((page) =>
    languages.map((lang) => ({
      url: `${SITE_URL}/${lang}${page}`,
      changeFrequency: (page === "" ? "weekly" : "monthly") as "weekly" | "monthly",
      priority: page === "" ? 1 : 0.8,
      alternates: {
        languages: {
          ar: `${SITE_URL}/ar${page}`,
          en: `${SITE_URL}/en${page}`,
          "x-default": `${SITE_URL}/ar${page}`,
        },
      },
    }))
  );

  const projectEntries = projects.flatMap((project: any) => {
    const slug = project.slug || project.id;
    if (!slug) return [];

    return languages.map((lang) => ({
      url: `${SITE_URL}/${lang}/projects/${slug}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: {
        languages: {
          ar: `${SITE_URL}/ar/projects/${slug}`,
          en: `${SITE_URL}/en/projects/${slug}`,
          "x-default": `${SITE_URL}/ar/projects/${slug}`,
        },
      },
    }));
  });

  return [...pageEntries, ...projectEntries];
}
