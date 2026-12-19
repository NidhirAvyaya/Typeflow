import type { AICoachReport } from "@/types/typing";
import { z } from "zod";

export const analyseRequestSchema = z.object({
  wpm: z.number().min(0).max(400),
  rawWpm: z.number().min(0).max(450),
  accuracy: z.number().min(0).max(100),
  cpm: z.number().min(0).max(2500),
  consistency: z.number().min(0).max(100),
  errorCount: z.number().min(0),
  durationElapsedSec: z.number().min(0),
  category: z.string().min(1).max(60),
  difficulty: z.string().min(1).max(30),
  confusedPairs: z
    .array(
      z.object({
        expected: z.string().max(12),
        typed: z.string().max(12),
        count: z.number().min(1),
      })
    )
    .max(10)
    .default([]),
  frequentMistypedKeys: z
    .array(
      z.object({
        key: z.string().max(12),
        errors: z.number().min(0),
        attempts: z.number().min(0),
        accuracy: z.number().min(0).max(100),
      })
    )
    .max(10)
    .default([]),
  punctuationAccuracy: z.number().min(0).max(100).nullable().default(null),
  capitalizationAccuracy: z.number().min(0).max(100).nullable().default(null),
  missingSpaces: z.number().min(0).default(0),
  extraSpaces: z.number().min(0).default(0),
  backspaceRate: z.number().min(0).max(100).default(0),
  accuracyDrift: z.number().min(-100).max(100).nullable().default(null),
  historicalAvgWpm: z.number().min(0).max(400).nullable().default(null),
  historicalAvgAccuracy: z.number().min(0).max(100).nullable().default(null),
  historicalTestsCount: z.number().min(0).default(0),
});

export type AnalyseRequestPayload = z.infer<typeof analyseRequestSchema>;

export const aiCoachOutputSchema = z.object({
  summary: z.string(),
  strengths: z.array(z.string()).min(1).max(4),
  weaknesses: z
    .array(
      z.object({
        area: z.string(),
        metric: z.string(),
        explanation: z.string(),
        drillFocus: z.string(),
      })
    )
    .min(1)
    .max(4),
  recurringMistakes: z.array(z.string()).max(5),
  dailyGoal: z.object({
    targetWpm: z.number(),
    targetAccuracy: z.number(),
    minutesPerDay: z.number(),
    plan: z.string(),
  }),
  recommendedDrills: z
    .array(
      z.object({
        title: z.string(),
        focus: z.string(),
        rationale: z.string(),
        passage: z.string(),
      })
    )
    .min(1)
    .max(3),
  sessionComparison: z.string().nullable(),
});

function buildConfusionPassage(expected: string, typed: string): string {
  const a = expected.toLowerCase();
  const b = typed.toLowerCase();
  const pairs: Record<string, string> = {
    "c:k": "clear clockwork keeps quick checks crisp, cracking awkward locks back cleanly without skipping keys.",
    "k:c": "quick clicks track crisp blocks; check kinetic kicks, lock black cables, and mark exact chunks.",
    "i:e": "receive clear relief, believe quiet pieces, perceive wide fields, and keep precise timing inside lines.",
    "e:i": "either metric yields steady speed; keep brief reviews crisp, verify entries, and refine timing.",
    "n:m": "minimal motion maintains nimble momentum, naming common minimums and measuring main timing.",
    "m:n": "modern minds manage calm movement, noting minute moments and maintaining clean meaning.",
  };
  const key = `${a}:${b}`;
  if (pairs[key]) return pairs[key];
  return `Focus smoothly on alternating '${expected}' and '${typed}' in steady cadence. Keep each transition clean: ${expected}${typed} ${typed}${expected} ${expected}a${typed} ${typed}e${expected} — crisp rhythm first, then gradual speed.`;
}

/**
 * Deterministic coaching fallback when OPENAI_API_KEY is not configured or unreachable.
 * Strictly grounded in the measured session aggregates without inventing physical causes.
 */
export function buildFallbackCoachReport(input: AnalyseRequestPayload): AICoachReport {
  const strengths: string[] = [];
  if (input.accuracy >= 96) {
    strengths.push(`Strong accuracy at ${input.accuracy}%, keeping error recovery overhead low.`);
  } else if (input.accuracy >= 92) {
    strengths.push(`Solid baseline accuracy (${input.accuracy}%) with room to tighten edge cases.`);
  }
  if (input.consistency >= 82) {
    strengths.push(`Even pacing rhythm (${input.consistency}% consistency across test intervals).`);
  }
  if (input.wpm >= 70) {
    strengths.push(`High net throughput of ${input.wpm} WPM (${input.cpm} CPM).`);
  } else if (input.rawWpm >= 55) {
    strengths.push(`Raw pace reached ${input.rawWpm} WPM, showing solid underlying key speed.`);
  }
  if (strengths.length === 0) {
    strengths.push(
      `Completed a ${Math.round(input.durationElapsedSec)}s ${input.category} session, establishing a clear baseline (${input.wpm} WPM at ${input.accuracy}% accuracy).`
    );
  }

  const weaknesses: AICoachReport["weaknesses"] = [];
  const recurringMistakes: string[] = [];
  const recommendedDrills: AICoachReport["recommendedDrills"] = [];

  if (input.confusedPairs.length > 0) {
    const top = input.confusedPairs[0];
    const exp = top.expected === " " ? "Space" : top.expected;
    const act = top.typed === " " ? "Space" : top.typed;
    weaknesses.push({
      area: `${exp}/${act} key confusion`,
      metric: `${top.count} substitution${top.count === 1 ? "" : "s"}`,
      explanation: `Measured ${top.count} instance${top.count === 1 ? "" : "s"} where '${act}' was pressed instead of '${exp}'.`,
      drillFocus: `Alternating '${exp}' and '${act}' discrimination drill`,
    });
    recurringMistakes.push(
      `Typing '${act}' when '${exp}' was expected (${top.count}× in this session).`
    );
    recommendedDrills.push({
      title: `${exp.toUpperCase()} / ${act.toUpperCase()} Contrast Drill`,
      focus: "Key discrimination",
      rationale: `Targets your most frequent directly measured substitution (${exp} → ${act}).`,
      passage: buildConfusionPassage(top.expected, top.typed),
    });
  }

  if (input.punctuationAccuracy !== null && input.punctuationAccuracy < 90) {
    weaknesses.push({
      area: "Punctuation precision",
      metric: `${input.punctuationAccuracy}% accuracy`,
      explanation: `Punctuation characters lagged behind your overall accuracy (${input.accuracy}%), creating mid-sentence hesitations.`,
      drillFocus: "Punctuation-dense prose with commas, colons, and quotes",
    });
    recurringMistakes.push(`Punctuation accuracy measured ${input.punctuationAccuracy}%.`);
    recommendedDrills.push({
      title: "Punctuation Flow Session",
      focus: "Punctuation",
      rationale: "Rebuilds smooth transitions into commas, colons, quotes, and dashes.",
      passage:
        "Clear notes matter: commas pause, semicolons link; quotes frame \"exact terms\" — and question marks? They reset cadence cleanly.",
    });
  }

  if (input.capitalizationAccuracy !== null && input.capitalizationAccuracy < 90) {
    weaknesses.push({
      area: "Capitalization timing",
      metric: `${input.capitalizationAccuracy}% accuracy`,
      explanation: `Uppercase characters recorded ${input.capitalizationAccuracy}% accuracy, indicating shift timing mismatches.`,
      drillFocus: "Mixed-case sentences and identifiers",
    });
    recurringMistakes.push(`Capitalization accuracy measured ${input.capitalizationAccuracy}%.`);
  }

  if (input.missingSpaces + input.extraSpaces >= 2) {
    weaknesses.push({
      area: "Spacing discipline",
      metric: `${input.missingSpaces} missing / ${input.extraSpaces} extra`,
      explanation: `Word-boundary errors accounted for ${input.missingSpaces + input.extraSpaces} mistakes in this run.`,
      drillFocus: "Short word cadence with deliberate end-of-word spaces",
    });
    recurringMistakes.push(
      `${input.missingSpaces} missing spaces and ${input.extraSpaces} extra spaces detected.`
    );
  }

  if (input.accuracy < 93 || input.backspaceRate >= 8) {
    weaknesses.push({
      area: "Correction overhead",
      metric: `${input.accuracy}% acc · ${input.backspaceRate}% backspace`,
      explanation: `Net speed (${input.wpm} WPM) trailed raw speed (${input.rawWpm} WPM) by ${(input.rawWpm - input.wpm).toFixed(1)} WPM due to errors and corrections.`,
      drillFocus: "Accuracy-first pacing at 97%+ target",
    });
    recommendedDrills.push({
      title: "Zero-Backspace Control Run",
      focus: "Accuracy",
      rationale: "Closing the gap between raw and net WPM yields immediate speed gains.",
      passage:
        "slow smooth keystrokes build lasting speed while rushed corrections drain rhythm calm steady focus keeps every word clean and accurate",
    });
  }

  if (input.consistency < 78) {
    weaknesses.push({
      area: "Pacing consistency",
      metric: `${input.consistency}% consistency`,
      explanation: `Speed varied notably between 1-second windows. Even cadence usually improves both endurance and net accuracy.`,
      drillFocus: "Steady metronome-paced repetition",
    });
  }

  if (weaknesses.length === 0) {
    weaknesses.push({
      area: "Top-end speed ceiling",
      metric: `${input.wpm} WPM net`,
      explanation: `No major error cluster appeared in this session. You can safely push slightly faster phrasing while protecting ${input.accuracy}% accuracy.`,
      drillFocus: "Progressive speed bursts",
    });
  }

  if (recommendedDrills.length === 0) {
    recommendedDrills.push({
      title: "Balanced Cadence Builder",
      focus: "Speed & rhythm",
      rationale: "Maintains high accuracy while nudging average word transitions faster.",
      passage:
        "steady rhythm sharpens precision across every line when accuracy holds above ninety six percent natural speed follows cleanly without forced bursts",
    });
  }

  let sessionComparison: string | null = null;
  if (input.historicalTestsCount >= 1 && input.historicalAvgWpm !== null && input.historicalAvgAccuracy !== null) {
    const wpmDiff = input.wpm - input.historicalAvgWpm;
    const accDiff = input.accuracy - input.historicalAvgAccuracy;
    const wpmPhrase = wpmDiff >= 0 ? `+${wpmDiff.toFixed(1)} WPM above` : `${wpmDiff.toFixed(1)} WPM below`;
    const accPhrase = accDiff >= 0 ? `+${accDiff.toFixed(1)}% above` : `${accDiff.toFixed(1)}% below`;
    sessionComparison = `Compared with your previous ${input.historicalTestsCount} recorded test${input.historicalTestsCount === 1 ? "" : "s"}, this run was ${wpmPhrase} your average speed (${input.historicalAvgWpm.toFixed(1)} WPM) and ${accPhrase} your average accuracy (${input.historicalAvgAccuracy.toFixed(1)}%).`;
  }

  const targetWpm = Math.max(20, Math.round(input.wpm + (input.accuracy >= 95 ? 4 : 2)));
  const targetAccuracy = Math.min(99, Math.max(95, Math.round(input.accuracy + (input.accuracy < 95 ? 3 : 0.5))));

  return {
    source: "deterministic-fallback",
    generatedAt: new Date().toISOString(),
    summary: `You completed this ${input.category} run at ${input.wpm} net WPM (${input.rawWpm} raw) with ${input.accuracy}% accuracy and ${input.consistency}% pacing consistency. ${
      weaknesses[0]
        ? `Your highest-leverage focus right now is ${weaknesses[0].area.toLowerCase()} (${weaknesses[0].metric}).`
        : "Your fundamentals look well balanced across speed and control."
    }`,
    strengths,
    weaknesses: weaknesses.slice(0, 4),
    recurringMistakes,
    dailyGoal: {
      targetWpm,
      targetAccuracy,
      minutesPerDay: 10,
      plan: `Spend 4 minutes on your targeted weakness drill, 4 minutes on steady 60-second ${input.category} runs aiming for ${targetAccuracy}%+ accuracy, and 2 minutes reviewing your keyboard heatmap.`,
    },
    recommendedDrills: recommendedDrills.slice(0, 3),
    sessionComparison,
  };
}
