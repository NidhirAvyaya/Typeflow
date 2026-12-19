export type TestModeType = "time" | "words";

export type TimeOption = 15 | 30 | 60 | 120;
export type WordOption = 10 | 25 | 50 | 100;

export type Difficulty = "easy" | "medium" | "hard" | "expert";

export type TextCategory =
  | "common"
  | "advanced"
  | "programming"
  | "numbers"
  | "punctuation"
  | "mixed"
  | "custom";

export interface TestConfig {
  modeType: TestModeType;
  durationSec: number; // used when modeType === 'time'
  wordCount: number; // used when modeType === 'words'
  difficulty: Difficulty;
  category: TextCategory;
  customText?: string;
  label?: string; // e.g., practice drill title
}

export interface KeyStat {
  key: string; // normalized single char (lowercase for letters, exact for symbols/space)
  attempts: number;
  correct: number;
  errors: number;
  totalIntervalMs: number;
  intervalSamples: number;
  avgIntervalMs: number | null;
  accuracy: number; // 0-100
}

export interface ConfusionPair {
  expected: string;
  typed: string;
  count: number;
}

export interface BigramStat {
  bigram: string;
  count: number;
  avgIntervalMs: number;
  errors: number;
}

export interface TimelinePoint {
  second: number;
  wpm: number;
  rawWpm: number;
  errors: number;
  accuracy: number;
}

export interface PatternSummary {
  frequentMistypedKeys: Array<{
    key: string;
    errors: number;
    attempts: number;
    accuracy: number;
  }>;
  confusedPairs: ConfusionPair[];
  repeatedMistakeWords: Array<{ word: string; count: number }>;
  missingSpaces: number;
  extraSpaces: number;
  punctuationErrors: number;
  punctuationAttempts: number;
  punctuationAccuracy: number | null;
  capitalizationErrors: number;
  capitalizationAttempts: number;
  capitalizationAccuracy: number | null;
  slowestTransitions: BigramStat[];
  backspaceCount: number;
  backspaceRate: number; // backspaces per 100 keypresses
  accuracyFirstHalf: number | null;
  accuracySecondHalf: number | null;
  accuracyDrift: number | null; // secondHalf - firstHalf
  speedVariance: number;
  notes: Array<{
    id: string;
    title: string;
    evidence: string;
    severity: "info" | "warning" | "focus";
    measured: boolean; // distinguishes measured facts from suggestions
    suggestion: string;
  }>;
}

export interface LiveMetrics {
  wpm: number;
  rawWpm: number;
  cpm: number;
  accuracy: number;
  errorCount: number;
  correctChars: number;
  incorrectChars: number;
  extraChars: number;
  missedChars: number;
  totalTypedChars: number;
  elapsedSec: number;
  remainingSec: number | null;
}

export interface CompletedTestResult {
  id: string;
  createdAt: string; // ISO string
  config: {
    modeType: TestModeType;
    durationSec: number;
    wordCount: number;
    difficulty: Difficulty;
    category: TextCategory;
    label?: string;
  };
  wpm: number;
  rawWpm: number;
  cpm: number;
  accuracy: number;
  consistency: number; // 0-100
  errorCount: number; // unfixed + corrected mistakes recorded
  uncorrectedErrors: number;
  correctChars: number;
  incorrectChars: number;
  totalTypedChars: number;
  durationElapsedSec: number;
  xpEarned: number;
  timeline: TimelinePoint[];
  keyStats: Record<string, KeyStat>;
  patterns: PatternSummary;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: "speed" | "accuracy" | "volume" | "streak" | "mastery";
  unlockedAt?: string;
  progress: number; // 0-1
  targetLabel: string;
}

export interface GamificationProfile {
  totalXp: number;
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  levelTitle: string;
  currentStreak: number;
  longestStreak: number;
  achievements: Achievement[];
}

export interface PracticeDrill {
  id: string;
  title: string;
  subtitle: string;
  focusTag: string;
  difficulty: Difficulty;
  category: TextCategory;
  targetKeys?: string[];
  estimatedSec: number;
  passage: string;
  reason: string;
  priority: "high" | "medium" | "low";
}

export interface AICoachReport {
  source: "openai" | "deterministic-fallback";
  modelUsed?: string;
  generatedAt: string;
  summary: string;
  strengths: string[];
  weaknesses: Array<{
    area: string;
    metric: string;
    explanation: string;
    drillFocus: string;
  }>;
  recurringMistakes: string[];
  dailyGoal: {
    targetWpm: number;
    targetAccuracy: number;
    minutesPerDay: number;
    plan: string;
  };
  recommendedDrills: Array<{
    title: string;
    focus: string;
    rationale: string;
    passage: string;
  }>;
  sessionComparison: string | null;
}

export interface LocalUserData {
  version: 1;
  results: CompletedTestResult[];
  aiReports: Array<{
    id: string;
    testId: string;
    report: AICoachReport;
  }>;
}
