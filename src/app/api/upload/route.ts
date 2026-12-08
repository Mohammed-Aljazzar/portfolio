import { put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { isAdminAuthorized, unauthorizedAdminResponse } from "@/lib/adminSession";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const IMAGE_EXTENSIONS = new Set([".avif", ".gif", ".jpeg", ".jpg", ".png", ".webp"]);
const IMAGE_MIME_TYPES = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function getFolder(type: string): string {
  if (type === "cv") return "cv";
  if (type === "avatar") return "avatars";
  if (type === "training") return "training";
  return "uploads";
}

function safeFileName(file: File, type: string): string {
  const extension = path.extname(file.name).toLowerCase() || (type === "cv" ? ".pdf" : ".png");
  let baseName = path.basename(file.name, extension).replace(/[^a-zA-Z0-9_-]/g, "_");
  if (!baseName || /^_+$/.test(baseName)) {
    baseName = type === "cv" ? "mohammed_aljazzar_cv" : "upload";
  }
  return `${baseName}_${Date.now()}${extension}`;
}

export async function POST(request: NextRequest) {
  if (!isAdminAuthorized(request)) return unauthorizedAdminResponse();

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const type = String(formData.get("type") || "general");

    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, error: "لم يتم اختيار ملف للرفع." }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { success: false, error: "يجب ألا يتجاوز حجم الملف 4 ميغابايت." },
        { status: 400 }
      );
    }

    const extension = path.extname(file.name).toLowerCase();
    const isPdf = extension === ".pdf" && (file.type === "application/pdf" || !file.type);
    const isImage = IMAGE_EXTENSIONS.has(extension) && (IMAGE_MIME_TYPES.has(file.type) || !file.type);

    if ((type === "cv" && !isPdf) || (type !== "cv" && !isImage)) {
      return NextResponse.json(
        {
          success: false,
          error: type === "cv" ? "يرجى رفع السيرة الذاتية بصيغة PDF فقط." : "يرجى رفع صورة بصيغة PNG أو JPG أو WebP أو AVIF أو GIF.",
        },
        { status: 400 }
      );
    }

    const blob = await put(`${getFolder(type)}/${safeFileName(file, type)}`, file, {
      access: "public",
      addRandomSuffix: true,
      cacheControlMaxAge: 31_536_000,
      contentType: file.type || undefined,
    });

    return NextResponse.json({
      success: true,
      url: blob.url,
      fileName: blob.pathname.split("/").pop(),
    });
  } catch (error) {
    console.error("Vercel Blob upload error:", error);
    const message = error instanceof Error ? error.message : "File upload failed";
    return NextResponse.json(
      { success: false, error: `تعذر رفع الملف: ${message}` },
      { status: 500 }
    );
  }
}
