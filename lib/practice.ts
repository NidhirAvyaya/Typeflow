import type { CompletedTestResult, PracticeDrill } from "@/types/typing";
import { aggregateHistoryPatterns } from "./analytics";

const BASE_DRILLS: PracticeDrill[] = [
  {
    id: "drill-ck-confusion",
    title: "C / K Key Confusion",
    subtitle: "Crisp alternating patterns for commonly swapped sounds",
    focusTag: "Key Accuracy",
    difficulty: "medium",
    category: "custom",
    targetKeys: ["c", "k"],
    estimatedSec: 45,
    passage:
      "clear clockwork keeps quick checks crisp, cracking awkward locks back cleanly without skipping keys while tracking exact clicks across black cables",
    reason: "Targets one of the most frequent phonetic substitutions in rapid typing.",
    priority: "medium",
  },
  {
    id: "drill-bigrams",
    title: "Tricky Letter Combinations",
    subtitle: "Smooth transitions across th, ion, ing, er, qu, and st",
    focusTag: "Transitions",
    difficulty: "medium",
    category: "custom",
    estimatedSec: 45,
    passage:
      "thinking through quiet questions strengthens rhythmic execution faster than rushing uncertain sequences during important engineering sessions",
    reason: "Reduces micro-pauses inside common English multi-character clusters.",
    priority: "medium",
  },
  {
    id: "drill-punctuation",
    title: "Punctuation Precision",
    subtitle: "Commas, colons, semicolons, quotes, and question marks",
    focusTag: "Punctuation",
    difficulty: "medium",
    category: "punctuation",
    estimatedSec: 60,
    passage:
      "\"Accuracy drives speed,\" he reminded the team; \"every comma, colon, and dash counts!\" Ready to test your rhythm? Track every pause: measure, adjust, repeat.",
    reason: "Sharpens symbol accuracy without breaking sentence cadence.",
    priority: "medium",
  },
  {
    id: "drill-capitalization",
    title: "Capitalization & Shift Sync",
    subtitle: "Acronyms, proper nouns, and sentence-start capitals",
    focusTag: "Capitalization",
    difficulty: "medium",
    category: "custom",
    estimatedSec: 45,
    passage:
      "TypeFlow tracks Weekly Progress across London, Tokyo, and New York. Use clean Shift timing for API keys, SQL queries, HTTP headers, and JavaScript modules.",
    reason: "Synchronizes Shift transitions to cut accidental lowercase/uppercase slips.",
    priority: "medium",
  },
  {
    id: "drill-numbers",
    title: "Numbers & Top-Row Fluency",
    subtitle: "Dates, percentages, versions, and prices",
    focusTag: "Numbers",
    difficulty: "medium",
    category: "numbers",
    estimatedSec: 50,
    passage:
      "Release v2.4.0 shipped on 2026-12-19 with 98.5% accuracy, 14.8% lower latency, $1,250 saved, and 8080/api handling 420 req/sec at 100ms p95.",
    reason: "Strengthens top-row reach and symbol switching for technical work.",
    priority: "low",
  },
  {
    id: "drill-accuracy-lock",
    title: "Accuracy-First Control",
    subtitle: "Zero-correction mindset targeting 98%+",
    focusTag: "Accuracy",
    difficulty: "easy",
    category: "common",
    estimatedSec: 60,
    passage:
      "smooth steady control beats rushed speed every time keep your eyes one word ahead breathe easily and let each key land cleanly without reaching for backspace",
    reason: "Minimizes backspace overhead so raw speed converts into net WPM.",
    priority: "medium",
  },
  {
    id: "drill-speed-burst",
    title: "High-Cadence Speed Builder",
    subtitle: "High-frequency words to lift cruising WPM",
    focusTag: "Speed",
    difficulty: "easy",
    category: "common",
    estimatedSec: 30,
    passage:
      "the time will come when work feels fast and light with good focus every line flows right through your hands make each step clear and move to the next word",
    reason: "Builds top-end keystroke velocity using familiar vocabulary.",
    priority: "low",
  },
];

export function buildPersonalizedDrills(results: CompletedTestResult[]): PracticeDrill[] {
  if (results.length === 0) {
    return BASE_DRILLS;
  }

  const agg = aggregateHistoryPatterns(results);
  const custom: PracticeDrill[] = [];

  if (agg.confusedPairs.length > 0) {
    const top = agg.confusedPairs[0];
    const exp = top.expected === " " ? "Space" : top.expected;
    const act = top.typed === " " ? "Space" : top.typed;
    custom.push({
      id: `drill-personal-confusion-${exp}-${act}`,
      title: `Fix '${exp}' → '${act}' Confusion`,
      subtitle: `Detected ${top.count} time${top.count === 1 ? "" : "s"} in your history`,
      focusTag: "Personalized",
      difficulty: "medium",
      category: "custom",
      targetKeys: [top.expected, top.typed],
      estimatedSec: 40,
      passage: `${exp}${act} ${act}${exp} — keep ${exp} and ${act} distinct and steady. Check each word carefully before releasing: clear ${exp} hits, clean ${act} hits, balanced pace.`,
      reason: `Generated directly from your recorded ${exp} → ${act} substitution pattern.`,
      priority: "high",
    });
  }

  if (agg.mistakeWords.length >= 2) {
    const words = agg.mistakeWords.slice(0, 6).map((w) => w.word);
    const expanded = [...words, ...words, ...words]
      .map((w, idx) => (idx % 5 === 4 ? `${w}.` : w))
      .join(" ");
    custom.push({
      id: "drill-personal-words",
      title: "Your Most Mistyped Words",
      subtitle: words.slice(0, 4).join(", "),
      focusTag: "Personalized",
      difficulty: "medium",
      category: "custom",
      estimatedSec: 45,
      passage: expanded,
      reason: "Repeats the exact words where errors occurred most often in your sessions.",
      priority: "high",
    });
  }

  if (agg.slowestTransitions.length > 0) {
    const topBigrams = agg.slowestTransitions.slice(0, 4).map((b) => b.bigram);
    custom.push({
      id: "drill-personal-bigrams",
      title: "Slowest Transition Repair",
      subtitle: `Targeting: ${topBigrams.join(", ")}`,
      focusTag: "Transitions",
      difficulty: "medium",
      category: "custom",
      estimatedSec: 40,
      passage: topBigrams
        .map((bg) => `${bg} ${bg}${bg} a${bg}e o${bg}i`)
        .concat(topBigrams.map((bg) => `${bg}ing ${bg}ed ${bg}er`))
        .join(" "),
      reason: `Your highest measured inter-key intervals included '${topBigrams[0]}'.`,
      priority: "high",
    });
  }

  const prioritizedBase = BASE_DRILLS.map((drill) => {
    if (
      drill.id === "drill-punctuation" &&
      agg.punctuationAccuracy !== null &&
      agg.punctuationAccuracy < 90
    ) {
      return {
        ...drill,
        priority: "high" as const,
        reason: `Your measured punctuation accuracy is ${agg.punctuationAccuracy}%.`,
      };
    }
    if (
      drill.id === "drill-capitalization" &&
      agg.capitalizationAccuracy !== null &&
      agg.capitalizationAccuracy < 90
    ) {
      return {
        ...drill,
        priority: "high" as const,
        reason: `Your measured capitalization accuracy is ${agg.capitalizationAccuracy}%.`,
      };
    }
    return drill;
  });

  return [...custom, ...prioritizedBase].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.priority] - order[b.priority];
  });
}
