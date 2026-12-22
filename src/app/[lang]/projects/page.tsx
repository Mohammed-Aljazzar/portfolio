import { connection } from "next/server";
import { initialData } from "@/lib/initialData";
import {
  isProfileDatabaseConfigured,
  readSettings,
} from "@/lib/profile/profileStore";
import ProjectsPageClient from "./ProjectsPageClient";

async function getProjects(): Promise<any[]> {
  if (!isProfileDatabaseConfigured()) return initialData.projects;

  try {
    const saved = await readSettings<unknown>("projects");
    return Array.isArray(saved) ? saved : initialData.projects;
  } catch (error) {
    console.error("Using fallback projects data during server render:", error);
    return initialData.projects;
  }
}

export default async function ProjectsPage() {
  // Projects are managed in the dashboard, so render the persisted version on
  // the initial response rather than briefly painting the build-time fallback.
  await connection();
  const initialProjects = await getProjects();

  return <ProjectsPageClient initialProjects={initialProjects} />;
}
