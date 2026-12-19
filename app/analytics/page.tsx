"use client";

import Link from "next/link";
import { ArrowRight, Info, Keyboard, AlertCircle, Gauge } from "lucide-react";
import { useUserData } from "@/lib/useUserData";
import { mergeKeyStats } from "@/lib/typing-engine";
import { aggregateHistoryPatterns } from "@/lib/analytics";
import { KeyboardHeatmap } from "@/components/KeyboardHeatmap";
import { PerformanceChart } from "@/components/PerformanceChart";
import { format, parseISO } from "date-fns";

export default function AnalyticsPage() {
  const { data, hydrated } = useUserData();
  const results = data.results;

  if (!hydrated) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-48 animate-pulse rounded-2xl border border-white/[0.06] bg-[#111317]" />
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#38bdf8]/30 bg-[#38bdf8]/10 text-[#38bdf8]">
          <Keyboard className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-white">No analytics recorded yet</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#8b92a1]">
          TypeFlow never displays fabricated user metrics. Complete your first typing test to
          populate your interactive keyboard heatmap, error confusions, and pacing analytics.
        </p>
        <Link
          href="/test"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#f4f5f7] px-5 py-2.5 text-sm font-semibold text-[#090a0c] hover:bg-white"
        >
          Start Your First Test
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const mergedKeys = mergeKeyStats(results.map((r) => r.keyStats));
  const agg = aggregateHistoryPatterns(results);

  const trendSeries = [...results]
    .reverse()
    .slice(-20)
    .map((r, idx) => ({
      label: `#${idx + 1} ${format(parseISO(r.createdAt), "MMM d")}`,
      wpm: r.wpm,
      rawWpm: r.rawWpm,
      accuracy: r.accuracy,
    }));

  const weakKeys = Object.values(mergedKeys)
    .filter((k) => k.attempts >= 2 && k.key !== "Space")
    .sort((a, b) => a.accuracy - b.accuracy || b.errors - a.errors)
    .slice(0, 8);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#38bdf8]">
            Telemetry & Patterns
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Typing Analytics
          </h1>
          <p className="mt-1 text-sm text-[#8b92a1]">
            Aggregated across {results.length} completed session{results.length === 1 ? "" : "s"}.
          </p>
        </div>
        <Link
          href="/practice"
          className="inline-flex w-fit items-center gap-1.5 rounded-xl bg-[#38bdf8]/15 border border-[#38bdf8]/35 px-4 py-2 text-xs font-semibold text-[#7dd3fc] hover:bg-[#38bdf8]/25"
        >
          Train Weak Spots
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Measured-vs-inferred disclosure banner */}
      <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#111317]/80 px-4 py-3 text-xs text-[#9ca3b2]">
        <Info className="h-4 w-4 shrink-0 text-[#38bdf8] mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-white">Measurement note:</strong> Every metric below is computed
          deterministically from recorded mismatches and inter-key intervals. Typing telemetry alone
          cannot determine finger positioning, posture, or physical causes, so any coaching notes
          label suggestions separately from measured facts.
        </p>
      </div>

      {/* Signature Keyboard Heatmap */}
      <KeyboardHeatmap keyStats={mergedKeys} title="Cumulative Keyboard Heatmap" />

      {/* Precision KPI strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="tf-card p-5">
          <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#6d7484]">
            Punctuation Accuracy
          </div>
          <div className="mt-2 text-2xl font-semibold font-mono text-white tabular-nums">
            {agg.punctuationAccuracy !== null ? `${agg.punctuationAccuracy}%` : "No data"}
          </div>
          <div className="mt-1 text-xs text-[#7d8596] font-mono">
            {agg.punctuationAttempts > 0
              ? `${agg.punctuationErrors} errors / ${agg.punctuationAttempts} chars`
              : "Try Punctuation mode"}
          </div>
        </div>

        <div className="tf-card p-5">
          <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#6d7484]">
            Capitalization Accuracy
          </div>
          <div className="mt-2 text-2xl font-semibold font-mono text-white tabular-nums">
            {agg.capitalizationAccuracy !== null ? `${agg.capitalizationAccuracy}%` : "No data"}
          </div>
          <div className="mt-1 text-xs text-[#7d8596] font-mono">
            {agg.capitalizationAttempts > 0
              ? `${agg.capitalizationErrors} errors / ${agg.capitalizationAttempts} caps`
              : "Try Mixed or Code mode"}
          </div>
        </div>

        <div className="tf-card p-5">
          <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#6d7484]">
            Spacing Errors
          </div>
          <div className="mt-2 text-2xl font-semibold font-mono text-white tabular-nums">
            {agg.missingSpaces + agg.extraSpaces}
          </div>
          <div className="mt-1 text-xs text-[#7d8596] font-mono">
            {agg.missingSpaces} missing · {agg.extraSpaces} extra
          </div>
        </div>

        <div className="tf-card p-5">
          <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#6d7484]">
            Avg Backspace Rate
          </div>
          <div className="mt-2 text-2xl font-semibold font-mono text-white tabular-nums">
            {agg.avgBackspaceRate}%
          </div>
          <div className="mt-1 text-xs text-[#7d8596] font-mono">
            {agg.avgAccuracyDrift !== null
              ? `2nd-half drift: ${agg.avgAccuracyDrift >= 0 ? "+" : ""}${agg.avgAccuracyDrift} pts`
              : `${agg.totalBackspaces} total backspaces`}
          </div>
        </div>
      </div>

      {/* WPM & Accuracy trend */}
      <div className="tf-card p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Gauge className="h-4 w-4 text-[#38bdf8]" />
          <div>
            <h2 className="text-sm font-semibold text-white">Session Trend (Last 20 Runs)</h2>
            <p className="text-xs text-[#7d8596]">Net WPM and Raw WPM progression over time.</p>
          </div>
        </div>
        <PerformanceChart data={trendSeries} height={260} showRaw />
      </div>

      {/* Detailed Breakdown Tables */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Confused pairs */}
        <div className="tf-card p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <AlertCircle className="h-4 w-4 text-[#fb7185]" />
            Confused Character Pairs
          </h3>
          <p className="mt-0.5 text-xs text-[#7d8596]">Expected key vs. actual key pressed.</p>
          <div className="mt-4 space-y-2">
            {agg.confusedPairs.length > 0 ? (
              agg.confusedPairs.map((pair, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#0b0d11] px-3 py-2 font-mono text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-white/[0.07] px-1.5 py-0.5 text-white">
                      {pair.expected === " " ? "Space" : pair.expected}
                    </span>
                    <span className="text-[#656c7c]">→</span>
                    <span className="rounded bg-[#fb7185]/15 px-1.5 py-0.5 text-[#fecdd3]">
                      {pair.typed === " " ? "Space" : pair.typed}
                    </span>
                  </div>
                  <span className="text-[#9ca3b2] tabular-nums">{pair.count}×</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#6d7484]">No recurring substitutions detected yet.</p>
            )}
          </div>
        </div>

        {/* Slowest bigram transitions */}
        <div className="tf-card p-5">
          <h3 className="text-sm font-semibold text-white">Slowest Key Transitions</h3>
          <p className="mt-0.5 text-xs text-[#7d8596]">Measured average interval between pairs.</p>
          <div className="mt-4 space-y-2">
            {agg.slowestTransitions.length > 0 ? (
              agg.slowestTransitions.slice(0, 8).map((bg) => (
                <div
                  key={bg.bigram}
                  className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#0b0d11] px-3 py-2 font-mono text-xs"
                >
                  <span className="text-white font-semibold tracking-wider">{bg.bigram}</span>
                  <div className="flex items-center gap-3 tabular-nums">
                    {bg.errors > 0 && (
                      <span className="text-[#fb7185]">{bg.errors} err</span>
                    )}
                    <span className="text-[#38bdf8]">{bg.avgIntervalMs} ms</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#6d7484]">Type more sessions to rank transitions.</p>
            )}
          </div>
        </div>

        {/* Weakest keys & repeated mistake words */}
        <div className="tf-card p-5 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-white">Lowest Accuracy Keys</h3>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {weakKeys.length > 0 ? (
                weakKeys.map((k) => (
                  <div
                    key={k.key}
                    className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#0b0d11] px-2.5 py-1.5 font-mono text-xs"
                  >
                    <span className="uppercase text-white font-semibold">{k.key}</span>
                    <span
                      className={`tabular-nums ${
                        k.accuracy < 88 ? "text-[#fb7185]" : "text-[#fbbf24]"
                      }`}
                    >
                      {k.accuracy.toFixed(0)}%
                    </span>
                  </div>
                ))
              ) : (
                <p className="col-span-2 text-xs text-[#6d7484]">No weak keys identified yet.</p>
              )}
            </div>
          </div>

          <div className="border-t border-white/[0.06] pt-4">
            <h3 className="text-sm font-semibold text-white">Repeated Mistake Words</h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {agg.mistakeWords.length > 0 ? (
                agg.mistakeWords.map((w) => (
                  <span
                    key={w.word}
                    className="rounded-md border border-white/[0.08] bg-[#0b0d11] px-2 py-1 font-mono text-[11px] text-[#c5cad4]"
                  >
                    {w.word} <span className="text-[#fb7185]">×{w.count}</span>
                  </span>
                ))
              ) : (
                <p className="text-xs text-[#6d7484]">No repeated mistyped words recorded.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
