import fs from "fs";
import path from "path";

const GROQ_SECRET_PATH = path.join(process.cwd(), "src/data/.groqKey.json");

export function getServerGroqKey(): string {
  try {
    if (fs.existsSync(GROQ_SECRET_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(GROQ_SECRET_PATH, "utf-8"));
      if (parsed?.apiKey && typeof parsed.apiKey === "string") {
        return parsed.apiKey.trim();
      }
    }
  } catch (err) {
    console.warn("Failed reading server Groq key:", err);
  }
  return (process.env.GROQ_API_KEY || process.env.NEXT_PUBLIC_GROQ_API_KEY || "").trim();
}

export function saveServerGroqKey(apiKey: string): void {
  const dir = path.dirname(GROQ_SECRET_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(
    GROQ_SECRET_PATH,
    JSON.stringify({ apiKey: apiKey.trim(), updatedAt: new Date().toISOString() }, null, 2),
    "utf-8"
  );
}

export const GROQ_CHAT_MODELS = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "llama-3.3-70b-versatile",
  "qwen/qwen3.8-27b",
] as const;

export interface GroqCompletionResult {
  ok: boolean;
  status: number;
  model: string;
  content: string;
  errorText?: string;
}

/**
 * Calls Groq OpenAI-compatible chat completions across configured Groq models.
 * Only advances to the next Groq model if the previous model is unavailable/unsupported.
 */
export async function callGroqChatCompletion(
  apiKey: string,
  messages: Array<{ role: string; content: string }>,
  options?: { temperature?: number; max_tokens?: number }
): Promise<GroqCompletionResult> {
  let lastStatus = 502;
  let lastErrorText = "";
  let lastModel: string = GROQ_CHAT_MODELS[0];

  for (const model of GROQ_CHAT_MODELS) {
    lastModel = model;
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: options?.temperature ?? 0.2,
        max_tokens: options?.max_tokens ?? 1500,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      let content = data?.choices?.[0]?.message?.content?.trim() || "";
      content = content.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
      return { ok: true, status: res.status, model, content };
    }

    lastStatus = res.status;
    lastErrorText = await res.text();
    const isModelUnavailable =
      res.status === 404 ||
      res.status === 400 ||
      lastErrorText.includes("model_not_found") ||
      lastErrorText.includes("model_decommissioned");

    if (!isModelUnavailable) {
      return { ok: false, status: lastStatus, model, content: "", errorText: lastErrorText };
    }
  }

  return { ok: false, status: lastStatus, model: lastModel, content: "", errorText: lastErrorText };
}
