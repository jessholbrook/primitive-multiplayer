"use client";

interface PresenceBarProps {
  aiVisible: boolean;
  onToggleAI: () => void;
  aiAnalyzing: boolean;
}

export default function PresenceBar({
  aiVisible,
  onToggleAI,
  aiAnalyzing,
}: PresenceBarProps) {
  return (
    <div
      className={`flex items-center justify-between px-6 py-3 rounded-xl mb-6 transition-all duration-700 ${
        aiVisible
          ? "bg-[#16162a] border border-violet-500/20"
          : "bg-[#16162a]/50 border border-gray-700/30"
      }`}
    >
      {/* Presence indicators */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          {/* User avatar */}
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
          <span className="text-sm text-gray-300">You</span>
        </div>

        {aiVisible && (
          <>
            <span className="text-gray-600 text-sm">+</span>
            <div className="flex items-center gap-2 fade-in">
              {/* Claude avatar */}
              <div
                className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${
                  aiAnalyzing
                    ? "bg-violet-400 shadow-[0_0_12px_rgba(139,92,246,0.7)] scale-125"
                    : "bg-violet-400 shadow-[0_0_8px_rgba(139,92,246,0.5)]"
                }`}
              />
              <span className="text-sm text-violet-300">Claude</span>
              {aiAnalyzing && (
                <span className="text-xs text-violet-400/70 ml-1 animate-pulse">
                  analyzing...
                </span>
              )}
            </div>
          </>
        )}

        <span className="text-sm text-gray-500 ml-2">
          {aiVisible ? "are editing together" : "— editing alone"}
        </span>
      </div>

      {/* Toggle */}
      <button
        onClick={onToggleAI}
        className={`relative flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-500 cursor-pointer ${
          aiVisible
            ? "bg-violet-500/20 text-violet-300 hover:bg-violet-500/30 border border-violet-500/30"
            : "bg-gray-700/30 text-gray-500 hover:bg-gray-700/50 border border-gray-600/30"
        }`}
      >
        {/* Toggle dot */}
        <div
          className={`w-3 h-3 rounded-full transition-all duration-500 ${
            aiVisible
              ? "bg-violet-400 shadow-[0_0_8px_rgba(139,92,246,0.6)]"
              : "bg-gray-600"
          }`}
        />
        {aiVisible ? "Hide AI" : "Show AI"}
      </button>
    </div>
  );
}
