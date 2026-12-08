import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { initialData } from "@/lib/initialData";
import { isProfileDatabaseConfigured, readSettings, saveSettings } from "@/lib/profile/profileStore";
import { isAdminAuthorized, unauthorizedAdminResponse } from "@/lib/adminSession";

const DATA_FILE_PATH = path.join(process.cwd(), "src/data/trainingData.json");

// Helper to ensure data directory and file exist
function getSavedData() {
  try {
    if (!fs.existsSync(DATA_FILE_PATH)) {
      const dir = path.dirname(DATA_FILE_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const initial = {
        trainingOverview: initialData.trainingOverview,
        trainingPartners: initialData.trainingPartners,
        trainingPrograms: initialData.trainingPrograms,
        workshops: initialData.workshops
      };
      fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(initial, null, 2), "utf-8");
      return initial;
    }
    const content = fs.readFileSync(DATA_FILE_PATH, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    console.error("Error reading training data file:", error);
    return {
      trainingOverview: initialData.trainingOverview,
      trainingPartners: initialData.trainingPartners,
      trainingPrograms: initialData.trainingPrograms,
      workshops: initialData.workshops
    };
  }
}

export async function GET() {
  const fallback = getSavedData();
  let data = fallback;
  if (isProfileDatabaseConfigured()) {
    try {
      const saved = await readSettings<unknown>("training");
      if (saved && typeof saved === "object" && !Array.isArray(saved)) data = saved as typeof fallback;
    } catch (error) {
      console.error("Error reading persisted training data:", error);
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
    const localFallback = getSavedData();
    let currentData = localFallback;
    if (isProfileDatabaseConfigured()) {
      const saved = await readSettings<unknown>("training");
      if (saved && typeof saved === "object" && !Array.isArray(saved)) currentData = saved as typeof localFallback;
    }

    const updatedData = {
      trainingOverview: body.trainingOverview || currentData.trainingOverview,
      trainingPartners: body.trainingPartners || currentData.trainingPartners,
      trainingPrograms: body.trainingPrograms || currentData.trainingPrograms,
      workshops: body.workshops || currentData.workshops
    };

    if (isProfileDatabaseConfigured()) {
      await saveSettings("training", updatedData);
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
      fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(updatedData, null, 2), "utf-8");
    }

    return NextResponse.json({
      success: true,
      message: "Training data saved successfully",
      data: updatedData
    });
  } catch (error) {
    console.error("Failed to save training data:", error);
    return NextResponse.json(
      { success: false, error: "Failed to persist training data" },
      { status: 500 }
    );
  }
}
