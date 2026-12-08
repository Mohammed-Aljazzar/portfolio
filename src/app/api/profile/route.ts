import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { initialData } from "@/lib/initialData";
import {
  isProfileDatabaseConfigured,
  readProfileSettings,
  saveProfileSettings,
} from "@/lib/profile/profileStore";
import { isAdminAuthorized, unauthorizedAdminResponse } from "@/lib/adminSession";

const DATA_FILE_PATH = path.join(process.cwd(), "src/data/profileData.json");
const PROJECTS_FILE_PATH = path.join(process.cwd(), "src/data/projectsData.json");
const TRAINING_FILE_PATH = path.join(process.cwd(), "src/data/trainingData.json");

function computeLiveStats() {
  let completedProjects = initialData.projects.filter((p: any) => !p.isHidden).length;
  let trainingProgramsCount = initialData.trainingPrograms.filter((p: any) => !p.isHidden).length;
  let workshopsCount = initialData.workshops.filter((w: any) => !w.isHidden).length;
  let traineesCount = 645;
  let trainingHours = initialData.config.trainingHours || 480;

  try {
    if (fs.existsSync(PROJECTS_FILE_PATH)) {
      const projects = JSON.parse(fs.readFileSync(PROJECTS_FILE_PATH, "utf-8"));
      if (Array.isArray(projects)) {
        completedProjects = projects.filter((p: any) => !p.isHidden).length;
      }
    }
  } catch (err) {
    console.warn("Failed computing live projects count:", err);
  }

  try {
    if (fs.existsSync(TRAINING_FILE_PATH)) {
      const training = JSON.parse(fs.readFileSync(TRAINING_FILE_PATH, "utf-8"));
      const activePrograms = Array.isArray(training?.trainingPrograms)
        ? training.trainingPrograms.filter((p: any) => !p.isHidden)
        : [];
      const activeWorkshops = Array.isArray(training?.workshops)
        ? training.workshops.filter((w: any) => !w.isHidden)
        : [];

      trainingProgramsCount = activePrograms.length;
      workshopsCount = activeWorkshops.length;

      const progTrainees = activePrograms.reduce((sum: number, p: any) => sum + (Number(p.traineesCount) || 0), 0);
      const workTrainees = activeWorkshops.reduce(
        (sum: number, w: any) => sum + (Number(w.beneficiariesCount ?? w.beneficiaries) || 0),
        0
      );
      traineesCount = progTrainees + workTrainees;
      trainingHours = training?.trainingOverview?.stats?.trainingHours || trainingHours;
    }
  } catch (err) {
    console.warn("Failed computing live training stats:", err);
  }

  return {
    completedProjects,
    trainingProgramsCount,
    workshopsCount,
    traineesCount,
    trainingHours
  };
}

export function getSavedProfile() {
  const liveStats = computeLiveStats();

  try {
    if (!fs.existsSync(DATA_FILE_PATH)) {
      const dir = path.dirname(DATA_FILE_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const initialSocial: Record<string, string> = {};
      (initialData.socialLinks || []).forEach((s) => {
        initialSocial[s.platform.toLowerCase()] = s.url;
      });

      const initial = {
        ...initialData.config,
        ...liveStats,
        heroChannels: ["whatsapp", "linkedin", "github"],
        footerChannels: ["github", "linkedin", "whatsapp", "behance", "instagram", "facebook", "x"],
        certifications: initialData.certifications,
        socialLinks: {
          whatsapp: initialSocial.whatsapp || "https://wa.me/970598048284",
          linkedin: initialSocial.linkedin || "https://www.linkedin.com/in/mohammed-aljazzar/",
          instagram: initialSocial.instagram || "https://instagram.com/moh_aljazzar",
          facebook: initialSocial.facebook || "https://facebook.com/mohammed.aljazzar",
          x: initialSocial.x || "https://x.com/moh_aljazzar",
          behance: initialSocial.behance || "https://behance.net/moh_aljazzar",
          github: initialSocial.github || "https://github.com/Mohammed-Aljazzar",
          email: "mailto:" + (initialData.config.email || "m.i.aljazzar19@gmail.com")
        }
      };

      fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(initial, null, 2), "utf-8");
      return initial;
    }

    const content = fs.readFileSync(DATA_FILE_PATH, "utf-8");
    const saved = JSON.parse(content);

    return {
      ...saved,
      heroChannels: Array.isArray(saved.heroChannels)
        ? saved.heroChannels
        : ["whatsapp", "linkedin", "github"],
      footerChannels: Array.isArray(saved.footerChannels)
        ? saved.footerChannels
        : ["github", "linkedin", "whatsapp", "behance", "instagram", "facebook", "x"],
      certifications: Array.isArray(saved.certifications)
        ? saved.certifications
        : initialData.certifications,
      // Always reflect live calculated counts from projectsData & trainingData
      ...liveStats
    };
  } catch (error) {
    console.error("Error reading profile data file:", error);
    return {
      ...initialData.config,
      ...liveStats,
      heroChannels: ["whatsapp", "linkedin", "github"],
      footerChannels: ["github", "linkedin", "whatsapp", "behance", "instagram", "facebook", "x"],
      certifications: initialData.certifications
    };
  }
}

export async function getPersistedProfile() {
  const fallback = getSavedProfile();
  if (!isProfileDatabaseConfigured()) return fallback;

  try {
    const saved = await readProfileSettings();
    return saved
      ? {
          ...fallback,
          ...saved,
          ...computeLiveStats(),
        }
      : fallback;
  } catch (error) {
    console.error("Error reading persisted profile data:", error);
    return fallback;
  }
}

export async function GET() {
  const data = await getPersistedProfile();
  return NextResponse.json(
    { success: true, data },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
        Pragma: "no-cache",
        Expires: "0"
      }
    }
  );
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) return unauthorizedAdminResponse();

  try {
    const body = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ success: false, error: "Invalid profile data" }, { status: 400 });
    }

    const current = await getPersistedProfile();
    const liveStats = computeLiveStats();

    const updated = {
      ...current,
      ...body,
      socialLinks: {
        ...(current.socialLinks || {}),
        ...(body.socialLinks || {})
      },
      heroChannels: Array.isArray(body.heroChannels) ? body.heroChannels : current.heroChannels,
      footerChannels: Array.isArray(body.footerChannels) ? body.footerChannels : current.footerChannels,
      certifications: Array.isArray(body.certifications) ? body.certifications : current.certifications,
      // Keep auto-computed stats authoritative
      ...liveStats
    };

    if (isProfileDatabaseConfigured()) {
      await saveProfileSettings(updated);
    } else if (process.env.VERCEL) {
      // Vercel's filesystem is read-only/ephemeral. Reporting success here would
      // make dashboard changes appear to work until the next request or deploy.
      return NextResponse.json(
        {
          success: false,
          error: "قاعدة البيانات غير متصلة. أضف رابط Neon إلى متغيرات بيئة الإنتاج ثم أعد النشر."
        },
        { status: 503 }
      );
    } else {
      const dir = path.dirname(DATA_FILE_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(updated, null, 2), "utf-8");
    }
    return NextResponse.json({ success: true, message: "Profile persisted successfully", data: updated });
  } catch (error) {
    console.error("Error saving profile data:", error);
    return NextResponse.json({ success: false, error: "Failed to persist profile" }, { status: 500 });
  }
}
