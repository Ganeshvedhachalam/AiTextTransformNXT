"use client";
import { useState } from "react";

export default function Home() {
  const [mode, setMode] = useState("summarize");
  const [tone, setTone] = useState("");
  const [target, setTarget] = useState("");
  const [inpText, setInpText] = useState("");
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");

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
    await navigator.clipboard.write(output);
  };

  const handleTransform = async () => {
    setLoading(true);
    setOutput("");
    const resolvedmessage = await new Promise((resolve) =>
      setTimeout(() => {
        resolve("resolved the promise");
        console.log("resolved log message");
      }, 2000),
    );
    console.log("log mess", resolvedmessage);

    if (mode == "summarize") {
      setOutput("summarized text");
    } else if (mode == "rewrite") {
      setOutput(tone + "rewriting");
    } else {
      if (target == "tamil") {
        setOutput("tamil out put ra");
      } else {
        setOutput("english output buddy");
      }
    }
    setLoading(false);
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
                onClick={handleTransform}
                className="w-full rounded-2xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-300"
              >
                {loading ? "Thinking" : "Transform"}
              </button>
            </div>

            {/* Right: Output */}
            <div className="space-y-3">
              <label className="text-sm text-zinc-300">Output</label>
              <div className="h-64 overflow-auto whitespace-pre-wrap rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm text-zinc-100">
                <span className="text-zinc-500">
                  {output ? output : "Your transformed text will appear here"}
                </span>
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
