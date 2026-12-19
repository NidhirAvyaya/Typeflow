import type { KeyStat, LiveMetrics, TimelinePoint } from "@/types/typing";

/**
 * Standard deterministic typing formulas used across TypeFlow:
 * - Gross / Raw WPM = (Total Typed Characters / 5) / (Elapsed Seconds / 60)
 * - Net WPM       = max(0, (Correct Characters / 5) / (Elapsed Seconds / 60))
 * - CPM           = Correct Characters / (Elapsed Seconds / 60)
 * - Accuracy      = (Correct Keystrokes / Total Keystrokes) * 100
 *                   (using recorded keystrokes so corrected mistakes still show accurately,
 *                   while falling back to typed buffer comparison when no log is given)
 * - Consistency   = clamp(0, 100, 100 - (stddev(sampleWpm) / mean(sampleWpm)) * 100)
 */

export function normalizeKey(char: string): string {
  if (char === " ") return "Space";
  if (char.length === 1 && /[A-Z]/.test(char)) return char.toLowerCase();
  return char;
}

export function roundTo(value: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function computeWpm(correctChars: number, elapsedSec: number): number {
  if (elapsedSec <= 0.1) return 0;
  const minutes = elapsedSec / 60;
  return Math.max(0, roundTo(correctChars / 5 / minutes, 1));
}

export function computeRawWpm(totalTypedChars: number, elapsedSec: number): number {
  if (elapsedSec <= 0.1) return 0;
  const minutes = elapsedSec / 60;
  return Math.max(0, roundTo(totalTypedChars / 5 / minutes, 1));
}

export function computeCpm(correctChars: number, elapsedSec: number): number {
  if (elapsedSec <= 0.1) return 0;
  const minutes = elapsedSec / 60;
  return Math.max(0, Math.round(correctChars / minutes));
}

export function computeAccuracy(correctKeystrokes: number, totalKeystrokes: number): number {
  if (totalKeystrokes <= 0) return 100;
  const ratio = (correctKeystrokes / totalKeystrokes) * 100;
  return roundTo(Math.min(100, Math.max(0, ratio)), 1);
}

export function computeConsistency(timeline: TimelinePoint[]): number {
  const valid = timeline.map((p) => p.rawWpm).filter((w) => Number.isFinite(w) && w > 0);
  if (valid.length < 2) {
    return valid.length === 1 ? 100 : 0;
  }
  const mean = valid.reduce((sum, v) => sum + v, 0) / valid.length;
  if (mean <= 0) return 0;
  const variance = valid.reduce((sum, v) => sum + (v - mean) ** 2, 0) / valid.length;
  const stddev = Math.sqrt(variance);
  const cv = stddev / mean;
  return roundTo(Math.min(100, Math.max(0, 100 - cv * 100)), 1);
}

export function computeBufferDiff(target: string, typed: string) {
  let correctChars = 0;
  let incorrectChars = 0;
  const len = Math.min(target.length, typed.length);

  for (let i = 0; i < len; i++) {
    if (typed[i] === target[i]) {
      correctChars++;
    } else {
      incorrectChars++;
    }
  }

  const extraChars = Math.max(0, typed.length - target.length);
  const missedChars = Math.max(0, target.length - typed.length);

  return {
    correctChars,
    incorrectChars: incorrectChars + extraChars,
    extraChars,
    missedChars,
  };
}

export function computeLiveMetrics(params: {
  target: string;
  typed: string;
  elapsedSec: number;
  durationSec: number | null; // null for word mode
  totalKeystrokes: number;
  correctKeystrokes: number;
  errorKeystrokes: number;
}): LiveMetrics {
  const {
    target,
    typed,
    elapsedSec,
    durationSec,
    totalKeystrokes,
    correctKeystrokes,
    errorKeystrokes,
  } = params;

  const diff = computeBufferDiff(target, typed);
  const totalTypedChars = typed.length;
  const wpm = computeWpm(diff.correctChars, elapsedSec);
  const rawWpm = computeRawWpm(Math.max(totalTypedChars, totalKeystrokes), elapsedSec);
  const cpm = computeCpm(diff.correctChars, elapsedSec);
  const accuracy =
    totalKeystrokes > 0
      ? computeAccuracy(correctKeystrokes, totalKeystrokes)
      : computeAccuracy(diff.correctChars, Math.max(1, totalTypedChars));

  const remainingSec =
    durationSec !== null ? Math.max(0, roundTo(durationSec - elapsedSec, 1)) : null;

  return {
    wpm,
    rawWpm,
    cpm,
    accuracy,
    errorCount: errorKeystrokes,
    correctChars: diff.correctChars,
    incorrectChars: diff.incorrectChars,
    extraChars: diff.extraChars,
    missedChars: diff.missedChars,
    totalTypedChars,
    elapsedSec: roundTo(elapsedSec, 1),
    remainingSec,
  };
}

export function finalizeKeyStats(
  rawStats: Map<string, { attempts: number; correct: number; errors: number; totalIntervalMs: number; intervalSamples: number }>
): Record<string, KeyStat> {
  const out: Record<string, KeyStat> = {};
  for (const [key, stat] of rawStats.entries()) {
    const avgIntervalMs =
      stat.intervalSamples > 0
        ? Math.round(stat.totalIntervalMs / stat.intervalSamples)
        : null;
    out[key] = {
      key,
      attempts: stat.attempts,
      correct: stat.correct,
      errors: stat.errors,
      totalIntervalMs: Math.round(stat.totalIntervalMs),
      intervalSamples: stat.intervalSamples,
      avgIntervalMs,
      accuracy: computeAccuracy(stat.correct, stat.attempts),
    };
  }
  return out;
}

export function mergeKeyStats(
  collections: Array<Record<string, KeyStat>>
): Record<string, KeyStat> {
  const merged = new Map<
    string,
    { attempts: number; correct: number; errors: number; totalIntervalMs: number; intervalSamples: number }
  >();

  for (const collection of collections) {
    for (const [key, stat] of Object.entries(collection)) {
      const existing = merged.get(key) ?? {
        attempts: 0,
        correct: 0,
        errors: 0,
        totalIntervalMs: 0,
        intervalSamples: 0,
      };
      existing.attempts += stat.attempts;
      existing.correct += stat.correct;
      existing.errors += stat.errors;
      existing.totalIntervalMs += stat.totalIntervalMs;
      existing.intervalSamples += stat.intervalSamples;
      merged.set(key, existing);
    }
  }

  return finalizeKeyStats(merged);
}
