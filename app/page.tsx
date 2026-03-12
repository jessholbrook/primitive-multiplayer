"use client";

import { useState, useCallback } from "react";
import Editor from "../components/Editor";
import PresenceBar from "../components/PresenceBar";

export default function Home() {
  const [aiVisible, setAiVisible] = useState(true);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);

  const handleToggleAI = useCallback(() => {
    setAiVisible((prev) => !prev);
  }, []);

  const handleAnalyzingChange = useCallback((analyzing: boolean) => {
    setAiAnalyzing(analyzing);
  }, []);

  return (
    <div className="min-h-screen" style={{ background: "#1a1a2e" }}>
      <div className="max-w-4xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1
            className="text-2xl font-semibold tracking-tight"
            style={{ color: "#e2e8f0" }}
          >
            Multiplayer
          </h1>
          <p className="text-sm mt-1" style={{ color: "#94a3b8" }}>
            Write with an AI co-author. The ghost cursor shows where Claude is
            reading. Suggestions appear inline as you pause.
          </p>
        </div>

        {/* Presence bar */}
        <PresenceBar
          aiVisible={aiVisible}
          onToggleAI={handleToggleAI}
          aiAnalyzing={aiAnalyzing}
        />

        {/* Editor */}
        <Editor
          aiVisible={aiVisible}
          onAnalyzingChange={handleAnalyzingChange}
        />

        {/* Footer hint */}
        <div
          className="mt-6 text-center text-xs"
          style={{ color: "#4a5568" }}
        >
          {aiVisible
            ? "Pause typing to trigger AI analysis. Hover suggestions to accept or reject."
            : "AI is hidden. Toggle it back to feel the difference."}
        </div>
      </div>
    </div>
  );
}
