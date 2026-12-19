"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, SlidersHorizontal, Sparkles } from "lucide-react";
import type {
  CompletedTestResult,
  Difficulty,
  TestConfig,
  TextCategory,
  TimeOption,
  TimelinePoint,
  WordOption,
} from "@/types/typing";
import { CATEGORY_META, DIFFICULTY_META, generatePassage } from "@/lib/passages";
import {
  computeAccuracy,
  computeBufferDiff,
  computeConsistency,
  computeCpm,
  computeLiveMetrics,
  computeRawWpm,
  computeWpm,
  finalizeKeyStats,
  normalizeKey,
} from "@/lib/typing-engine";
import { analyzeTestSession, type EphemeralKeystrokeEvent } from "@/lib/analytics";
import { calculateTestXp } from "@/lib/gamification";
import { saveTestResult } from "@/lib/storage";
import { useUserData } from "@/lib/useUserData";
import { TypingArea } from "./TypingArea";
import { LiveStats } from "./LiveStats";
import { Timer } from "./Timer";
import { ResultsCard } from "./ResultsCard";

const TIME_OPTIONS: TimeOption[] = [15, 30, 60, 120];
const WORD_OPTIONS: WordOption[] = [10, 25, 50, 100];
const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard", "expert"];
const CATEGORIES: TextCategory[] = [
  "common",
  "advanced",
  "programming",
  "numbers",
  "punctuation",
  "mixed",
  "custom",
];

function wordCountForConfig(config: TestConfig): number {
  if (config.modeType === "words") return config.wordCount;
  // Estimate enough words so fast typists rarely exhaust passage before timer expires
  if (config.durationSec <= 15) return 55;
  if (config.durationSec <= 30) return 95;
  if (config.durationSec <= 60) return 175;
  return 280;
}

interface TypingEngineProps {
  initialConfig?: Partial<TestConfig>;
}

export function TypingEngine({ initialConfig }: TypingEngineProps) {
  const { data } = useUserData();
  const [config, setConfig] = useState<TestConfig>({
    modeType: initialConfig?.modeType ?? "time",
    durationSec: initialConfig?.durationSec ?? 30,
    wordCount: initialConfig?.wordCount ?? 25,
    difficulty: initialConfig?.difficulty ?? "medium",
    category: initialConfig?.category ?? "common",
    customText: initialConfig?.customText ?? "",
    label: initialConfig?.label,
  });

  const [customDraft, setCustomDraft] = useState(initialConfig?.customText ?? "");
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [showCustomDuration, setShowCustomDuration] = useState(false);
  const [customDurationInput, setCustomDurationInput] = useState("45");

  const [seed, setSeed] = useState(101);
  const [target, setTarget] = useState(() =>
    generatePassage({
      category: initialConfig?.category ?? "common",
      difficulty: initialConfig?.difficulty ?? "medium",
      wordCount:
        initialConfig?.category === "custom" && initialConfig?.customText
          ? initialConfig.customText.split(/\s+/).length
          : wordCountForConfig({
              modeType: initialConfig?.modeType ?? "time",
              durationSec: initialConfig?.durationSec ?? 30,
              wordCount: initialConfig?.wordCount ?? 25,
              difficulty: initialConfig?.difficulty ?? "medium",
              category: initialConfig?.category ?? "common",
            }),
      customText: initialConfig?.customText,
      seed: 101,
    })
  );

  const [typed, setTyped] = useState("");
  const [focused, setFocused] = useState(false);
  const [started, setStarted] = useState(false);
  const [finishedResult, setFinishedResult] = useState<CompletedTestResult | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [errorKeystrokes, setErrorKeystrokes] = useState(0);

  // Ephemeral in-memory telemetry refs (discarded after finishing test)
  const startedAtRef = useRef<number | null>(null);
  const lastKeyTimeRef = useRef<number | null>(null);
  const eventsRef = useRef<EphemeralKeystrokeEvent[]>([]);
  const keyStatsRef = useRef<
    Map<
      string,
      { attempts: number; correct: number; errors: number; totalIntervalMs: number; intervalSamples: number }
    >
  >(new Map());
  const backspaceCountRef = useRef(0);
  const timelineRef = useRef<TimelinePoint[]>([]);
  const lastSampleSecondRef = useRef(0);
  const typedRef = useRef("");
  const finishedRef = useRef(false);
  const keyCountsRef = useRef({ total: 0, correct: 0, errors: 0 });
  const targetRef = useRef(target);

  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  // Helper to extract the word at a character index
  const wordAtIndex = (text: string, index: number): string => {
    const start = Math.max(0, text.lastIndexOf(" ", index - 1) + 1);
    const nextSpace = text.indexOf(" ", index);
    const end = nextSpace === -1 ? text.length : nextSpace;
    return text.slice(start, end);
  };

  const resetSession = useCallback(
    (nextConfig: TestConfig = config, regenerate = true, explicitSeed?: number) => {
      const nextSeed = explicitSeed ?? Math.floor(Math.random() * 1_000_000);
      if (regenerate) {
        setSeed(nextSeed);
        const generated = generatePassage({
          category: nextConfig.category,
          difficulty: nextConfig.difficulty,
          wordCount:
            nextConfig.category === "custom" && nextConfig.customText?.trim()
              ? nextConfig.customText.trim().split(/\s+/).length
              : wordCountForConfig(nextConfig),
          customText: nextConfig.customText,
          seed: nextSeed,
        });
        setTarget(generated);
        targetRef.current = generated;
      }

      setTyped("");
      typedRef.current = "";
      setStarted(false);
      setFinishedResult(null);
      setElapsedSec(0);
      setTotalKeystrokes(0);
      setCorrectKeystrokes(0);
      setErrorKeystrokes(0);

      startedAtRef.current = null;
      lastKeyTimeRef.current = null;
      eventsRef.current = [];
      keyStatsRef.current = new Map();
      backspaceCountRef.current = 0;
      timelineRef.current = [];
      lastSampleSecondRef.current = 0;
      finishedRef.current = false;
      keyCountsRef.current = { total: 0, correct: 0, errors: 0 };
    },
    [config]
  );

  const finishSession = useCallback(
    (finalElapsedSec: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;

      const safeElapsed = Math.max(0.5, finalElapsedSec);
      const currentTarget = targetRef.current;
      const currentTyped = typedRef.current;
      const diff = computeBufferDiff(currentTarget, currentTyped);
      const { total, correct, errors } = keyCountsRef.current;

      const wpm = computeWpm(diff.correctChars, safeElapsed);
      const rawWpm = computeRawWpm(Math.max(currentTyped.length, total), safeElapsed);
      const cpm = computeCpm(diff.correctChars, safeElapsed);
      const accuracy =
        total > 0
          ? computeAccuracy(correct, total)
          : computeAccuracy(diff.correctChars, Math.max(1, currentTyped.length));

      const timeline = [...timelineRef.current];
      const finalSecInt = Math.max(1, Math.round(safeElapsed));
      if (timeline.length === 0 || timeline[timeline.length - 1].second < finalSecInt) {
        timeline.push({
          second: finalSecInt,
          wpm,
          rawWpm,
          errors,
          accuracy,
        });
      }

      const consistency = computeConsistency(timeline);
      const keyStats = finalizeKeyStats(keyStatsRef.current);
      const patterns = analyzeTestSession({
        events: eventsRef.current,
        backspaceCount: backspaceCountRef.current,
        keyStats,
        target: currentTarget,
        typed: currentTyped,
        consistency,
      });

      const xpEarned = calculateTestXp({
        wpm,
        accuracy,
        correctChars: diff.correctChars,
        durationElapsedSec: safeElapsed,
      });

      const result: CompletedTestResult = {
        id: `tf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        config: {
          modeType: config.modeType,
          durationSec: config.durationSec,
          wordCount: config.wordCount,
          difficulty: config.difficulty,
          category: config.category,
          label: config.label,
        },
        wpm,
        rawWpm,
        cpm,
        accuracy,
        consistency,
        errorCount: errors,
        uncorrectedErrors: diff.incorrectChars,
        correctChars: diff.correctChars,
        incorrectChars: diff.incorrectChars,
        totalTypedChars: currentTyped.length,
        durationElapsedSec: Math.round(safeElapsed * 10) / 10,
        xpEarned,
        timeline,
        keyStats,
        patterns,
      };

      // Clear ephemeral keystroke log immediately after aggregation
      eventsRef.current = [];
      saveTestResult(result);
      setFinishedResult(result);
    },
    [config]
  );

  // High-resolution timer interval when test is running
  useEffect(() => {
    if (!started || finishedResult) return;

    const timerId = window.setInterval(() => {
      if (!startedAtRef.current || finishedRef.current) return;
      const elapsed = (performance.now() - startedAtRef.current) / 1000;
      setElapsedSec(elapsed);

      const currentSecInt = Math.floor(elapsed);
      if (currentSecInt > lastSampleSecondRef.current && currentSecInt >= 1) {
        lastSampleSecondRef.current = currentSecInt;
        const diff = computeBufferDiff(targetRef.current, typedRef.current);
        const { total, correct, errors } = keyCountsRef.current;
        timelineRef.current.push({
          second: currentSecInt,
          wpm: computeWpm(diff.correctChars, elapsed),
          rawWpm: computeRawWpm(Math.max(typedRef.current.length, total), elapsed),
          errors,
          accuracy:
            total > 0
              ? computeAccuracy(correct, total)
              : computeAccuracy(diff.correctChars, Math.max(1, typedRef.current.length)),
        });
      }

      if (config.modeType === "time" && elapsed >= config.durationSec) {
        setElapsedSec(config.durationSec);
        finishSession(config.durationSec);
      }
    }, 100);

    return () => window.clearInterval(timerId);
  }, [started, finishedResult, config.modeType, config.durationSec, finishSession]);

  const handleKeyInput = useCallback(
    (char: string) => {
      if (finishedRef.current) return;

      const now = performance.now();
      if (!startedAtRef.current) {
        startedAtRef.current = now;
        setStarted(true);
      }

      const prevTime = lastKeyTimeRef.current;
      const intervalMs = prevTime !== null ? now - prevTime : null;
      lastKeyTimeRef.current = now;

      const idx = typedRef.current.length;
      const expected = targetRef.current[idx];
      if (expected === undefined) {
        const elapsed = (now - startedAtRef.current) / 1000;
        finishSession(elapsed);
        return;
      }

      const isCorrect = char === expected;

      // Update key aggregate stats
      const normKey = normalizeKey(expected);
      const stat = keyStatsRef.current.get(normKey) ?? {
        attempts: 0,
        correct: 0,
        errors: 0,
        totalIntervalMs: 0,
        intervalSamples: 0,
      };
      stat.attempts++;
      if (isCorrect) stat.correct++;
      else stat.errors++;
      if (intervalMs !== null && intervalMs > 15 && intervalMs < 2500) {
        stat.totalIntervalMs += intervalMs;
        stat.intervalSamples++;
      }
      keyStatsRef.current.set(normKey, stat);

      // Record ephemeral event for post-test pattern detection
      eventsRef.current.push({
        expected,
        actual: char,
        correct: isCorrect,
        index: idx,
        timestampMs: now,
        intervalMs,
        word: wordAtIndex(targetRef.current, idx),
      });

      keyCountsRef.current.total++;
      if (isCorrect) keyCountsRef.current.correct++;
      else keyCountsRef.current.errors++;

      setTotalKeystrokes(keyCountsRef.current.total);
      setCorrectKeystrokes(keyCountsRef.current.correct);
      setErrorKeystrokes(keyCountsRef.current.errors);

      const nextTyped = typedRef.current + char;
      typedRef.current = nextTyped;
      setTyped(nextTyped);

      // Finish automatically when passage is completed
      if (nextTyped.length >= targetRef.current.length) {
        const elapsed = (now - startedAtRef.current) / 1000;
        finishSession(elapsed);
      }
    },
    [finishSession]
  );

  const handleBackspace = useCallback((ctrlWord?: boolean) => {
    if (finishedRef.current || typedRef.current.length === 0) return;
    backspaceCountRef.current++;

    const current = typedRef.current;
    let next = current.slice(0, -1);
    if (ctrlWord) {
      const trimmed = current.trimEnd();
      const lastSpace = trimmed.lastIndexOf(" ");
      next = lastSpace === -1 ? "" : trimmed.slice(0, lastSpace + 1);
    }
    typedRef.current = next;
    setTyped(next);
  }, []);

  const updateConfig = (partial: Partial<TestConfig>) => {
    const next: TestConfig = { ...config, ...partial };
    if (partial.category && partial.category !== "custom") {
      next.label = undefined;
    }
    if (partial.category === "custom" && !next.customText?.trim()) {
      setShowCustomModal(true);
      return;
    }
    setConfig(next);
    resetSession(next, true);
  };

  const applyCustomText = () => {
    const cleaned = customDraft.replace(/\s+/g, " ").trim();
    if (cleaned.length < 5) return;
    const next: TestConfig = {
      ...config,
      category: "custom",
      modeType: "words",
      wordCount: cleaned.split(/\s+/).length,
      customText: cleaned,
      label: "Custom Passage",
    };
    setConfig(next);
    setShowCustomModal(false);
    resetSession(next, true);
  };

  const applyCustomDuration = () => {
    const parsed = parseInt(customDurationInput, 10);
    if (Number.isNaN(parsed) || parsed < 5 || parsed > 600) return;
    const next: TestConfig = { ...config, modeType: "time", durationSec: parsed };
    setConfig(next);
    setShowCustomDuration(false);
    resetSession(next, true);
  };

  const startAIDrill = (passage: string, title: string) => {
    const cleaned = passage.replace(/\s+/g, " ").trim();
    const next: TestConfig = {
      ...config,
      modeType: "words",
      category: "custom",
      wordCount: cleaned.split(/\s+/).length,
      customText: cleaned,
      label: title,
    };
    setConfig(next);
    resetSession(next, true);
  };

  const liveMetrics = computeLiveMetrics({
    target,
    typed,
    elapsedSec,
    durationSec: config.modeType === "time" ? config.durationSec : null,
    totalKeystrokes,
    correctKeystrokes,
    errorKeystrokes,
  });

  const wordsCompleted = typed.trim().length > 0 ? typed.trim().split(/\s+/).length : 0;
  const totalWordsInTarget = target.trim().split(/\s+/).filter(Boolean).length;

  if (finishedResult) {
    return (
      <ResultsCard
        result={finishedResult}
        historicalResults={data.results}
        onRetry={() => resetSession(config, false, seed)}
        onNewTest={() => resetSession(config, true)}
        onStartDrill={startAIDrill}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Control bar */}
      <div className="tf-card p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Mode selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex rounded-lg border border-white/[0.08] bg-[#0b0d11] p-0.5 text-xs font-mono">
              <button
                type="button"
                onClick={() => updateConfig({ modeType: "time" })}
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  config.modeType === "time"
                    ? "bg-[#38bdf8]/20 text-[#7dd3fc] font-semibold"
                    : "text-[#7d8596] hover:text-white"
                }`}
              >
                Time
              </button>
              <button
                type="button"
                onClick={() => updateConfig({ modeType: "words" })}
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  config.modeType === "words"
                    ? "bg-[#38bdf8]/20 text-[#7dd3fc] font-semibold"
                    : "text-[#7d8596] hover:text-white"
                }`}
              >
                Words
              </button>
            </div>

            {config.modeType === "time" ? (
              <div className="flex flex-wrap items-center gap-1">
                {TIME_OPTIONS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => updateConfig({ durationSec: t })}
                    className={`rounded-lg px-2.5 py-1 text-xs font-mono transition-colors ${
                      config.durationSec === t
                        ? "bg-white/10 text-white font-semibold"
                        : "text-[#7d8596] hover:bg-white/[0.05] hover:text-white"
                    }`}
                  >
                    {t}s
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowCustomDuration((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-mono text-[#7d8596] transition-colors hover:bg-white/[0.05] hover:text-white"
                >
                  <SlidersHorizontal className="h-3 w-3" />
                  Custom
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1">
                {WORD_OPTIONS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => updateConfig({ wordCount: w })}
                    className={`rounded-lg px-2.5 py-1 text-xs font-mono transition-colors ${
                      config.wordCount === w
                        ? "bg-white/10 text-white font-semibold"
                        : "text-[#7d8596] hover:bg-white/[0.05] hover:text-white"
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Difficulty selector */}
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0b0d11] p-0.5 text-xs">
            {DIFFICULTIES.map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => updateConfig({ difficulty: diff })}
                title={DIFFICULTY_META[diff].description}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  config.difficulty === diff
                    ? "bg-[#a78bfa]/20 text-[#ddd6fe]"
                    : "text-[#7d8596] hover:text-white"
                }`}
              >
                {DIFFICULTY_META[diff].label}
              </button>
            ))}
          </div>
        </div>

        {/* Custom duration inline drawer */}
        {showCustomDuration && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.07] bg-[#0b0d11] px-3 py-2 text-xs">
            <label htmlFor="custom-sec" className="text-[#9ca3b2] font-mono">
              Duration (5–600 sec):
            </label>
            <input
              id="custom-sec"
              type="number"
              min={5}
              max={600}
              value={customDurationInput}
              onChange={(e) => setCustomDurationInput(e.target.value)}
              className="w-20 rounded-md border border-white/10 bg-[#15181e] px-2 py-1 font-mono text-white"
            />
            <button
              type="button"
              onClick={applyCustomDuration}
              className="rounded-md bg-[#38bdf8]/20 px-3 py-1 font-semibold text-[#7dd3fc] hover:bg-[#38bdf8]/30"
            >
              Apply
            </button>
          </div>
        )}

        {/* Text category selector */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                if (cat === "custom") {
                  setShowCustomModal(true);
                } else {
                  updateConfig({ category: cat });
                }
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                config.category === cat
                  ? "border-[#38bdf8]/40 bg-[#38bdf8]/12 text-[#bae6fd]"
                  : "border-transparent bg-white/[0.03] text-[#8b92a1] hover:border-white/10 hover:text-white"
              }`}
            >
              {CATEGORY_META[cat].shortLabel}
            </button>
          ))}
          {config.label && (
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#a78bfa]/15 border border-[#a78bfa]/30 px-2.5 py-0.5 text-[11px] font-mono text-[#ddd6fe]">
              <Sparkles className="h-3 w-3" />
              {config.label}
            </span>
          )}
        </div>
      </div>

      {/* Custom text composer */}
      {showCustomModal && (
        <div className="tf-card p-5 border-[#38bdf8]/30">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Custom Practice Text</h3>
            <button
              type="button"
              onClick={() => setShowCustomModal(false)}
              className="text-xs text-[#7d8596] hover:text-white"
            >
              Cancel
            </button>
          </div>
          <p className="mt-1 text-xs text-[#7d8596]">
            Paste any passage, code snippet, or study notes you want to type.
          </p>
          <textarea
            rows={4}
            value={customDraft}
            onChange={(e) => setCustomDraft(e.target.value)}
            placeholder="Paste or type your custom passage here..."
            className="mt-3 w-full rounded-xl border border-white/10 bg-[#0b0d11] p-3 font-mono text-xs text-white placeholder-[#565c6b]"
          />
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCustomModal(false)}
              className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-[#c5cad4] hover:bg-white/[0.04]"
            >
              Close
            </button>
            <button
              type="button"
              onClick={applyCustomText}
              className="rounded-lg bg-[#38bdf8] px-3.5 py-1.5 text-xs font-semibold text-[#090a0c] hover:bg-[#7dd3fc]"
            >
              Use Passage
            </button>
          </div>
        </div>
      )}

      {/* Live stats */}
      <LiveStats metrics={liveMetrics} modeType={config.modeType} started={started} />

      {/* Timer + action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Timer
          modeType={config.modeType}
          elapsedSec={elapsedSec}
          remainingSec={liveMetrics.remainingSec}
          started={started}
          progressWords={{
            completed: Math.min(wordsCompleted, totalWordsInTarget),
            total: totalWordsInTarget,
          }}
        />

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="hidden sm:inline text-[#656c7c]">
            Press <kbd className="rounded border border-white/10 bg-[#15181e] px-1.5 py-0.5 text-[#c5cad4]">Tab</kbd> or{" "}
            <kbd className="rounded border border-white/10 bg-[#15181e] px-1.5 py-0.5 text-[#c5cad4]">Esc</kbd> to restart
          </span>
          <button
            type="button"
            onClick={() => resetSession(config, true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111317] px-3 py-1.5 text-[#c5cad4] transition-colors hover:border-white/15 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Passage
          </button>
        </div>
      </div>

      {/* Typing Area */}
      <TypingArea
        target={target}
        typed={typed}
        focused={focused}
        onFocusChange={setFocused}
        onKeyInput={handleKeyInput}
        onBackspace={handleBackspace}
        onRestartShortcut={() => resetSession(config, true)}
      />

      {/* Helpful footer tip */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#656c7c]">
        <span>
          Timer begins on your first keystroke · Supports Backspace and Ctrl+Backspace word delete
        </span>
        <span>
          Deterministic WPM = (Correct chars ÷ 5) ÷ minutes
        </span>
      </div>
    </div>
  );
}
