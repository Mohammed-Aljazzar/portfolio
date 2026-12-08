import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getPersistedProfile } from "@/app/api/profile/route";

export async function GET(req: NextRequest) {
  try {
    const langParam = req.nextUrl.searchParams.get("lang");
    const lang = langParam === "en" ? "en" : "ar";
    // Use the same durable source as the dashboard and public profile API.
    // Reading the local JSON here would keep serving an old CV after a Blob upload.
    const profile = await getPersistedProfile();

    const rawUrl =
      lang === "ar"
        ? profile?.cvUrlAr || "/assets/cv/Mohammed_Aljazzar_CV_AR.pdf"
        : profile?.cvUrlEn || "/assets/cv/Mohammed_Aljazzar_CV_EN.pdf";

    if (/^https?:\/\//i.test(rawUrl)) {
      return NextResponse.redirect(rawUrl);
    }

    const publicRoot = path.resolve(process.cwd(), "public");
    const relativePath = rawUrl.replace(/^\/+/, "");
    const resolvedFile = path.resolve(publicRoot, relativePath);

    // Prevent path traversal outside public/
    if (!resolvedFile.startsWith(publicRoot + path.sep) || !fs.existsSync(resolvedFile)) {
      return NextResponse.json({ success: false, error: "CV file not found" }, { status: 404 });
    }

    const fileBuffer = fs.readFileSync(resolvedFile);
    const ext = path.extname(resolvedFile) || ".pdf";
    const downloadName = lang === "ar" ? `Mohammed_Aljazzar_CV_AR${ext}` : `Mohammed_Aljazzar_CV_EN${ext}`;

    const contentType =
      ext.toLowerCase() === ".pdf"
        ? "application/pdf"
        : ext.toLowerCase() === ".docx"
        ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        : "application/octet-stream";

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${downloadName}"`,
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0"
      }
    });
  } catch (err) {
    console.error("CV download error:", err);
    return NextResponse.json({ success: false, error: "Failed to download CV" }, { status: 500 });
  }
}
