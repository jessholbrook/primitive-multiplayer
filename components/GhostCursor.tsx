"use client";

import { useEffect, useState } from "react";

interface GhostCursorProps {
  targetPosition: { top: number; left: number } | null;
  visible: boolean;
  reason?: string;
}

export default function GhostCursor({
  targetPosition,
  visible,
  reason,
}: GhostCursorProps) {
  const [currentPos, setCurrentPos] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [showLabel, setShowLabel] = useState(false);

  useEffect(() => {
    if (targetPosition && visible) {
      // Small delay before moving to new position for natural feel
      const timer = setTimeout(() => {
        setCurrentPos(targetPosition);
        setShowLabel(true);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [targetPosition, visible]);

  // Hide label after a few seconds
  useEffect(() => {
    if (showLabel && reason) {
      const timer = setTimeout(() => setShowLabel(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [showLabel, reason]);

  if (!visible || !currentPos) return null;

  return (
    <div
      className="absolute pointer-events-none z-20 ghost-cursor"
      style={{
        top: currentPos.top,
        left: currentPos.left,
        transition: "top 0.8s cubic-bezier(0.4, 0, 0.2, 1), left 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      {/* Cursor line */}
      <div
        className="w-[2px] h-[20px] rounded-full"
        style={{
          background:
            "linear-gradient(to bottom, rgba(139, 92, 246, 0.9), rgba(139, 92, 246, 0.4))",
          boxShadow: "0 0 8px rgba(139, 92, 246, 0.6)",
        }}
      />

      {/* Label */}
      <div
        className="absolute left-1 -top-5 flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium whitespace-nowrap"
        style={{
          background: "rgba(139, 92, 246, 0.2)",
          color: "rgba(196, 167, 255, 0.9)",
          border: "1px solid rgba(139, 92, 246, 0.3)",
        }}
      >
        <div className="w-1.5 h-1.5 rounded-full bg-violet-400" />
        Claude
      </div>

      {/* Reason tooltip */}
      {showLabel && reason && (
        <div
          className="absolute left-0 top-6 px-2 py-1 rounded text-[11px] whitespace-nowrap suggestion-enter"
          style={{
            background: "rgba(139, 92, 246, 0.15)",
            color: "rgba(196, 167, 255, 0.8)",
            border: "1px solid rgba(139, 92, 246, 0.2)",
            maxWidth: "200px",
            whiteSpace: "normal",
          }}
        >
          {reason}
        </div>
      )}
    </div>
  );
}
