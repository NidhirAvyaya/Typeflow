import type { AICoachReport, CompletedTestResult, LocalUserData } from "@/types/typing";
import { roundTo } from "./typing-engine";

const STORAGE_KEY = "typeflow:user-data:v1";
const MAX_STORED_RESULTS = 200;

function emptyStore(): LocalUserData {
  return { version: 1, results: [], aiReports: [] };
}

export function loadLocalData(): LocalUserData {
  if (typeof window === "undefined") return emptyStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<LocalUserData>;
    if (!parsed || !Array.isArray(parsed.results)) return emptyStore();
    return {
      version: 1,
      results: parsed.results,
      aiReports: Array.isArray(parsed.aiReports) ? parsed.aiReports : [],
    };
  } catch {
    return emptyStore();
  }
}

export function saveLocalData(data: LocalUserData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent("typeflow:data-updated"));
  } catch {
    // Gracefully ignore storage quota issues
  }
}

export function saveTestResult(result: CompletedTestResult): LocalUserData {
  const current = loadLocalData();
  const nextResults = [result, ...current.results].slice(0, MAX_STORED_RESULTS);
  const next: LocalUserData = {
    ...current,
    results: nextResults,
  };
  saveLocalData(next);
  return next;
}

export function saveAIReport(testId: string, report: AICoachReport): LocalUserData {
  const current = loadLocalData();
  const filtered = current.aiReports.filter((entry) => entry.testId !== testId);
  const next: LocalUserData = {
    ...current,
    aiReports: [{ id: `rep-${Date.now()}`, testId, report }, ...filtered].slice(0, 50),
  };
  saveLocalData(next);
  return next;
}

export function deleteTestResult(testId: string): LocalUserData {
  const current = loadLocalData();
  const next: LocalUserData = {
    ...current,
    results: current.results.filter((r) => r.id !== testId),
    aiReports: current.aiReports.filter((rep) => rep.testId !== testId),
  };
  saveLocalData(next);
  return next;
}

export function clearAllLocalData(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent("typeflow:data-updated"));
  } catch {
    // Ignore
  }
}

export function exportLocalDataJson(): string {
  const data = loadLocalData();
  return JSON.stringify(data, null, 2);
}

export function computeDashboardSummary(results: CompletedTestResult[]) {
  if (results.length === 0) {
    return {
      totalTests: 0,
      avgWpm: 0,
      bestWpm: 0,
      avgAccuracy: 0,
      avgConsistency: 0,
      totalPracticeSec: 0,
      latestWpm: 0,
      wpmTrendDelta: 0,
    };
  }

  const totalTests = results.length;
  const avgWpm = roundTo(results.reduce((s, r) => s + r.wpm, 0) / totalTests, 1);
  const bestWpm = roundTo(results.reduce((m, r) => Math.max(m, r.wpm), 0), 1);
  const avgAccuracy = roundTo(results.reduce((s, r) => s + r.accuracy, 0) / totalTests, 1);
  const avgConsistency = roundTo(results.reduce((s, r) => s + r.consistency, 0) / totalTests, 1);
  const totalPracticeSec = Math.round(results.reduce((s, r) => s + r.durationElapsedSec, 0));
  const latestWpm = results[0].wpm;

  const recentSlice = results.slice(0, Math.min(5, results.length));
  const olderSlice = results.slice(Math.min(5, results.length), Math.min(10, results.length));
  const wpmTrendDelta =
    olderSlice.length > 0
      ? roundTo(
          recentSlice.reduce((s, r) => s + r.wpm, 0) / recentSlice.length -
            olderSlice.reduce((s, r) => s + r.wpm, 0) / olderSlice.length,
          1
        )
      : 0;

  return {
    totalTests,
    avgWpm,
    bestWpm,
    avgAccuracy,
    avgConsistency,
    totalPracticeSec,
    latestWpm,
    wpmTrendDelta,
  };
}
