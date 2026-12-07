import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { initialData } from "@/lib/initialData";

const DATA_FILE_PATH = path.join(process.cwd(), "src/data/projectsData.json");

function getSavedProjects() {
  try {
    if (!fs.existsSync(DATA_FILE_PATH)) {
      const dir = path.dirname(DATA_FILE_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const initial = initialData.projects;
      fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(initial, null, 2), "utf-8");
      return initial;
    }
    const content = fs.readFileSync(DATA_FILE_PATH, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    console.error("Error reading projects data file:", error);
    return initialData.projects;
  }
}

export async function GET() {
  const data = getSavedProjects();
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
  try {
    const body = await req.json();
    if (!Array.isArray(body.projects)) {
      return NextResponse.json({ success: false, error: "Invalid projects data" }, { status: 400 });
    }

    const dir = path.dirname(DATA_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(body.projects, null, 2), "utf-8");
    return NextResponse.json({ success: true, message: "Projects persisted successfully" });
  } catch (error) {
    console.error("Error saving projects data:", error);
    return NextResponse.json({ success: false, error: "Failed to persist projects" }, { status: 500 });
  }
}
