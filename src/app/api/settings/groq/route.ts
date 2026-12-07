import { NextRequest, NextResponse } from "next/server";
import { getServerGroqKey, saveServerGroqKey } from "@/lib/ai/groqConfig";

export async function GET() {
  const key = getServerGroqKey();
  return NextResponse.json(
    {
      success: true,
      configured: Boolean(key),
      masked: key ? `${key.slice(0, 6)}...${key.slice(-4)}` : null
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const apiKey = typeof body?.apiKey === "string" ? body.apiKey.trim() : "";

    if (!apiKey) {
      return NextResponse.json({ success: false, error: "يرجى إدخال مفتاح Groq API صالح" }, { status: 400 });
    }

    saveServerGroqKey(apiKey);
    return NextResponse.json({
      success: true,
      configured: true,
      masked: `${apiKey.slice(0, 6)}...${apiKey.slice(-4)}`
    });
  } catch (err) {
    console.error("Failed to save Groq key:", err);
    return NextResponse.json({ success: false, error: "فشل حفظ مفتاح Groq API" }, { status: 500 });
  }
}
