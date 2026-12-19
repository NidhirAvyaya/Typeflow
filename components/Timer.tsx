"use client";

import { Clock } from "lucide-react";

interface TimerProps {
  modeType: "time" | "words";
  elapsedSec: number;
  remainingSec: number | null;
  started: boolean;
  progressWords?: { completed: number; total: number };
}

export function Timer({
  modeType,
  elapsedSec,
  remainingSec,
  started,
  progressWords,
}: TimerProps) {
  const displayRemaining =
    modeType === "time" && remainingSec !== null
      ? `${Math.ceil(remainingSec)}s`
      : progressWords
      ? `${progressWords.completed}/${progressWords.total}`
      : "—";

  const isUrgent = modeType === "time" && started && remainingSec !== null && remainingSec <= 5;

  return (
    <div className="flex items-center gap-4 font-mono tabular-nums">
      <div
        className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
          isUrgent
            ? "border-[#fb7185]/50 bg-[#fb7185]/10 text-[#fb7185]"
            : started
            ? "border-[#38bdf8]/35 bg-[#38bdf8]/10 text-[#38bdf8]"
            : "border-white/[0.08] bg-[#111317] text-[#c5cad4]"
        }`}
        aria-live="polite"
      >
        <Clock className="h-3.5 w-3.5 opacity-80" />
        <span>{displayRemaining}</span>
      </div>
      <span className="text-xs text-[#6d7484]">
        Elapsed {elapsedSec.toFixed(1)}s
      </span>
    </div>
  );
}
