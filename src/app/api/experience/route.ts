import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { initialData } from "@/lib/initialData";
import { isProfileDatabaseConfigured, readSettings, saveSettings } from "@/lib/profile/profileStore";
import { isAdminAuthorized, unauthorizedAdminResponse } from "@/lib/adminSession";

const DATA_FILE_PATH = path.join(process.cwd(), "src/data/experienceData.json");

function getSavedExperiences() {
  try {
    if (!fs.existsSync(DATA_FILE_PATH)) {
      const dir = path.dirname(DATA_FILE_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const initial = initialData.engineeringExperiences;
      fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(initial, null, 2), "utf-8");
      return initial;
    }
    const content = fs.readFileSync(DATA_FILE_PATH, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    console.error("Error reading experience data file:", error);
    return initialData.engineeringExperiences;
  }
}

export async function GET() {
  const fallback = getSavedExperiences();
  let data = fallback;
  if (isProfileDatabaseConfigured()) {
    try {
      const saved = await readSettings<unknown>("experiences");
      if (Array.isArray(saved)) data = saved;
    } catch (error) {
      console.error("Error reading persisted experiences:", error);
    }
  }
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
    if (!Array.isArray(body.experiences)) {
      return NextResponse.json({ success: false, error: "Invalid experiences data" }, { status: 400 });
    }

    if (isProfileDatabaseConfigured()) {
      await saveSettings("experiences", body.experiences);
    } else if (process.env.VERCEL) {
      return NextResponse.json(
        { success: false, error: "قاعدة البيانات غير متصلة. لا يمكن حفظ التعديلات بشكل دائم." },
        { status: 503 }
      );
    } else {
      const dir = path.dirname(DATA_FILE_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(body.experiences, null, 2), "utf-8");
    }
    return NextResponse.json({ success: true, message: "Experiences persisted successfully" });
  } catch (error) {
    console.error("Error saving experiences data:", error);
    return NextResponse.json({ success: false, error: "Failed to persist experiences" }, { status: 500 });
  }
}
