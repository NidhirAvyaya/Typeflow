"use client";

import { useMemo, useState } from "react";
import type { KeyStat } from "@/types/typing";

interface KeyDef {
  id: string;
  label: string;
  width?: number; // flex unit
  displayOnly?: boolean;
}

const KEYBOARD_ROWS: KeyDef[][] = [
  [
    { id: "`", label: "`" },
    { id: "1", label: "1" },
    { id: "2", label: "2" },
    { id: "3", label: "3" },
    { id: "4", label: "4" },
    { id: "5", label: "5" },
    { id: "6", label: "6" },
    { id: "7", label: "7" },
    { id: "8", label: "8" },
    { id: "9", label: "9" },
    { id: "0", label: "0" },
    { id: "-", label: "-" },
    { id: "=", label: "=" },
    { id: "Backspace", label: "⌫", width: 1.8, displayOnly: true },
  ],
  [
    { id: "Tab", label: "Tab", width: 1.45, displayOnly: true },
    { id: "q", label: "Q" },
    { id: "w", label: "W" },
    { id: "e", label: "E" },
    { id: "r", label: "R" },
    { id: "t", label: "T" },
    { id: "y", label: "Y" },
    { id: "u", label: "U" },
    { id: "i", label: "I" },
    { id: "o", label: "O" },
    { id: "p", label: "P" },
    { id: "[", label: "[" },
    { id: "]", label: "]" },
    { id: "\\", label: "\\", width: 1.35 },
  ],
  [
    { id: "Caps", label: "Caps", width: 1.75, displayOnly: true },
    { id: "a", label: "A" },
    { id: "s", label: "S" },
    { id: "d", label: "D" },
    { id: "f", label: "F" },
    { id: "g", label: "G" },
    { id: "h", label: "H" },
    { id: "j", label: "J" },
    { id: "k", label: "K" },
    { id: "l", label: "L" },
    { id: ";", label: ";" },
    { id: "'", label: "'" },
    { id: "Enter", label: "Enter", width: 2.05, displayOnly: true },
  ],
  [
    { id: "LShift", label: "Shift", width: 2.25, displayOnly: true },
    { id: "z", label: "Z" },
    { id: "x", label: "X" },
    { id: "c", label: "C" },
    { id: "v", label: "V" },
    { id: "b", label: "B" },
    { id: "n", label: "N" },
    { id: "m", label: "M" },
    { id: ",", label: "," },
    { id: ".", label: "." },
    { id: "/", label: "/" },
    { id: "RShift", label: "Shift", width: 2.55, displayOnly: true },
  ],
  [
    { id: "Ctrl", label: "Ctrl", width: 1.4, displayOnly: true },
    { id: "Alt", label: "Alt", width: 1.4, displayOnly: true },
    { id: "Space", label: "Space", width: 6.8 },
    { id: "RAlt", label: "Alt", width: 1.4, displayOnly: true },
    { id: "RCtrl", label: "Ctrl", width: 1.4, displayOnly: true },
  ],
];

interface KeyboardHeatmapProps {
  keyStats: Record<string, KeyStat>;
  title?: string;
  compact?: boolean;
}

function getKeyTone(stat?: KeyStat) {
  if (!stat || stat.attempts === 0) {
    return {
      bg: "bg-[#15181e]",
      border: "border-white/[0.06]",
      text: "text-[#6c7383]",
      dot: "bg-transparent",
      tier: "No data",
    };
  }
  if (stat.accuracy >= 97) {
    return {
      bg: "bg-[#a3e635]/14",
      border: "border-[#a3e635]/40",
      text: "text-[#d9f99d]",
      dot: "bg-[#a3e635]",
      tier: "Strong",
    };
  }
  if (stat.accuracy >= 92) {
    return {
      bg: "bg-[#38bdf8]/14",
      border: "border-[#38bdf8]/40",
      text: "text-[#bae6fd]",
      dot: "bg-[#38bdf8]",
      tier: "Steady",
    };
  }
  if (stat.accuracy >= 84) {
    return {
      bg: "bg-[#fbbf24]/15",
      border: "border-[#fbbf24]/45",
      text: "text-[#fde68a]",
      dot: "bg-[#fbbf24]",
      tier: "Watch",
    };
  }
  return {
    bg: "bg-[#fb7185]/18",
    border: "border-[#fb7185]/50",
    text: "text-[#fecdd3]",
    dot: "bg-[#fb7185]",
    tier: "Focus",
  };
}

export function KeyboardHeatmap({
  keyStats,
  title = "Interactive Keyboard Heatmap",
  compact = false,
}: KeyboardHeatmapProps) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const weakestKeys = useMemo(
    () =>
      Object.values(keyStats)
        .filter((k) => k.attempts >= 1 && k.errors > 0)
        .sort((a, b) => a.accuracy - b.accuracy || b.errors - a.errors)
        .slice(0, 4),
    [keyStats]
  );

  const activeKeyId = selectedKey ?? weakestKeys[0]?.key ?? null;
  const activeStat = activeKeyId ? keyStats[activeKeyId] : undefined;

  return (
    <div className="tf-card p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <p className="text-xs text-[#7d8596]">
            Hover or click any key to inspect typed count, mistakes, accuracy, and average inter-key interval.
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[#8b92a1]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-[#a3e635]" /> 97%+
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-[#38bdf8]" /> 92–96%
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-[#fbbf24]" /> 84–91%
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-[#fb7185]" /> &lt;84%
          </span>
        </div>
      </div>

      {/* Selected key telemetry strip */}
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0b0d11] px-4 py-2.5 text-xs font-mono">
        {activeKeyId && activeStat ? (
          <>
            <span className="rounded-md border border-white/15 bg-[#181b22] px-2 py-0.5 font-semibold text-white uppercase">
              {activeKeyId === "Space" ? "SPACE" : activeKeyId}
            </span>
            <span className="text-[#8b92a1]">
              Typed <strong className="text-white tabular-nums">{activeStat.attempts}</strong>
            </span>
            <span className="text-[#8b92a1]">
              Errors{" "}
              <strong
                className={`tabular-nums ${
                  activeStat.errors > 0 ? "text-[#fb7185]" : "text-[#a3e635]"
                }`}
              >
                {activeStat.errors}
              </strong>
            </span>
            <span className="text-[#8b92a1]">
              Accuracy{" "}
              <strong className="text-white tabular-nums">{activeStat.accuracy.toFixed(1)}%</strong>
            </span>
            <span className="text-[#8b92a1]">
              Avg Interval{" "}
              <strong className="text-[#38bdf8] tabular-nums">
                {activeStat.avgIntervalMs !== null ? `${activeStat.avgIntervalMs} ms` : "—"}
              </strong>
            </span>
          </>
        ) : (
          <span className="text-[#6d7484]">
            Hover over a key after typing to inspect per-key accuracy and transition timing.
          </span>
        )}
      </div>

      {/* Responsive keyboard grid */}
      <div className="mt-4 overflow-x-auto pb-1">
        <div className={`min-w-[600px] space-y-1.5 ${compact ? "max-w-3xl mx-auto" : ""}`}>
          {KEYBOARD_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="flex gap-1.5">
              {row.map((keyDef) => {
                const stat = keyDef.displayOnly ? undefined : keyStats[keyDef.id];
                const tone = getKeyTone(stat);
                const isSelected = activeKeyId === keyDef.id && !keyDef.displayOnly;
                const widthPct = keyDef.width ?? 1;

                return (
                  <button
                    key={keyDef.id}
                    type="button"
                    disabled={keyDef.displayOnly}
                    onMouseEnter={() => {
                      if (!keyDef.displayOnly) setSelectedKey(keyDef.id);
                    }}
                    onFocus={() => {
                      if (!keyDef.displayOnly) setSelectedKey(keyDef.id);
                    }}
                    onClick={() => {
                      if (!keyDef.displayOnly) setSelectedKey(keyDef.id);
                    }}
                    style={{ flexGrow: widthPct, flexBasis: 0 }}
                    aria-label={
                      keyDef.displayOnly
                        ? keyDef.label
                        : `${keyDef.label} key: ${
                            stat
                              ? `${stat.accuracy}% accuracy, ${stat.attempts} typed, ${stat.errors} errors`
                              : "no data"
                          }`
                    }
                    className={`relative flex flex-col items-center justify-center rounded-lg border font-mono transition-all ${
                      compact ? "h-10 text-xs" : "h-12 sm:h-13 text-xs sm:text-[13px]"
                    } ${
                      keyDef.displayOnly
                        ? "bg-[#101216] border-white/[0.04] text-[#4b5160] cursor-default"
                        : `${tone.bg} ${tone.border} ${tone.text} cursor-pointer hover:scale-[1.03] hover:brightness-110`
                    } ${isSelected ? "ring-2 ring-[#38bdf8]/70 z-10" : ""}`}
                  >
                    <span className="font-semibold leading-none">{keyDef.label}</span>
                    {!keyDef.displayOnly && stat && stat.attempts > 0 && (
                      <span className="mt-1 text-[9px] leading-none opacity-80 tabular-nums">
                        {Math.round(stat.accuracy)}%
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
