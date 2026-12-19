"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  RotateCcw,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Zap,
  Award,
  BarChart3,
} from "lucide-react";
import type { CompletedTestResult } from "@/types/typing";
import { PerformanceChart } from "./PerformanceChart";
import { KeyboardHeatmap } from "./KeyboardHeatmap";
import { AICoachPanel } from "./AICoachPanel";
import { CATEGORY_META, DIFFICULTY_META } from "@/lib/passages";

interface ResultsCardProps {
  result: CompletedTestResult;
  historicalResults: CompletedTestResult[];
  onRetry: () => void;
  onNewTest: () => void;
  onStartDrill?: (passage: string, title: string) => void;
}

export function ResultsCard({
  result,
  historicalResults,
  onRetry,
  onNewTest,
  onStartDrill,
}: ResultsCardProps) {
  const previous = historicalResults.filter((r) => r.id !== result.id);
  const avgWpm =
    previous.length > 0 ? previous.reduce((s, r) => s + r.wpm, 0) / previous.length : null;
  const bestWpm = previous.length > 0 ? Math.max(...previous.map((r) => r.wpm)) : null;
  const avgAcc =
    previous.length > 0 ? previous.reduce((s, r) => s + r.accuracy, 0) / previous.length : null;

  const isNewBest = bestWpm !== null && result.wpm > bestWpm;
  const wpmDelta = avgWpm !== null ? result.wpm - avgWpm : null;
  const accDelta = avgAcc !== null ? result.accuracy - avgAcc : null;

  const timelineSeries = result.timeline.map((pt) => ({
    label: `${pt.second}s`,
    wpm: pt.wpm,
    rawWpm: pt.rawWpm,
    errors: pt.errors,
    accuracy: pt.accuracy,
  }));

  const modeBadge =
    result.config.modeType === "time"
      ? `${result.config.durationSec}s`
      : `${result.config.wordCount} words`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="space-y-6"
    >
      {/* Top hero results summary */}
      <div className="tf-card p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-[0.12em] text-[#7d8596]">
              <span>Session Complete</span>
              <span>·</span>
              <span>{CATEGORY_META[result.config.category]?.label ?? result.config.category}</span>
              <span>·</span>
              <span>{DIFFICULTY_META[result.config.difficulty]?.label}</span>
              <span>·</span>
              <span>{modeBadge}</span>
              {result.config.label && (
                <span className="rounded-full bg-[#a78bfa]/15 px-2 py-0.5 text-[#c4b5fd]">
                  {result.config.label}
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-8 gap-y-4">
              <div>
                <div className="text-xs font-mono uppercase tracking-[0.12em] text-[#6d7484]">
                  Net WPM
                </div>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-5xl sm:text-6xl font-bold font-mono tracking-tight text-[#38bdf8] tabular-nums">
                    {result.wpm.toFixed(1)}
                  </span>
                  {isNewBest && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#a3e635]/15 border border-[#a3e635]/35 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-[#bef264]">
                      <Award className="h-3 w-3" />
                      New Best
                    </span>
                  )}
                </div>
              </div>

              <div>
                <div className="text-xs font-mono uppercase tracking-[0.12em] text-[#6d7484]">
                  Accuracy
                </div>
                <span
                  className={`text-4xl sm:text-5xl font-bold font-mono tracking-tight tabular-nums ${
                    result.accuracy >= 96
                      ? "text-[#a3e635]"
                      : result.accuracy >= 90
                      ? "text-[#fbbf24]"
                      : "text-[#fb7185]"
                  }`}
                >
                  {result.accuracy.toFixed(1)}%
                </span>
              </div>

              <div>
                <div className="text-xs font-mono uppercase tracking-[0.12em] text-[#6d7484]">
                  Consistency
                </div>
                <span className="text-3xl sm:text-4xl font-semibold font-mono tracking-tight text-[#e2e5ec] tabular-nums">
                  {result.consistency.toFixed(0)}%
                </span>
              </div>
            </div>
          </div>

          {/* Primary actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#a3e635]/25 bg-[#a3e635]/10 px-3 py-1.5 text-xs font-mono font-semibold text-[#bef264]">
              <Zap className="h-3.5 w-3.5" />+{result.xpEarned} XP
            </span>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#171a20] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1f232b]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Repeat Passage
            </button>
            <button
              type="button"
              onClick={onNewTest}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#f4f5f7] px-3.5 py-2 text-xs font-semibold text-[#090a0c] transition-colors hover:bg-white"
            >
              Next Test
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Comparison strip vs historical average */}
        {wpmDelta !== null && accDelta !== null && (
          <div className="mt-6 flex flex-wrap items-center gap-4 rounded-xl border border-white/[0.06] bg-[#0b0d11] px-4 py-3 text-xs font-mono">
            <span className="text-[#7d8596]">
              vs. your previous {previous.length} session{previous.length === 1 ? "" : "s"}:
            </span>
            <span
              className={`inline-flex items-center gap-1 tabular-nums ${
                wpmDelta >= 0 ? "text-[#a3e635]" : "text-[#fbbf24]"
              }`}
            >
              {wpmDelta >= 0 ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}
              {wpmDelta >= 0 ? "+" : ""}
              {wpmDelta.toFixed(1)} WPM
            </span>
            <span
              className={`inline-flex items-center gap-1 tabular-nums ${
                accDelta >= 0 ? "text-[#a3e635]" : "text-[#fbbf24]"
              }`}
            >
              {accDelta >= 0 ? "+" : ""}
              {accDelta.toFixed(1)}% accuracy
            </span>
          </div>
        )}

        {/* Secondary stats grid */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Raw WPM", value: result.rawWpm.toFixed(1) },
            { label: "CPM", value: `${result.cpm}` },
            { label: "Total Errors", value: `${result.errorCount}` },
            { label: "Correct Chars", value: `${result.correctChars}` },
            { label: "Incorrect Chars", value: `${result.incorrectChars}` },
            { label: "Elapsed Time", value: `${result.durationElapsedSec.toFixed(1)}s` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/[0.06] bg-[#0b0d11] px-3.5 py-3"
            >
              <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#6d7484]">
                {stat.label}
              </div>
              <div className="mt-1 text-lg font-semibold font-mono text-white tabular-nums">
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Performance over time + Pattern notes */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="tf-card p-5 sm:p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Performance Over Time</h3>
              <p className="text-xs text-[#7d8596]">
                Net WPM (solid blue) vs. Raw WPM (dashed violet) sampled every second.
              </p>
            </div>
            <Link
              href="/analytics"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#38bdf8] hover:text-[#7dd3fc]"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Deep analytics
            </Link>
          </div>
          <PerformanceChart data={timelineSeries} height={240} showRaw />
        </div>

        <div className="tf-card p-5 sm:p-6">
          <h3 className="text-sm font-semibold text-white">Detected Patterns</h3>
          <p className="mt-0.5 text-xs text-[#7d8596]">
            Directly measured signals from this session.
          </p>

          <div className="mt-4 space-y-2.5">
            {result.patterns.notes.length > 0 ? (
              result.patterns.notes.slice(0, 4).map((note) => (
                <div
                  key={note.id}
                  className="rounded-xl border border-white/[0.06] bg-[#0b0d11] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">{note.title}</span>
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        note.severity === "focus"
                          ? "bg-[#fb7185]"
                          : note.severity === "warning"
                          ? "bg-[#fbbf24]"
                          : "bg-[#38bdf8]"
                      }`}
                    />
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#9ca3b2]">{note.evidence}</p>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-[#a3e635]/20 bg-[#a3e635]/[0.06] p-4 text-xs leading-relaxed text-[#d9f99d]">
                Clean run — no notable confusion pairs, spacing slips, or pacing drops crossed the
                alert threshold.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Session Keyboard Heatmap */}
      <KeyboardHeatmap keyStats={result.keyStats} title="Session Keyboard Heatmap" />

      {/* AI Coach Panel */}
      <AICoachPanel
        result={result}
        historicalResults={historicalResults}
        onStartDrill={onStartDrill}
      />
    </motion.div>
  );
}
