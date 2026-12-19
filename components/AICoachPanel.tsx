"use client";

import { useState } from "react";
import { Sparkles, CheckCircle2, AlertTriangle, Target, ArrowRight, Loader2 } from "lucide-react";
import type { AICoachReport, CompletedTestResult } from "@/types/typing";
import { saveAIReport } from "@/lib/storage";

interface AICoachPanelProps {
  result: CompletedTestResult;
  historicalResults: CompletedTestResult[];
  existingReport?: AICoachReport;
  onStartDrill?: (passage: string, title: string) => void;
}

export function AICoachPanel({
  result,
  historicalResults,
  existingReport,
  onStartDrill,
}: AICoachPanelProps) {
  const [report, setReport] = useState<AICoachReport | null>(existingReport ?? null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const others = historicalResults.filter((r) => r.id !== result.id);
      const historicalAvgWpm =
        others.length > 0 ? others.reduce((s, r) => s + r.wpm, 0) / others.length : null;
      const historicalAvgAccuracy =
        others.length > 0 ? others.reduce((s, r) => s + r.accuracy, 0) / others.length : null;

      const response = await fetch("/api/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wpm: result.wpm,
          rawWpm: result.rawWpm,
          accuracy: result.accuracy,
          cpm: result.cpm,
          consistency: result.consistency,
          errorCount: result.errorCount,
          durationElapsedSec: result.durationElapsedSec,
          category: result.config.category,
          difficulty: result.config.difficulty,
          confusedPairs: result.patterns.confusedPairs,
          frequentMistypedKeys: result.patterns.frequentMistypedKeys,
          punctuationAccuracy: result.patterns.punctuationAccuracy,
          capitalizationAccuracy: result.patterns.capitalizationAccuracy,
          missingSpaces: result.patterns.missingSpaces,
          extraSpaces: result.patterns.extraSpaces,
          backspaceRate: result.patterns.backspaceRate,
          accuracyDrift: result.patterns.accuracyDrift,
          historicalAvgWpm,
          historicalAvgAccuracy,
          historicalTestsCount: others.length,
        }),
      });

      if (!response.ok) {
        throw new Error("Coaching endpoint returned an error.");
      }

      const data = (await response.json()) as AICoachReport;
      setReport(data);
      saveAIReport(result.id, data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate coaching report.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tf-card p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#a78bfa]/30 bg-[#a78bfa]/10 text-[#c4b5fd]">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">AI Typing Coach</h3>
            <p className="text-xs text-[#7d8596]">
              Analyses aggregated session stats only — never raw keystroke streams. Falls back cleanly to deterministic coaching if OpenAI credentials aren&apos;t set.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={runAnalysis}
          disabled={loading}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#a78bfa]/15 border border-[#a78bfa]/35 px-4 py-2 text-xs font-semibold text-[#ddd6fe] transition-colors hover:bg-[#a78bfa]/25 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Analysing...
            </>
          ) : report ? (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Refresh Analysis
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Generate Coaching Plan
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-[#fb7185]/35 bg-[#fb7185]/10 px-4 py-2.5 text-xs text-[#fecdd3]">
          {error}
        </div>
      )}

      {report && (
        <div className="mt-5 space-y-5 border-t border-white/[0.06] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm leading-relaxed text-[#e2e5ec] max-w-3xl">{report.summary}</p>
            <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-[0.1em] text-[#9ca3b2]">
              {report.source === "openai"
                ? `OpenAI · ${report.modelUsed ?? "configured"}`
                : "Deterministic Coach"}
            </span>
          </div>

          {report.sessionComparison && (
            <div className="rounded-xl border border-[#38bdf8]/25 bg-[#38bdf8]/[0.07] px-4 py-3 text-xs leading-relaxed text-[#bae6fd]">
              {report.sessionComparison}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {/* Strengths */}
            <div className="rounded-xl border border-white/[0.06] bg-[#0b0d11] p-4">
              <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#a3e635]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Strengths
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-[#c5cad4]">
                {report.strengths.map((item, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-[#a3e635]">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Daily goal */}
            <div className="rounded-xl border border-white/[0.06] bg-[#0b0d11] p-4">
              <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#38bdf8]">
                <Target className="h-3.5 w-3.5" />
                Daily Target
              </div>
              <div className="mb-2 flex flex-wrap gap-3 font-mono text-xs tabular-nums">
                <span className="rounded-md bg-[#38bdf8]/10 px-2 py-1 text-[#7dd3fc]">
                  {report.dailyGoal.targetWpm} WPM
                </span>
                <span className="rounded-md bg-[#a3e635]/10 px-2 py-1 text-[#bef264]">
                  {report.dailyGoal.targetAccuracy}% Acc
                </span>
                <span className="rounded-md bg-white/[0.06] px-2 py-1 text-[#d4d8e1]">
                  {report.dailyGoal.minutesPerDay} min/day
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#b2b8c6]">{report.dailyGoal.plan}</p>
            </div>
          </div>

          {/* Weaknesses */}
          {report.weaknesses.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#fbbf24]">
                <AlertTriangle className="h-3.5 w-3.5" />
                Focus Areas
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {report.weaknesses.map((w, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-white/[0.06] bg-[#0b0d11] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">{w.area}</span>
                      <span className="font-mono text-[11px] text-[#fbbf24] tabular-nums">
                        {w.metric}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#9ca3b2]">{w.explanation}</p>
                    <p className="mt-2 text-[11px] font-mono text-[#7d8596]">
                      Drill: {w.drillFocus}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommended drills */}
          {report.recommendedDrills.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[#c5cad4]">
                Targeted Practice Passages
              </div>
              <div className="grid gap-3 lg:grid-cols-2">
                {report.recommendedDrills.map((drill, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col justify-between rounded-xl border border-white/[0.07] bg-[#0b0d11] p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white">{drill.title}</span>
                        <span className="rounded-full border border-white/[0.08] px-2 py-0.5 text-[10px] font-mono text-[#9ca3b2]">
                          {drill.focus}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#7d8596]">{drill.rationale}</p>
                      <p className="mt-3 rounded-lg border border-white/[0.05] bg-[#111317] p-3 font-mono text-xs leading-relaxed text-[#d4d8e1]">
                        {drill.passage}
                      </p>
                    </div>
                    {onStartDrill && (
                      <button
                        type="button"
                        onClick={() => onStartDrill(drill.passage, drill.title)}
                        className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#38bdf8]/15 px-3 py-1.5 text-xs font-semibold text-[#7dd3fc] transition-colors hover:bg-[#38bdf8]/25"
                      >
                        Run this drill
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
