"use client";

import Link from "next/link";
import { useState } from "react";
import { format, parseISO, subDays, isAfter } from "date-fns";
import {
  ArrowRight,
  Award,
  Download,
  Flame,
  Trash2,
  Zap,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { useUserData } from "@/lib/useUserData";
import {
  clearAllLocalData,
  computeDashboardSummary,
  deleteTestResult,
  exportLocalDataJson,
} from "@/lib/storage";
import { buildGamificationProfile } from "@/lib/gamification";
import { aggregateHistoryPatterns } from "@/lib/analytics";
import { CATEGORY_META } from "@/lib/passages";
import { PerformanceChart } from "@/components/PerformanceChart";
import { AuthCard } from "@/components/AuthCard";

function formatPracticeTime(totalSec: number): string {
  if (totalSec < 60) return `${totalSec}s`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins < 60) return `${mins}m ${secs}s`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m`;
}

export default function DashboardPage() {
  const { data, hydrated } = useUserData();
  const [chartWindow, setChartWindow] = useState<"weekly" | "monthly">("weekly");
  const [confirmClear, setConfirmClear] = useState(false);

  if (!hydrated) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-56 animate-pulse rounded-2xl border border-white/[0.06] bg-[#111317]" />
      </div>
    );
  }

  const results = data.results;
  const summary = computeDashboardSummary(results);
  const profile = buildGamificationProfile(results);
  const agg = aggregateHistoryPatterns(results);

  const cutoff = subDays(new Date(), chartWindow === "weekly" ? 7 : 30);
  const windowedResults = [...results]
    .filter((r) => isAfter(parseISO(r.createdAt), cutoff))
    .reverse();

  const chartSeries = windowedResults.map((r) => ({
    label: format(parseISO(r.createdAt), chartWindow === "weekly" ? "EEE HH:mm" : "MMM d"),
    wpm: r.wpm,
    rawWpm: r.rawWpm,
    accuracy: r.accuracy,
  }));

  const handleExport = () => {
    const json = exportLocalDataJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `typeflow-history-${format(new Date(), "yyyy-MM-dd")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    clearAllLocalData();
    setConfirmClear(false);
  };

  const xpPct = Math.min(100, Math.round((profile.xpIntoLevel / profile.xpForNextLevel) * 100));

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#38bdf8]">
            Personal Overview
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#8b92a1]">
            Your live progress, streaks, achievements, and session history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {results.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#111317] px-3 py-2 text-xs font-medium text-[#d4d8e1] hover:bg-[#171a20]"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON
              </button>
              {confirmClear ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleClear}
                    className="rounded-lg bg-[#fb7185] px-3 py-2 text-xs font-semibold text-[#090a0c]"
                  >
                    Confirm Wipe
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[#9ca3b2]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#111317] px-3 py-2 text-xs font-medium text-[#9ca3b2] hover:text-[#fb7185]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Data
                </button>
              )}
            </>
          )}
          <Link
            href="/test"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#f4f5f7] px-3.5 py-2 text-xs font-semibold text-[#090a0c] hover:bg-white"
          >
            New Test
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Supabase / Guest status */}
      <AuthCard />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        {[
          { label: "Total Tests", value: `${summary.totalTests}`, accent: "text-white" },
          {
            label: "Average WPM",
            value: summary.totalTests > 0 ? summary.avgWpm.toFixed(1) : "—",
            accent: "text-[#38bdf8]",
          },
          {
            label: "Personal Best",
            value: summary.totalTests > 0 ? summary.bestWpm.toFixed(1) : "—",
            accent: "text-[#a3e635]",
          },
          {
            label: "Avg Accuracy",
            value: summary.totalTests > 0 ? `${summary.avgAccuracy.toFixed(1)}%` : "—",
            accent: "text-[#e2e5ec]",
          },
          {
            label: "Practice Time",
            value: summary.totalTests > 0 ? formatPracticeTime(summary.totalPracticeSec) : "0s",
            accent: "text-[#c4b5fd]",
          },
          {
            label: "Daily Streak",
            value: `${profile.currentStreak}d`,
            accent: "text-[#fbbf24]",
          },
        ].map((kpi) => (
          <div key={kpi.label} className="tf-card px-4 py-4">
            <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#6d7484]">
              {kpi.label}
            </div>
            <div className={`mt-1.5 text-2xl font-semibold font-mono tabular-nums ${kpi.accent}`}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Level & XP Bar + Common Mistakes */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="tf-card p-5 sm:p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#38bdf8]/35 bg-[#38bdf8]/12 font-mono text-base font-bold text-[#7dd3fc]">
                {profile.level}
              </div>
              <div>
                <div className="text-xs font-mono uppercase tracking-[0.12em] text-[#6d7484]">
                  Rank · Level {profile.level}
                </div>
                <div className="text-base font-semibold text-white">{profile.levelTitle}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#a3e635]">
                <Zap className="h-3.5 w-3.5" />
                {profile.totalXp} XP total
              </span>
              <span className="inline-flex items-center gap-1 text-[#fbbf24]">
                <Flame className="h-3.5 w-3.5" />
                Best streak: {profile.longestStreak}d
              </span>
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-1.5 flex justify-between text-[11px] font-mono text-[#7d8596] tabular-nums">
              <span>Level {profile.level} progress</span>
              <span>
                {profile.xpIntoLevel} / {profile.xpForNextLevel} XP ({xpPct}%)
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] via-[#a78bfa] to-[#a3e635] transition-all duration-500"
                style={{ width: `${xpPct}%` }}
              />
            </div>
          </div>

          {/* Weekly / Monthly Progress Chart */}
          <div className="mt-6 border-t border-white/[0.06] pt-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-white">Progress Chart</h2>
                <p className="text-xs text-[#7d8596]">
                  Net WPM & raw WPM across your selected window.
                </p>
              </div>
              <div className="flex rounded-lg border border-white/[0.08] bg-[#0b0d11] p-0.5 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setChartWindow("weekly")}
                  className={`rounded-md px-2.5 py-1 ${
                    chartWindow === "weekly"
                      ? "bg-[#38bdf8]/20 text-[#7dd3fc]"
                      : "text-[#7d8596] hover:text-white"
                  }`}
                >
                  7 days
                </button>
                <button
                  type="button"
                  onClick={() => setChartWindow("monthly")}
                  className={`rounded-md px-2.5 py-1 ${
                    chartWindow === "monthly"
                      ? "bg-[#38bdf8]/20 text-[#7dd3fc]"
                      : "text-[#7d8596] hover:text-white"
                  }`}
                >
                  30 days
                </button>
              </div>
            </div>
            <PerformanceChart data={chartSeries} height={220} showRaw />
          </div>
        </div>

        {/* Most common typing mistakes */}
        <div className="tf-card p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-white">Most Common Mistakes</h2>
          <p className="mt-0.5 text-xs text-[#7d8596]">
            Recurring substitution pairs across all recorded runs.
          </p>

          <div className="mt-4 space-y-2">
            {agg.confusedPairs.length > 0 ? (
              agg.confusedPairs.slice(0, 6).map((pair, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0b0d11] px-3 py-2.5 font-mono text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-white/[0.07] px-1.5 py-0.5 text-white">
                      {pair.expected === " " ? "Space" : pair.expected}
                    </span>
                    <span className="text-[#5c6372]">→</span>
                    <span className="rounded bg-[#fb7185]/15 px-1.5 py-0.5 text-[#fecdd3]">
                      {pair.typed === " " ? "Space" : pair.typed}
                    </span>
                  </div>
                  <span className="text-[#9ca3b2] tabular-nums">{pair.count}×</span>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-white/[0.08] bg-[#0b0d11] p-5 text-center text-xs text-[#6d7484]">
                Complete a typing test to surface your recurring mistakes.
              </div>
            )}
          </div>

          <Link
            href="/analytics"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#38bdf8] hover:text-[#7dd3fc]"
          >
            Inspect full heatmap
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Achievements */}
      <div className="tf-card p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-[#fbbf24]" />
          <h2 className="text-sm font-semibold text-white">Achievements & Badges</h2>
          <span className="ml-auto font-mono text-xs text-[#7d8596] tabular-nums">
            {profile.achievements.filter((a) => a.unlockedAt).length} /{" "}
            {profile.achievements.length} unlocked
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {profile.achievements.map((ach) => {
            const unlocked = Boolean(ach.unlockedAt);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 transition-colors ${
                  unlocked
                    ? "border-[#a3e635]/30 bg-[#a3e635]/[0.06]"
                    : "border-white/[0.06] bg-[#0b0d11]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{ach.title}</span>
                  {unlocked ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#a3e635]" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 shrink-0 text-[#5c6372]" />
                  )}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#8b92a1]">{ach.description}</p>
                <div className="mt-3">
                  <div className="mb-1 flex justify-between font-mono text-[10px] text-[#6d7484] tabular-nums">
                    <span>{ach.targetLabel}</span>
                    <span>{Math.round(ach.progress * 100)}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className={`h-full rounded-full ${
                        unlocked ? "bg-[#a3e635]" : "bg-[#38bdf8]/70"
                      }`}
                      style={{ width: `${Math.round(ach.progress * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Test History */}
      <div className="tf-card overflow-hidden">
        <div className="border-b border-white/[0.06] px-5 py-4 sm:px-6">
          <h2 className="text-sm font-semibold text-white">Recent Test History</h2>
          <p className="text-xs text-[#7d8596]">
            Stored locally in your browser without raw keystroke logs.
          </p>
        </div>

        {results.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-[#8b92a1]">No sessions recorded yet.</p>
            <Link
              href="/test"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#38bdf8] px-4 py-2 text-xs font-semibold text-[#090a0c] hover:bg-[#7dd3fc]"
            >
              Take Your First Test
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="border-b border-white/[0.06] bg-[#0b0d11] text-[10px] uppercase tracking-[0.12em] text-[#6d7484]">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Mode</th>
                  <th className="px-4 py-3 text-right">WPM</th>
                  <th className="px-4 py-3 text-right">Raw</th>
                  <th className="px-4 py-3 text-right">Acc</th>
                  <th className="px-4 py-3 text-right">Cons.</th>
                  <th className="px-4 py-3 text-right">XP</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] tabular-nums">
                {results.slice(0, 25).map((r) => (
                  <tr key={r.id} className="hover:bg-white/[0.02]">
                    <td className="whitespace-nowrap px-5 py-3 text-[#9ca3b2]">
                      {format(parseISO(r.createdAt), "MMM d, HH:mm")}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-white font-sans font-medium">
                      {r.config.label ??
                        CATEGORY_META[r.config.category]?.shortLabel ??
                        r.config.category}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[#8b92a1]">
                      {r.config.modeType === "time"
                        ? `${r.config.durationSec}s`
                        : `${r.config.wordCount}w`}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-[#38bdf8]">
                      {r.wpm.toFixed(1)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-[#b2b8c6]">
                      {r.rawWpm.toFixed(1)}
                    </td>
                    <td
                      className={`whitespace-nowrap px-4 py-3 text-right ${
                        r.accuracy >= 96
                          ? "text-[#a3e635]"
                          : r.accuracy >= 90
                          ? "text-[#fbbf24]"
                          : "text-[#fb7185]"
                      }`}
                    >
                      {r.accuracy.toFixed(1)}%
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-[#b2b8c6]">
                      {r.consistency.toFixed(0)}%
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-[#bef264]">
                      +{r.xpEarned}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => deleteTestResult(r.id)}
                        className="rounded p-1 text-[#656c7c] transition-colors hover:bg-[#fb7185]/15 hover:text-[#fb7185]"
                        aria-label="Delete session"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
