import { GoogleGenerativeAI } from "@google/generative-ai";

function buildInstructions(mode, tone, target) {
  let base = `You are an expert in text generation. Transform text concisely and precisely.
        You may use Markdown for structure (lists, bold) when it improves readability .`;

  if (mode === "summarize") {
    base += " Summarize the given text in at most 5 bullet points.";
  } else if (mode === "rewrite") {
    base += ` Rewrite the given text in a ${tone || "simple"} tone while preserving meaning and context.`;
  } else {
    base += ` Translate the given text to ${target || "common english"}. Do not change person names or product names.`;
  }

  return base;
}

async function generateWithRetry(model, prompt) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await model.generateContent(prompt);
    } catch (error) {
      const isTransient = error?.status === 500 || error?.status === 503;
      if (!isTransient || attempt === 1) throw error;
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { input, mode, tone, target } = body;
    const cleanedInput = input ? input.trim() : "";

    if (!cleanedInput) {
      return Response.json(
        { error: "Input text is required" },
        { status: 400 },
      );
    }

    if (!process.env.GOOGLE_API_KEY) {
      return Response.json(
        { error: "GOOGLE_API_KEY is missing in .env.local" },
        { status: 500 },
      );
    }

    const GoogleModel = process.env.GOOGLE_MODEL || "gemini-3.6-flash";
    const client = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
    const model = client.getGenerativeModel({ model: GoogleModel });
    const instructions = buildInstructions(mode, tone, target);
    const prompt = `Instruction: ${instructions}\nInput:${cleanedInput}`;
    const result = await generateWithRetry(model, prompt);
    const response = result.response.text();

    // console.log("raw response", result.response.text());
    console.log("response", response);
    return Response.json({ output: response || "" });
  } catch (err) {
    const details = {
      name: err?.name || null,
      message: err?.message || String(err),
      status: err?.status || null,
      code: err?.code || null,
      type: err?.type || null,
    };

    const msg = details.message || "";
    const isRateOrQuota =
      err?.status === 429 ||
      /429|Too Many Requests|quota exceeded|rate limit/i.test(msg);

    if (isRateOrQuota) {
      console.warn("[/api/transform] Gemini quota/rate limit", details.message);
      return Response.json(
        {
          error:
            "Gemini free-tier limit reached (often ~20 requests/day per model). Wait and try again, pick another model via GOOGLE_MODEL, or enable billing in Google AI Studio.",
          details,
        },
        { status: 429 },
      );
    }

    if (err?.status === 500 || err?.status === 503) {
      console.warn("[/api/transform] Gemini temporarily unavailable", details.message);
      return Response.json(
        {
          error: "The AI service is temporarily unavailable. Please try again.",
          details,
        },
        { status: 503 },
      );
    }

    console.error("[/api/transform] request failed", err);
    return Response.json({ error: "server error", details }, { status: 500 });
  }
}
