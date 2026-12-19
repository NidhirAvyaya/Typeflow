import OpenAI from "openai";
import { NextResponse } from "next/server";
import {
  aiCoachOutputSchema,
  analyseRequestSchema,
  buildFallbackCoachReport,
} from "@/lib/ai-analysis";
import type { AICoachReport } from "@/types/typing";

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = analyseRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const apiKey = process.env.OPENAI_API_KEY;
  const configuredModel = process.env.OPENAI_MODEL?.trim();

  // If credentials or explicit model configuration are absent, return deterministic fallback cleanly.
  if (!apiKey || !configuredModel) {
    const fallback = buildFallbackCoachReport(input);
    return NextResponse.json(fallback, { status: 200 });
  }

  try {
    const client = new OpenAI({ apiKey });

    const systemPrompt = [
      "You are TypeFlow's precision typing coach.",
      "You receive ONLY aggregated typing metrics from a completed session—never raw keystroke logs.",
      "Rules:",
      "- Distinguish directly measured patterns from possible explanations.",
      "- NEVER claim to know the user's finger placement, hand posture, keyboard hardware, or physical causes.",
      "- Give concrete, encouraging, concise, data-grounded advice.",
      "- Respond ONLY with a valid JSON object matching the exact schema requested.",
      "- Keep recommended drill passages practical and 18–32 words long, directly targeting the measured weaknesses.",
    ].join("\n");

    const userPrompt = JSON.stringify({
      task: "Analyze these aggregated typing metrics and produce a structured coaching report.",
      metrics: input,
      requiredJsonShape: {
        summary: "string (2 sentences max)",
        strengths: ["string (1 to 4 concise bullets)"],
        weaknesses: [
          {
            area: "string",
            metric: "string",
            explanation: "string (measured fact + optional hedged explanation)",
            drillFocus: "string",
          },
        ],
        recurringMistakes: ["string (0 to 5 bullets)"],
        dailyGoal: {
          targetWpm: "number",
          targetAccuracy: "number",
          minutesPerDay: "number",
          plan: "string",
        },
        recommendedDrills: [
          {
            title: "string",
            focus: "string",
            rationale: "string",
            passage: "string (18-32 words)",
          },
        ],
        sessionComparison: "string or null",
      },
    });

    const completion = await client.chat.completions.create({
      model: configuredModel,
      response_format: { type: "json_object" },
      temperature: 0.4,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(buildFallbackCoachReport(input), { status: 200 });
    }

    const json = JSON.parse(content) as unknown;
    const validated = aiCoachOutputSchema.safeParse(json);
    if (!validated.success) {
      return NextResponse.json(buildFallbackCoachReport(input), { status: 200 });
    }

    const report: AICoachReport = {
      source: "openai",
      modelUsed: configuredModel,
      generatedAt: new Date().toISOString(),
      ...validated.data,
    };

    return NextResponse.json(report, { status: 200 });
  } catch (error) {
    console.error("TypeFlow OpenAI analysis error; using deterministic fallback:", error);
    const fallback = buildFallbackCoachReport(input);
    return NextResponse.json(fallback, { status: 200 });
  }
}
