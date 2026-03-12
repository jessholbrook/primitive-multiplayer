"use client";

import { useState } from "react";

export interface Suggestion {
  start: number;
  end: number;
  original: string;
  replacement: string;
  reason: string;
  id: string;
}

interface InlineSuggestionProps {
  suggestion: Suggestion;
  onAccept: (suggestion: Suggestion) => void;
  onReject: (suggestion: Suggestion) => void;
}

export default function InlineSuggestion({
  suggestion,
  onAccept,
  onReject,
}: InlineSuggestionProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <span
      className="suggestion-enter inline relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Original text with strikethrough */}
      <span
        className="line-through decoration-red-400/60 text-red-300/60"
        style={{ textDecorationThickness: "2px" }}
      >
        {suggestion.original}
      </span>

      {/* Replacement text */}
      <span
        className="ml-0.5 text-emerald-300/90 font-medium"
        style={{
          background: "rgba(52, 211, 153, 0.08)",
          borderRadius: "2px",
          padding: "0 2px",
        }}
      >
        {suggestion.replacement}
      </span>

      {/* Hover controls */}
      {hovered && (
        <span
          className="absolute -top-8 left-0 flex items-center gap-1 z-30 suggestion-enter"
          style={{ whiteSpace: "nowrap" }}
        >
          {/* Reason tooltip */}
          <span
            className="px-2 py-1 rounded text-[11px]"
            style={{
              background: "rgba(30, 30, 60, 0.95)",
              border: "1px solid rgba(139, 92, 246, 0.3)",
              color: "rgba(196, 167, 255, 0.9)",
              maxWidth: "250px",
              whiteSpace: "normal",
            }}
          >
            {suggestion.reason}
          </span>

          {/* Accept button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAccept(suggestion);
            }}
            className="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors cursor-pointer"
          >
            Accept
          </button>

          {/* Reject button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onReject(suggestion);
            }}
            className="px-2 py-0.5 rounded text-[11px] font-medium bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30 transition-colors cursor-pointer"
          >
            Reject
          </button>
        </span>
      )}
    </span>
  );
}
