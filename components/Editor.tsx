"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import GhostCursor from "./GhostCursor";
import InlineSuggestion, { Suggestion } from "./InlineSuggestion";

const SAMPLE_TEXT = `The Future of Human-AI Collaboration

The way we work is changing. Artificial intelligence is no longer a distant concept confined to research labs — it's becoming a daily collaborator in creative and professional work.

But most AI tools today still feel like talking to a machine. You type a prompt, wait for a response, and then copy-paste the output. There's a fundamental disconnect between how humans work and how AI assists.

What if AI could sit alongside you instead? Not as a tool you invoke, but as a presence you feel. A co-author who reads over your shoulder, notices when a sentence could be sharper, and gently suggests improvements without interrupting your flow.

This is the multiplayer future. The cursor that moves alongside yours. The suggestion that appears before you realize you need it. The feeling of never writing alone.

The technology exists today to make this real. Language models can understand context, tone, and intent. They can offer suggestions that feel thoughtful rather than mechanical. The missing piece isn't capability — it's design.

We need to stop building AI tools that feel like chatbots and start building experiences that feel like collaboration. The difference is profound: one is transactional, the other is transformational.`;

interface SuggestionResponse {
  suggestions: Array<{
    start: number;
    end: number;
    original: string;
    replacement: string;
    reason: string;
  }>;
  cursorTarget: number;
  cursorReason: string;
}

interface EditorProps {
  aiVisible: boolean;
  onAnalyzingChange: (analyzing: boolean) => void;
}

export default function Editor({ aiVisible, onAnalyzingChange }: EditorProps) {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [ghostTarget, setGhostTarget] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [ghostReason, setGhostReason] = useState("");
  const [cursorPosition, setCursorPosition] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const mirrorRef = useRef<HTMLDivElement>(null);

  // Notify parent of analyzing state
  useEffect(() => {
    onAnalyzingChange(isAnalyzing);
  }, [isAnalyzing, onAnalyzingChange]);

  // Calculate pixel position from character index using a hidden mirror div
  const getPositionFromIndex = useCallback(
    (index: number): { top: number; left: number } | null => {
      const textarea = textareaRef.current;
      const mirror = mirrorRef.current;
      if (!textarea || !mirror) return null;

      // Copy textarea styles to mirror
      const computed = window.getComputedStyle(textarea);
      mirror.style.width = computed.width;
      mirror.style.fontSize = computed.fontSize;
      mirror.style.fontFamily = computed.fontFamily;
      mirror.style.lineHeight = computed.lineHeight;
      mirror.style.letterSpacing = computed.letterSpacing;
      mirror.style.wordSpacing = computed.wordSpacing;
      mirror.style.padding = computed.padding;
      mirror.style.border = computed.border;
      mirror.style.boxSizing = computed.boxSizing;
      mirror.style.whiteSpace = "pre-wrap";
      mirror.style.wordWrap = "break-word";
      mirror.style.overflowWrap = "break-word";
      mirror.style.position = "absolute";
      mirror.style.visibility = "hidden";
      mirror.style.top = "0";
      mirror.style.left = "0";

      // Insert text up to the index, then a span marker
      const textBefore = text.substring(0, index);
      const marker = document.createElement("span");
      marker.textContent = "|";

      mirror.textContent = "";
      const textNode = document.createTextNode(textBefore);
      mirror.appendChild(textNode);
      mirror.appendChild(marker);

      const markerRect = marker.getBoundingClientRect();
      const mirrorRect = mirror.getBoundingClientRect();

      return {
        top: markerRect.top - mirrorRect.top - textarea.scrollTop,
        left: markerRect.left - mirrorRect.left,
      };
    },
    [text]
  );

  // Fetch suggestions from API
  const fetchSuggestions = useCallback(
    async (currentText: string, cursorPos: number) => {
      if (!aiVisible) return;

      setIsAnalyzing(true);
      try {
        const response = await fetch("/api/suggest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: currentText,
            cursorPosition: cursorPos,
          }),
        });

        if (!response.ok) {
          console.error("Suggest API returned", response.status);
          return;
        }

        const data: SuggestionResponse = await response.json();

        // Convert to Suggestion objects with IDs
        const newSuggestions: Suggestion[] = data.suggestions.map(
          (s, i) => ({
            ...s,
            id: `${Date.now()}-${i}`,
          })
        );

        setSuggestions(newSuggestions);

        // Move ghost cursor to the target position
        if (data.cursorTarget !== undefined) {
          const pos = getPositionFromIndex(data.cursorTarget);
          if (pos) {
            setGhostTarget(pos);
            setGhostReason(data.cursorReason || "");
          }
        }
      } catch (err) {
        console.error("Failed to fetch suggestions:", err);
      } finally {
        setIsAnalyzing(false);
      }
    },
    [aiVisible, getPositionFromIndex]
  );

  // Debounced text change handler
  const handleTextChange = useCallback(
    (newText: string) => {
      setText(newText);

      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      if (aiVisible) {
        debounceRef.current = setTimeout(() => {
          const pos = textareaRef.current?.selectionStart ?? 0;
          fetchSuggestions(newText, pos);
        }, 1500);
      }
    },
    [aiVisible, fetchSuggestions]
  );

  // Track cursor position
  const handleSelect = useCallback(() => {
    if (textareaRef.current) {
      setCursorPosition(textareaRef.current.selectionStart);
    }
  }, []);

  // Clear suggestions when AI is hidden
  useEffect(() => {
    if (!aiVisible) {
      setSuggestions([]);
      setGhostTarget(null);
      setGhostReason("");
    }
  }, [aiVisible]);

  // Trigger initial analysis after mount if AI is visible
  useEffect(() => {
    if (aiVisible && suggestions.length === 0) {
      const timer = setTimeout(() => {
        fetchSuggestions(text, 0);
      }, 2000);
      return () => clearTimeout(timer);
    }
    // Only run on mount or when aiVisible toggles on
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiVisible]);

  // Accept a suggestion: replace original text with replacement
  const handleAccept = useCallback(
    (suggestion: Suggestion) => {
      const newText =
        text.substring(0, suggestion.start) +
        suggestion.replacement +
        text.substring(suggestion.end);
      setText(newText);
      setSuggestions((prev) => prev.filter((s) => s.id !== suggestion.id));
    },
    [text]
  );

  // Reject a suggestion: just remove it
  const handleReject = useCallback((suggestion: Suggestion) => {
    setSuggestions((prev) => prev.filter((s) => s.id !== suggestion.id));
  }, []);

  // Build the overlay content with inline suggestions
  const renderOverlay = () => {
    if (suggestions.length === 0) {
      return null;
    }

    // Sort suggestions by start position
    const sorted = [...suggestions].sort((a, b) => a.start - b.start);

    const parts: React.ReactNode[] = [];
    let lastIndex = 0;

    sorted.forEach((suggestion) => {
      // Text before this suggestion
      if (suggestion.start > lastIndex) {
        parts.push(
          <span key={`text-${lastIndex}`} className="invisible">
            {text.substring(lastIndex, suggestion.start)}
          </span>
        );
      }

      // The suggestion itself
      parts.push(
        <InlineSuggestion
          key={suggestion.id}
          suggestion={suggestion}
          onAccept={handleAccept}
          onReject={handleReject}
        />
      );

      lastIndex = suggestion.end;
    });

    // Remaining text
    if (lastIndex < text.length) {
      parts.push(
        <span key={`text-${lastIndex}`} className="invisible">
          {text.substring(lastIndex)}
        </span>
      );
    }

    return parts;
  };

  // Sync scroll between textarea and overlay
  const handleScroll = () => {
    if (textareaRef.current && overlayRef.current) {
      overlayRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  return (
    <div className="relative w-full">
      {/* Hidden mirror div for position calculation */}
      <div
        ref={mirrorRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          visibility: "hidden",
          pointerEvents: "none",
          zIndex: -1,
        }}
      />

      {/* Editor container */}
      <div
        className={`relative rounded-xl border transition-all duration-700 ${
          aiVisible
            ? "border-violet-500/20 shadow-[0_0_30px_rgba(139,92,246,0.08)]"
            : "border-gray-700/30 shadow-none"
        }`}
      >
        {/* Suggestion overlay — positioned on top of textarea */}
        <div
          ref={overlayRef}
          className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl"
          style={{
            padding: "24px",
            fontFamily: "var(--font-geist-sans), Arial, Helvetica, sans-serif",
            fontSize: "15px",
            lineHeight: "1.75",
            letterSpacing: "normal",
            wordSpacing: "normal",
            whiteSpace: "pre-wrap",
            wordWrap: "break-word",
            overflowWrap: "break-word",
          }}
        >
          <div className="pointer-events-auto">{renderOverlay()}</div>
        </div>

        {/* Ghost cursor */}
        <GhostCursor
          targetPosition={ghostTarget}
          visible={aiVisible}
          reason={ghostReason}
        />

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          onSelect={handleSelect}
          onScroll={handleScroll}
          className="w-full min-h-[500px] p-6 bg-transparent text-[#e2e8f0] resize-none outline-none rounded-xl"
          style={{
            fontFamily: "var(--font-geist-sans), Arial, Helvetica, sans-serif",
            fontSize: "15px",
            lineHeight: "1.75",
            letterSpacing: "normal",
            wordSpacing: "normal",
            caretColor: "#34d399",
          }}
          spellCheck={false}
        />

        {/* Subtle gradient at bottom when AI is active */}
        {aiVisible && (
          <div
            className="absolute bottom-0 left-0 right-0 h-8 pointer-events-none rounded-b-xl"
            style={{
              background:
                "linear-gradient(to top, rgba(139, 92, 246, 0.03), transparent)",
            }}
          />
        )}
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between mt-3 px-2 text-xs text-gray-500">
        <span>
          {text.length} characters &middot; {text.split(/\s+/).length} words
        </span>
        <span>
          Cursor at position {cursorPosition}
          {aiVisible && suggestions.length > 0 && (
            <span className="text-violet-400/70 ml-3">
              {suggestions.length} suggestion
              {suggestions.length !== 1 ? "s" : ""}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
