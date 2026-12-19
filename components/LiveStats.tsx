"use client";

import type { LiveMetrics } from "@/types/typing";

interface LiveStatsProps {
  metrics: LiveMetrics;
  modeType: "time" | "words";
  started: boolean;
}

export function LiveStats({ metrics, modeType, started }: LiveStatsProps) {
  const items = [
    {
      label: "WPM",
      value: started ? metrics.wpm.toFixed(1) : "—",
      accent: "text-[#38bdf8]",
    },
    {
      label: "RAW",
      value: started ? metrics.rawWpm.toFixed(1) : "—",
      accent: "text-[#d4d8e1]",
    },
    {
      label: "ACC",
      value: started ? `${metrics.accuracy.toFixed(1)}%` : "—",
      accent:
        metrics.accuracy >= 96
          ? "text-[#a3e635]"
          : metrics.accuracy >= 90
          ? "text-[#fbbf24]"
          : "text-[#fb7185]",
    },
    {
      label: "CPM",
      value: started ? `${metrics.cpm}` : "—",
      accent: "text-[#c5cad4]",
    },
    {
      label: "ERRORS",
      value: started ? `${metrics.errorCount}` : "0",
      accent: metrics.errorCount > 0 ? "text-[#fb7185]" : "text-[#8b92a1]",
    },
    {
      label: "OK / BAD",
      value: started ? `${metrics.correctChars}/${metrics.incorrectChars}` : "0/0",
      accent: "text-[#9ca3b2]",
    },
    {
      label: modeType === "time" ? "LEFT" : "TIME",
      value:
        modeType === "time" && metrics.remainingSec !== null
          ? `${Math.ceil(metrics.remainingSec)}s`
          : `${metrics.elapsedSec.toFixed(0)}s`,
      accent:
        modeType === "time" && metrics.remainingSec !== null && metrics.remainingSec <= 5 && started
          ? "text-[#fb7185]"
          : "text-[#a78bfa]",
    },
  ];

  return (
    <div
      className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-7"
      role="status"
      aria-label="Live typing statistics"
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-white/[0.07] bg-[#111317]/90 px-3 py-2.5 transition-colors"
        >
          <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#6d7484]">
            {item.label}
          </div>
          <div className={`mt-1 text-lg font-semibold font-mono tabular-nums leading-none ${item.accent}`}>
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
}
