import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const type = (formData.get("type") as string) || "general"; // "cv", "avatar", "training"

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let subDir = "uploads";
    let publicPrefix = "/uploads";

    if (type === "cv") {
      subDir = "assets/cv";
      publicPrefix = "/assets/cv";
    } else if (type === "avatar") {
      subDir = "assets/images";
      publicPrefix = "/assets/images";
    } else if (type === "training") {
      subDir = "uploads/training";
      publicPrefix = "/uploads/training";
    }

    const uploadDir = path.join(process.cwd(), "public", subDir);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const ext = path.extname(file.name) || (type === "cv" ? ".pdf" : ".png");
    let baseName = path.basename(file.name, ext).replace(/[^a-zA-Z0-9_-]/g, "_");
    if (!baseName || /^_+$/.test(baseName)) {
      baseName = type === "cv" ? "mohammed_aljazzar_cv" : "upload";
    }

    const uniqueFileName = `${baseName}_${Date.now()}${ext}`;
    const filePath = path.join(uploadDir, uniqueFileName);

    fs.writeFileSync(filePath, buffer);

    const publicUrl =
      type === "cv"
        ? `${publicPrefix}/${uniqueFileName}`
        : `/api/media${publicPrefix}/${uniqueFileName}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: uniqueFileName
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { success: false, error: "File upload failed" },
      { status: 500 }
    );
  }
}
