"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, Play, Sparkles, Clock } from "lucide-react";
import { useUserData } from "@/lib/useUserData";
import { buildPersonalizedDrills } from "@/lib/practice";
import type { PracticeDrill } from "@/types/typing";
import { TypingEngine } from "@/components/TypingEngine";

export default function PracticePage() {
  const { data, hydrated } = useUserData();
  const [activeDrill, setActiveDrill] = useState<PracticeDrill | null>(null);

  const drills = useMemo(
    () => buildPersonalizedDrills(hydrated ? data.results : []),
    [data.results, hydrated]
  );

  if (activeDrill) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={() => setActiveDrill(null)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8b92a1] transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to all drills
            </button>
            <h1 className="mt-2 text-2xl font-semibold text-white">{activeDrill.title}</h1>
            <p className="mt-0.5 text-xs text-[#8b92a1]">{activeDrill.reason}</p>
          </div>
          <span className="rounded-full border border-[#a78bfa]/30 bg-[#a78bfa]/15 px-3 py-1 text-[11px] font-mono text-[#ddd6fe]">
            {activeDrill.focusTag}
          </span>
        </div>

        <TypingEngine
          key={activeDrill.id}
          initialConfig={{
            modeType: "words",
            category: "custom",
            difficulty: activeDrill.difficulty,
            wordCount: activeDrill.passage.trim().split(/\s+/).length,
            customText: activeDrill.passage,
            label: activeDrill.title,
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#a3e635]">
            Targeted Training
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Personalised Practice
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#8b92a1]">
            {data.results.length > 0
              ? "Drills are automatically prioritized using your recorded confusion pairs, weakest keys, punctuation accuracy, and slowest transitions."
              : "Start with core foundation drills below. Once you complete a typing test, TypeFlow will generate personalized drills directly from your error patterns."}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {drills.map((drill) => (
          <div
            key={drill.id}
            className="tf-card flex flex-col justify-between p-5 transition-colors hover:border-white/[0.16]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-[0.08em] ${
                    drill.priority === "high"
                      ? "border-[#a3e635]/35 bg-[#a3e635]/12 text-[#bef264]"
                      : "border-white/[0.09] bg-white/[0.04] text-[#9ca3b2]"
                  }`}
                >
                  {drill.priority === "high" && <Sparkles className="h-2.5 w-2.5" />}
                  {drill.focusTag}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#6d7484]">
                  <Clock className="h-3 w-3" />~{drill.estimatedSec}s
                </span>
              </div>

              <h2 className="mt-3.5 text-base font-semibold text-white">{drill.title}</h2>
              <p className="mt-1 text-xs text-[#8b92a1]">{drill.subtitle}</p>
              <p className="mt-3 rounded-xl border border-white/[0.05] bg-[#0b0d11] p-3 font-mono text-[11px] leading-relaxed text-[#b2b8c6] line-clamp-3">
                {drill.passage}
              </p>
              <p className="mt-2.5 text-[11px] leading-relaxed text-[#6d7484]">{drill.reason}</p>
            </div>

            <button
              type="button"
              onClick={() => setActiveDrill(drill)}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white/[0.06] border border-white/[0.09] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#f4f5f7] hover:text-[#090a0c]"
            >
              <Play className="h-3.5 w-3.5" />
              Start Drill
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
