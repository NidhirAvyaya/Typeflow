import type {
  BigramStat,
  CompletedTestResult,
  ConfusionPair,
  KeyStat,
  PatternSummary,
} from "@/types/typing";
import { computeAccuracy, normalizeKey, roundTo } from "./typing-engine";

export interface EphemeralKeystrokeEvent {
  expected: string;
  actual: string;
  correct: boolean;
  index: number;
  timestampMs: number;
  intervalMs: number | null; // time since previous keypress
  word: string;
}

const PUNCTUATION_REGEX = /[.,;:!?'"()[\]{}\-_=+<>/@#$%^&*~`\\|]/;
const UPPERCASE_REGEX = /[A-Z]/;

/**
 * Analyzes ephemeral in-memory keystroke events for a completed test and produces
 * aggregated, privacy-minimal patterns. Raw events are discarded after aggregation.
 */
export function analyzeTestSession(params: {
  events: EphemeralKeystrokeEvent[];
  backspaceCount: number;
  keyStats: Record<string, KeyStat>;
  target: string;
  typed: string;
  consistency: number;
}): PatternSummary {
  const { events, backspaceCount, keyStats, consistency } = params;

  // 1. Confused letter/character pairs (expected -> typed)
  const confusionMap = new Map<string, number>();
  // 2. Repeated mistyped words
  const mistakeWordsMap = new Map<string, number>();
  // 3. Space, punctuation, and capitalization tracking
  let missingSpaces = 0;
  let extraSpaces = 0;
  let punctuationErrors = 0;
  let punctuationAttempts = 0;
  let capitalizationErrors = 0;
  let capitalizationAttempts = 0;

  // 4. Bigram transitions (only valid reasonable intervals < 2500ms)
  const bigramMap = new Map<string, { count: number; totalMs: number; errors: number }>();

  // 5. Split events into halves for fatigue/drift analysis
  const midpoint = Math.floor(events.length / 2);
  let firstHalfCorrect = 0;
  let firstHalfTotal = 0;
  let secondHalfCorrect = 0;
  let secondHalfTotal = 0;

  for (let i = 0; i < events.length; i++) {
    const ev = events[i];

    if (events.length >= 20) {
      if (i < midpoint) {
        firstHalfTotal++;
        if (ev.correct) firstHalfCorrect++;
      } else {
        secondHalfTotal++;
        if (ev.correct) secondHalfCorrect++;
      }
    }

    if (PUNCTUATION_REGEX.test(ev.expected)) {
      punctuationAttempts++;
      if (!ev.correct) punctuationErrors++;
    }

    if (UPPERCASE_REGEX.test(ev.expected)) {
      capitalizationAttempts++;
      if (!ev.correct) capitalizationErrors++;
    }

    if (!ev.correct) {
      if (ev.expected === " " && ev.actual !== " ") {
        missingSpaces++;
      } else if (ev.expected !== " " && ev.actual === " ") {
        extraSpaces++;
      } else {
        const expLabel = normalizeKey(ev.expected);
        const actLabel = normalizeKey(ev.actual);
        if (expLabel !== actLabel) {
          const pairKey = `${ev.expected}->${ev.actual}`;
          confusionMap.set(pairKey, (confusionMap.get(pairKey) ?? 0) + 1);
        }
      }

      const cleanWord = ev.word.trim().toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, "");
      if (cleanWord.length >= 2) {
        mistakeWordsMap.set(cleanWord, (mistakeWordsMap.get(cleanWord) ?? 0) + 1);
      }
    }

    if (i > 0 && ev.intervalMs !== null && ev.intervalMs > 15 && ev.intervalMs < 2500) {
      const prev = events[i - 1].expected;
      const cur = ev.expected;
      if (prev !== " " && cur !== " " && /[a-zA-Z0-9]/.test(prev) && /[a-zA-Z0-9]/.test(cur)) {
        const bigram = `${prev.toLowerCase()}${cur.toLowerCase()}`;
        const existing = bigramMap.get(bigram) ?? { count: 0, totalMs: 0, errors: 0 };
        existing.count++;
        existing.totalMs += ev.intervalMs;
        if (!ev.correct) existing.errors++;
        bigramMap.set(bigram, existing);
      }
    }
  }

  const confusedPairs: ConfusionPair[] = [...confusionMap.entries()]
    .map(([key, count]) => {
      const [expected, typedChar] = key.split("->");
      return { expected, typed: typedChar, count };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const frequentMistypedKeys = Object.values(keyStats)
    .filter((k) => k.errors > 0 && k.key !== "Space")
    .sort((a, b) => b.errors - a.errors || a.accuracy - b.accuracy)
    .slice(0, 8)
    .map((k) => ({
      key: k.key,
      errors: k.errors,
      attempts: k.attempts,
      accuracy: k.accuracy,
    }));

  const repeatedMistakeWords = [...mistakeWordsMap.entries()]
    .filter(([, count]) => count >= 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word, count]) => ({ word, count }));

  const slowestTransitions: BigramStat[] = [...bigramMap.entries()]
    .filter(([, stat]) => stat.count >= 1)
    .map(([bigram, stat]) => ({
      bigram,
      count: stat.count,
      avgIntervalMs: Math.round(stat.totalMs / stat.count),
      errors: stat.errors,
    }))
    .sort((a, b) => b.avgIntervalMs - a.avgIntervalMs)
    .slice(0, 8);

  const punctuationAccuracy =
    punctuationAttempts > 0
      ? computeAccuracy(punctuationAttempts - punctuationErrors, punctuationAttempts)
      : null;
  const capitalizationAccuracy =
    capitalizationAttempts > 0
      ? computeAccuracy(capitalizationAttempts - capitalizationErrors, capitalizationAttempts)
      : null;

  const accuracyFirstHalf =
    firstHalfTotal > 0 ? computeAccuracy(firstHalfCorrect, firstHalfTotal) : null;
  const accuracySecondHalf =
    secondHalfTotal > 0 ? computeAccuracy(secondHalfCorrect, secondHalfTotal) : null;
  const accuracyDrift =
    accuracyFirstHalf !== null && accuracySecondHalf !== null
      ? roundTo(accuracySecondHalf - accuracyFirstHalf, 1)
      : null;

  const totalWithBackspaces = Math.max(1, events.length + backspaceCount);
  const backspaceRate = roundTo((backspaceCount / totalWithBackspaces) * 100, 1);

  const notes: PatternSummary["notes"] = [];

  if (confusedPairs.length > 0 && confusedPairs[0].count >= 1) {
    const top = confusedPairs[0];
    const exp = top.expected === " " ? "Space" : top.expected;
    const act = top.typed === " " ? "Space" : top.typed;
    notes.push({
      id: "top-confusion",
      title: `Substitution pattern: '${exp}' → '${act}'`,
      evidence: `Observed ${top.count} time${top.count === 1 ? "" : "s"} in this session (measured directly from keystroke mismatches).`,
      severity: top.count >= 3 ? "focus" : "warning",
      measured: true,
      suggestion: `Consider running a short targeted drill alternating '${exp}' and '${act}' at a controlled pace.`,
    });
  }

  if (punctuationAttempts >= 3 && punctuationAccuracy !== null && punctuationAccuracy < 90) {
    notes.push({
      id: "punctuation-accuracy",
      title: "Lower punctuation accuracy",
      evidence: `Measured ${punctuationAccuracy}% accuracy across ${punctuationAttempts} punctuation characters (${punctuationErrors} error${punctuationErrors === 1 ? "" : "s"}).`,
      severity: punctuationAccuracy < 78 ? "focus" : "warning",
      measured: true,
      suggestion: "Practice passages with commas, quotes, and semicolons to stabilize symbol transitions.",
    });
  }

  if (capitalizationAttempts >= 3 && capitalizationAccuracy !== null && capitalizationAccuracy < 90) {
    notes.push({
      id: "capitalization-accuracy",
      title: "Capitalization mismatches detected",
      evidence: `Measured ${capitalizationAccuracy}% accuracy across ${capitalizationAttempts} uppercase characters (${capitalizationErrors} error${capitalizationErrors === 1 ? "" : "s"}).`,
      severity: capitalizationAccuracy < 78 ? "focus" : "warning",
      measured: true,
      suggestion: "Mixed-case drills help synchronize shift timing without breaking word rhythm.",
    });
  }

  if (missingSpaces + extraSpaces >= 2) {
    notes.push({
      id: "spacing-errors",
      title: "Word boundary spacing errors",
      evidence: `Recorded ${missingSpaces} missing space${missingSpaces === 1 ? "" : "s"} and ${extraSpaces} extra space${extraSpaces === 1 ? "" : "s"}.`,
      severity: missingSpaces + extraSpaces >= 4 ? "focus" : "warning",
      measured: true,
      suggestion: "Slowing down slightly on the final character of each word often reduces early/late space hits.",
    });
  }

  if (accuracyDrift !== null && accuracyDrift <= -5) {
    notes.push({
      id: "accuracy-drift",
      title: "Accuracy dropped in the second half",
      evidence: `First half measured ${accuracyFirstHalf}% vs. second half ${accuracySecondHalf}% (${accuracyDrift} pts).`,
      severity: "warning",
      measured: true,
      suggestion: "Possible explanation: pacing accelerated mid-test or focus fatigued. Try keeping your opening speed slightly more measured.",
    });
  } else if (accuracyDrift !== null && accuracyDrift >= 4) {
    notes.push({
      id: "accuracy-warmup",
      title: "Warm-up gain observed",
      evidence: `Accuracy climbed from ${accuracyFirstHalf}% in the first half to ${accuracySecondHalf}% in the second half (+${accuracyDrift} pts).`,
      severity: "info",
      measured: true,
      suggestion: "Your rhythm settled nicely after the opening seconds—a brief 15s warm-up can lift full-test averages.",
    });
  }

  if (consistency < 75 && events.length >= 25) {
    notes.push({
      id: "pacing-variance",
      title: "Variable typing cadence",
      evidence: `Measured pacing consistency of ${consistency}% across 1-second intervals.`,
      severity: "warning",
      measured: true,
      suggestion: "Aim for even keystroke spacing rather than bursts followed by long pauses.",
    });
  }

  if (backspaceRate >= 8) {
    notes.push({
      id: "backspace-rate",
      title: "Frequent backspace corrections",
      evidence: `Backspace accounted for ${backspaceRate}% of total keypresses (${backspaceCount} presses).`,
      severity: "info",
      measured: true,
      suggestion: "High correction frequency reduces net WPM. An accuracy-first pass (targeting 97%+) may unlock faster flow.",
    });
  }

  return {
    frequentMistypedKeys,
    confusedPairs,
    repeatedMistakeWords,
    missingSpaces,
    extraSpaces,
    punctuationErrors,
    punctuationAttempts,
    punctuationAccuracy,
    capitalizationErrors,
    capitalizationAttempts,
    capitalizationAccuracy,
    slowestTransitions,
    backspaceCount,
    backspaceRate,
    accuracyFirstHalf,
    accuracySecondHalf,
    accuracyDrift,
    speedVariance: roundTo(Math.max(0, 100 - consistency), 1),
    notes,
  };
}

/**
 * Aggregates pattern summaries across multiple historical tests.
 */
export function aggregateHistoryPatterns(results: CompletedTestResult[]) {
  const confusionTotals = new Map<string, number>();
  const wordTotals = new Map<string, number>();
  const bigramTotals = new Map<string, { totalMs: number; count: number; errors: number }>();

  let missingSpaces = 0;
  let extraSpaces = 0;
  let punctuationErrors = 0;
  let punctuationAttempts = 0;
  let capitalizationErrors = 0;
  let capitalizationAttempts = 0;
  let backspaceCount = 0;
  let backspaceRatesSum = 0;
  let driftSum = 0;
  let driftCount = 0;

  for (const r of results) {
    const p = r.patterns;
    missingSpaces += p.missingSpaces;
    extraSpaces += p.extraSpaces;
    punctuationErrors += p.punctuationErrors;
    punctuationAttempts += p.punctuationAttempts;
    capitalizationErrors += p.capitalizationErrors;
    capitalizationAttempts += p.capitalizationAttempts;
    backspaceCount += p.backspaceCount;
    backspaceRatesSum += p.backspaceRate;

    if (p.accuracyDrift !== null) {
      driftSum += p.accuracyDrift;
      driftCount++;
    }

    for (const pair of p.confusedPairs) {
      const k = `${pair.expected}->${pair.typed}`;
      confusionTotals.set(k, (confusionTotals.get(k) ?? 0) + pair.count);
    }

    for (const w of p.repeatedMistakeWords) {
      wordTotals.set(w.word, (wordTotals.get(w.word) ?? 0) + w.count);
    }

    for (const b of p.slowestTransitions) {
      const existing = bigramTotals.get(b.bigram) ?? { totalMs: 0, count: 0, errors: 0 };
      existing.totalMs += b.avgIntervalMs * b.count;
      existing.count += b.count;
      existing.errors += b.errors;
      bigramTotals.set(b.bigram, existing);
    }
  }

  const confusedPairs: ConfusionPair[] = [...confusionTotals.entries()]
    .map(([k, count]) => {
      const [expected, typed] = k.split("->");
      return { expected, typed, count };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const mistakeWords = [...wordTotals.entries()]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const slowestTransitions: BigramStat[] = [...bigramTotals.entries()]
    .map(([bigram, s]) => ({
      bigram,
      count: s.count,
      avgIntervalMs: Math.round(s.totalMs / Math.max(1, s.count)),
      errors: s.errors,
    }))
    .sort((a, b) => b.avgIntervalMs - a.avgIntervalMs)
    .slice(0, 10);

  return {
    confusedPairs,
    mistakeWords,
    slowestTransitions,
    missingSpaces,
    extraSpaces,
    punctuationErrors,
    punctuationAttempts,
    punctuationAccuracy:
      punctuationAttempts > 0
        ? computeAccuracy(punctuationAttempts - punctuationErrors, punctuationAttempts)
        : null,
    capitalizationErrors,
    capitalizationAttempts,
    capitalizationAccuracy:
      capitalizationAttempts > 0
        ? computeAccuracy(capitalizationAttempts - capitalizationErrors, capitalizationAttempts)
        : null,
    totalBackspaces: backspaceCount,
    avgBackspaceRate:
      results.length > 0 ? roundTo(backspaceRatesSum / results.length, 1) : 0,
    avgAccuracyDrift: driftCount > 0 ? roundTo(driftSum / driftCount, 1) : null,
  };
}
