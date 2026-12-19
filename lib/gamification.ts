import type { Achievement, CompletedTestResult, GamificationProfile } from "@/types/typing";
import { differenceInCalendarDays, format, parseISO } from "date-fns";

const LEVEL_TITLES = [
  "Cadet",
  "Steady Hand",
  "Rhythm Builder",
  "Precision Typist",
  "Velocity Analyst",
  "Flow Specialist",
  "Keystroke Tactician",
  "Master Typist",
];

export function calculateTestXp(params: {
  wpm: number;
  accuracy: number;
  correctChars: number;
  durationElapsedSec: number;
}): number {
  const { wpm, accuracy, correctChars, durationElapsedSec } = params;
  const base = Math.min(200, Math.round(correctChars * 0.25));
  const speedBonus = Math.round(wpm * 0.6);
  const accuracyMultiplier = accuracy >= 98 ? 1.35 : accuracy >= 95 ? 1.2 : accuracy >= 90 ? 1.0 : 0.75;
  const durationBonus = durationElapsedSec >= 55 ? 25 : durationElapsedSec >= 25 ? 10 : 0;
  return Math.max(10, Math.round((base + speedBonus + durationBonus) * accuracyMultiplier));
}

export function xpRequiredForLevel(level: number): number {
  return 200 + (level - 1) * 150;
}

export function computeLevelFromXp(totalXp: number) {
  let level = 1;
  let remaining = Math.max(0, Math.round(totalXp));
  while (remaining >= xpRequiredForLevel(level)) {
    remaining -= xpRequiredForLevel(level);
    level++;
  }
  const next = xpRequiredForLevel(level);
  const titleIndex = Math.min(LEVEL_TITLES.length - 1, Math.floor((level - 1) / 2));
  return {
    level,
    xpIntoLevel: remaining,
    xpForNextLevel: next,
    levelTitle: LEVEL_TITLES[titleIndex],
  };
}

export function computeStreaks(results: CompletedTestResult[]): {
  currentStreak: number;
  longestStreak: number;
} {
  if (results.length === 0) return { currentStreak: 0, longestStreak: 0 };

  const uniqueDays = Array.from(
    new Set(results.map((r) => format(parseISO(r.createdAt), "yyyy-MM-dd")))
  ).sort((a, b) => b.localeCompare(a));

  const today = new Date();
  const latestDay = parseISO(uniqueDays[0]);
  const gapFromToday = differenceInCalendarDays(today, latestDay);

  let currentStreak = 0;
  if (gapFromToday <= 1) {
    currentStreak = 1;
    for (let i = 1; i < uniqueDays.length; i++) {
      const prev = parseISO(uniqueDays[i - 1]);
      const curr = parseISO(uniqueDays[i]);
      if (differenceInCalendarDays(prev, curr) === 1) {
        currentStreak++;
      } else {
        break;
      }
    }
  }

  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    const prev = parseISO(uniqueDays[i - 1]);
    const curr = parseISO(uniqueDays[i]);
    if (differenceInCalendarDays(prev, curr) === 1) {
      run++;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 1;
    }
  }

  return { currentStreak, longestStreak };
}

export function buildGamificationProfile(results: CompletedTestResult[]): GamificationProfile {
  const totalXp = results.reduce((sum, r) => sum + (r.xpEarned ?? 0), 0);
  const { level, xpIntoLevel, xpForNextLevel, levelTitle } = computeLevelFromXp(totalXp);
  const { currentStreak, longestStreak } = computeStreaks(results);

  const testCount = results.length;
  const bestWpm = results.reduce((max, r) => Math.max(max, r.wpm), 0);
  const bestAccuracy = results.reduce((max, r) => Math.max(max, r.accuracy), 0);
  const bestConsistency = results.reduce((max, r) => Math.max(max, r.consistency), 0);
  const punctuationTests = results.filter((r) => r.config.category === "punctuation").length;
  const codeTests = results.filter((r) => r.config.category === "programming").length;

  const firstUnlocked = (predicate: (r: CompletedTestResult) => boolean) => {
    const chronological = [...results].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    return chronological.find(predicate)?.createdAt;
  };

  const achievements: Achievement[] = [
    {
      id: "first-session",
      title: "First Signal",
      description: "Complete your first typing test.",
      category: "volume",
      progress: Math.min(1, testCount / 1),
      targetLabel: `${Math.min(1, testCount)}/1 test`,
      unlockedAt: firstUnlocked(() => true),
    },
    {
      id: "volume-10",
      title: "Consistent Lab",
      description: "Complete 10 recorded typing sessions.",
      category: "volume",
      progress: Math.min(1, testCount / 10),
      targetLabel: `${Math.min(10, testCount)}/10 tests`,
      unlockedAt: testCount >= 10 ? [...results].sort((a, b) => a.createdAt.localeCompare(b.createdAt))[9]?.createdAt : undefined,
    },
    {
      id: "speed-60",
      title: "Breaking 60",
      description: "Reach 60 WPM in any completed test.",
      category: "speed",
      progress: Math.min(1, bestWpm / 60),
      targetLabel: `${Math.min(60, Math.round(bestWpm))}/60 WPM`,
      unlockedAt: firstUnlocked((r) => r.wpm >= 60),
    },
    {
      id: "speed-90",
      title: "High Velocity",
      description: "Reach 90 WPM in any completed test.",
      category: "speed",
      progress: Math.min(1, bestWpm / 90),
      targetLabel: `${Math.min(90, Math.round(bestWpm))}/90 WPM`,
      unlockedAt: firstUnlocked((r) => r.wpm >= 90),
    },
    {
      id: "acc-98",
      title: "Surgeon's Touch",
      description: "Finish a test with 98% accuracy or higher.",
      category: "accuracy",
      progress: Math.min(1, bestAccuracy / 98),
      targetLabel: `${Math.min(98, Math.round(bestAccuracy))}/98%`,
      unlockedAt: firstUnlocked((r) => r.accuracy >= 98),
    },
    {
      id: "consistency-88",
      title: "Metronome",
      description: "Achieve 88% pacing consistency on a session.",
      category: "mastery",
      progress: Math.min(1, bestConsistency / 88),
      targetLabel: `${Math.min(88, Math.round(bestConsistency))}/88%`,
      unlockedAt: firstUnlocked((r) => r.consistency >= 88),
    },
    {
      id: "streak-3",
      title: "Three-Day Cadence",
      description: "Practice 3 consecutive calendar days.",
      category: "streak",
      progress: Math.min(1, longestStreak / 3),
      targetLabel: `${Math.min(3, longestStreak)}/3 days`,
      unlockedAt: longestStreak >= 3 ? results[0]?.createdAt : undefined,
    },
    {
      id: "category-explorer",
      title: "Syntax & Punctuation",
      description: "Complete at least 1 Programming and 1 Punctuation session.",
      category: "mastery",
      progress: Math.min(1, ((punctuationTests > 0 ? 1 : 0) + (codeTests > 0 ? 1 : 0)) / 2),
      targetLabel: `${(punctuationTests > 0 ? 1 : 0) + (codeTests > 0 ? 1 : 0)}/2 modes`,
      unlockedAt: punctuationTests > 0 && codeTests > 0 ? results[0]?.createdAt : undefined,
    },
  ];

  return {
    totalXp,
    level,
    xpIntoLevel,
    xpForNextLevel,
    levelTitle,
    currentStreak,
    longestStreak,
    achievements,
  };
}
