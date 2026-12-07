import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
  ".pdf": "application/pdf",
};

const ALLOWED_ROOTS = new Set(["assets", "uploads"]);

/**
 * Dynamically serves runtime-uploaded media from public/assets or public/uploads
 * so files uploaded after `next build` render immediately in production.
 */
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: segments } = await context.params;
    if (!Array.isArray(segments) || segments.length < 2) {
      return NextResponse.json({ success: false, error: "Invalid media path" }, { status: 400 });
    }

    if (!ALLOWED_ROOTS.has(segments[0])) {
      return NextResponse.json({ success: false, error: "Forbidden path" }, { status: 403 });
    }

    const publicRoot = path.resolve(process.cwd(), "public");
    const resolvedFile = path.resolve(publicRoot, ...segments);

    if (!resolvedFile.startsWith(publicRoot + path.sep)) {
      return NextResponse.json({ success: false, error: "Invalid path traversal" }, { status: 403 });
    }

    if (!fs.existsSync(resolvedFile) || fs.statSync(resolvedFile).isDirectory()) {
      return NextResponse.json({ success: false, error: "Media file not found" }, { status: 404 });
    }

    const ext = path.extname(resolvedFile).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const fileBuffer = fs.readFileSync(resolvedFile);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (error) {
    console.error("Media serve error:", error);
    return NextResponse.json({ success: false, error: "Failed to serve media" }, { status: 500 });
  }
}
