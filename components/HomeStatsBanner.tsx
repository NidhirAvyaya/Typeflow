"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useUserData } from "@/lib/useUserData";
import { computeDashboardSummary } from "@/lib/storage";
import { buildGamificationProfile } from "@/lib/gamification";

export function HomeStatsBanner() {
  const { data, hydrated } = useUserData();

  if (!hydrated || data.results.length === 0) {
    return null;
  }

  const summary = computeDashboardSummary(data.results);
  const profile = buildGamificationProfile(data.results);

  return (
    <section className="border-b border-white/[0.06] bg-[#0b0d11]">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-8 gap-y-3 sm:flex sm:flex-wrap sm:items-center font-mono tabular-nums">
          <div>
            <div className="text-[10px] uppercase tracking-[0.12em] text-[#6d7484]">
              Your Avg WPM
            </div>
            <div className="text-lg font-semibold text-[#38bdf8]">{summary.avgWpm.toFixed(1)}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.12em] text-[#6d7484]">
              Personal Best
            </div>
            <div className="text-lg font-semibold text-white">{summary.bestWpm.toFixed(1)}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.12em] text-[#6d7484]">
              Avg Accuracy
            </div>
            <div className="text-lg font-semibold text-[#a3e635]">
              {summary.avgAccuracy.toFixed(1)}%
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.12em] text-[#6d7484]">
              Sessions / Streak
            </div>
            <div className="text-lg font-semibold text-[#d4d8e1]">
              {summary.totalTests} · {profile.currentStreak}d
            </div>
          </div>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38bdf8] hover:text-[#7dd3fc]"
        >
          Open dashboard
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}
