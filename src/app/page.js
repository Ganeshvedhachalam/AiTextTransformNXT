"use client";
import { useState, useRef } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";

/** Heuristic: treat as Markdown only when common markers are present (API does not send an explicit type). */
function outputLooksLikeMarkdown(text) {
  if (!text || typeof text !== "string") return false;
  const t = text.trim();
  if (!t) return false;

  if (/\*\*[^*\n]+\*\*/.test(t) || /__[^_\n]+__/.test(t)) return true;
  if (/^#{1,6}\s/m.test(t)) return true;
  if (/\[[^\]]+\]\([^)]+\)/.test(t)) return true;
  if (/```[\s\S]*```/.test(t)) return true;
  if (/^\s*[-*+]\s+\S/m.test(t)) return true;
  if (/^\s*\d+\.\s+\S/m.test(t)) return true;
  if (/(\*|_)[^\s*_][^*\n]*?\1/.test(t)) return true;

  return false;
}

const markdownComponents = {
  p: ({ children }) => (
    <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-zinc-50">{children}</strong>
  ),
  em: ({ children }) => (
    <em className="italic text-zinc-200">{children}</em>
  ),
  ul: ({ children }) => (
    <ul className="my-2 list-disc space-y-1 pl-5">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-2 list-decimal space-y-1 pl-5">{children}</ol>
  ),
  li: ({ children }) => (
    <li className="leading-relaxed">{children}</li>
  ),
  h1: ({ children }) => (
    <h1 className="mb-2 text-lg font-semibold">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-2 text-base font-semibold">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-1 text-sm font-semibold">{children}</h3>
  ),
};

export default function Home() {
  const [mode, setMode] = useState("summarize");
  const [tone, setTone] = useState("");
  const [target, setTarget] = useState("");
  const [inpText, setInpText] = useState("");
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");
  const transformInFlight = useRef(false);

  const Modes = [
    { key: "summarize", label: "Summarize" },
    { key: "rewrite", label: "Rewrite" },
    { key: "translate", label: "Translate" },
  ];

  function loadSample() {
    setInpText(
      "This is sample text : I built a next js website which transforms the text based on the tone and target language we choose using ai api",
    );
  }
  const handleClear = () => {
    setInpText("");
    setOutput("");
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
  };

  const handleTransform = async () => {
    if (transformInFlight.current) return;
    transformInFlight.current = true;
    setLoading(true);
    setOutput("");

    //api call to transform

    try {
      const apiResponse = await axios.post("/api/transform", {
        input: inpText,
        mode: mode,
        tone: tone,
        target: target
      })

      if (apiResponse.status !== 200) {
        setOutput("Request failed. Please try again.");
        return;
      }

      const data = apiResponse.data

      setOutput(data.output)


    } catch (error) {
      const apiData = error?.response?.data;
      const detail =
        typeof apiData?.details === "object" && apiData?.details?.message
          ? apiData.details.message
          : apiData?.details;
      const msg =
        apiData?.error ||
        detail ||
        error?.message ||
        "Something went wrong.";
      setOutput(`Error: ${msg}`);
      console.error("Error transforming text:", error);
    } finally {
      transformInFlight.current = false;
      setLoading(false);
    }
  };
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-50">
      <div className="mx-auto max-w-4xl px-4 py-10">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight">
            AI Text Transformers
          </h1>
          <p className="mt-2 text-zinc-300">
            Summarize, rewrite, and translate
          </p>
        </header>

        {/* Card */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
          {/* Mode buttons + actions */}
          <div className="flex flex-wrap items-center gap-2">
            {Modes.map((modeObj) => (
              <button
                key={modeObj.key}
                className={[
                  "rounded-full  px-4 py-2 text-sm font-medium text-zinc-900 transition",
                  modeObj.key === mode
                    ? "bg-zinc-100 text-zinc-900 hover:bg-amber-200"
                    : "bg-zinc-800 text-zinc-200 hover:bg-zinc-700",
                ].join(" ")}
                onClick={() => setMode(modeObj.key)}
              >
                {modeObj.label}
              </button>
            ))}

            {/* <button className="rounded-full bg-zinc-100 px-4 py-2 text-sm font-medium  transition">
              Summarize
            </button>
            <button className="rounded-full bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:bg-zinc-700">
              Rewrite
            </button>
            <button className="rounded-full bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:bg-zinc-700">
              Translate
            </button> */}

            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={loadSample}
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-800"
              >
                Load sample
              </button>
              <button
                onClick={handleClear}
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-800"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Two-column layout */}
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {/* Left: Input */}
            <div className="space-y-3">
              <label className="text-sm text-zinc-300">Input</label>
              <textarea
                value={inpText}
                onChange={(e) => setInpText(e.target.value)}
                placeholder="Paste your text here…"
                className="h-64 w-full resize-none rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm text-zinc-100 outline-none focus:border-zinc-500"
              />

              {/* Tone dropdown (for Rewrite mode) */}

              {mode === "rewrite" && (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-zinc-300">Tone</span>
                  <select
                    className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm text-zinc-100"
                    onChange={(e) => setTone(e.target.value)}
                    value={tone}
                  >
                    <option value="" disabled>
                      select the Tone
                    </option>
                    <option value="Simple">Simple</option>
                    <option value="Professional">Professional</option>
                    <option value="Friendly">Friendly</option>
                    <option value="Funny">Funny</option>
                  </select>
                </div>
              )}

              {/* Target language (for Translate mode) */}

              {mode === "translate" && (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-zinc-300">Target</span>
                  <select
                    className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm text-zinc-100"
                    onChange={(e) => setTarget(e.target.value)}
                    value={target}
                  >
                    <option value="" disabled>
                      select the language
                    </option>
                    <option value="tamil">Tamil</option>
                    <option value="english">English</option>
                  </select>
                </div>
              )}
              {/* Transform button */}
              <button
                type="button"
                disabled={loading}
                onClick={handleTransform}
                className="w-full rounded-2xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Thinking…" : "Transform"}
              </button>
            </div>

            {/* Right: Output */}
            <div className="space-y-3">
              <label className="text-sm text-zinc-300">Output</label>
              <div
                className={
                  output && outputLooksLikeMarkdown(output)
                    ? "h-64 overflow-auto rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm text-zinc-100 [&_a]:text-emerald-400 [&_a]:underline [&_code]:rounded [&_code]:bg-zinc-800 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-xs [&_li]:my-0.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
                    : "h-64 overflow-auto whitespace-pre-wrap rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm leading-relaxed text-zinc-100"
                }
              >
                {output ? (
                  outputLooksLikeMarkdown(output) ? (
                    <ReactMarkdown components={markdownComponents}>
                      {output}
                    </ReactMarkdown>
                  ) : (
                    output
                  )
                ) : (
                  <span className="text-zinc-500">
                    Your transformed text will appear here
                  </span>
                )}
              </div>
              <button
                onClick={handleCopy}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-800"
              >
                Copy
              </button>
              <p className="text-xs text-zinc-500">
                Tip: Use “Load sample” for quick demos.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-8 text-xs text-zinc-500"></footer>
      </div>
    </main>
  );
}
