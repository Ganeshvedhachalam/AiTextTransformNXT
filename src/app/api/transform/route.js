import { GoogleGenerativeAI } from "@google/generative-ai";

function buildInstructions(mode, tone, target) {
    let base =
        `You are an expert in text generation. Transform text concisely and precisely.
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

export async function POST(req) {
    try {
        const body = await req.json();
        const { input, mode, tone, target } = body;
        const cleanedInput = input ? input.trim() : "";

        if (!cleanedInput) {
            return Response.json({ error: "Input text is required" }, { status: 400 });
        }

        if (!process.env.GOOGLE_API_KEY) {
            return Response.json(
                { error: "GOOGLE_API_KEY is missing in .env.local" },
                { status: 500 }
            );
        }

        // Use a current model id; `gemini-1.5-flash` often 404s on v1beta. Override with GOOGLE_MODEL in .env.local.
        const GoogleModel = process.env.GOOGLE_MODEL || "gemini-flash-latest";
        const client = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
        const model = client.getGenerativeModel({ model: GoogleModel });
        const instructions = buildInstructions(mode, tone, target);
        const prompt = `Instruction: ${instructions}\nInput:${cleanedInput}`;
        const result = await model.generateContent(prompt);
        const response = result.response.text();

        // console.log("raw response", result.response.text());
        console.log("response", response);
        return Response.json({ output: response || "" });
    } catch (err) {
        console.log("error", err);
        const details = {
            name: err?.name || null,
            message: err?.message || String(err),
            status: err?.status || null,
            code: err?.code || null,
            type: err?.type || null,
        };
        console.error("[/api/transform] request failed", err);
        return Response.json({ error: "server error", details: details }, { status: 500 });
    }
}