import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  Keyboard,
  Sparkles,
  TrendingUp,
  Target,
  Activity,
  ChevronRight,
} from "lucide-react";
import { HeroPreview } from "@/components/HeroPreview";
import { HomeStatsBanner } from "@/components/HomeStatsBanner";

const FEATURES = [
  {
    icon: BarChart3,
    accent: "text-[#38bdf8] bg-[#38bdf8]/10 border-[#38bdf8]/25",
    title: "Typing Analytics",
    description:
      "Measure net WPM, raw WPM, CPM, pacing consistency, accuracy drift, and backspace overhead with deterministic JavaScript formulas.",
  },
  {
    icon: Keyboard,
    accent: "text-[#a3e635] bg-[#a3e635]/10 border-[#a3e635]/25",
    title: "Keyboard Insights",
    description:
      "Inspect an interactive QWERTY heatmap revealing typed counts, mistakes, per-key accuracy, and average inter-key intervals.",
  },
  {
    icon: Sparkles,
    accent: "text-[#c4b5fd] bg-[#a78bfa]/10 border-[#a78bfa]/25",
    title: "Personalised Coaching",
    description:
      "Turn aggregated session summaries into targeted drills and daily goals — backed by OpenAI when configured, or deterministic coaching locally.",
  },
  {
    icon: TrendingUp,
    accent: "text-[#fbbf24] bg-[#fbbf24]/10 border-[#fbbf24]/25",
    title: "Progress Tracking",
    description:
      "Monitor weekly and monthly curves, personal records, daily streaks, XP levels, and achievements across every category you train.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Run a calibrated test",
    desc: "Pick timed, word-count, or custom passages across English, code, punctuation, and numbers. Real-time keystrokes start the clock automatically.",
  },
  {
    num: "02",
    title: "Isolate error patterns",
    desc: "TypeFlow aggregates confusion pairs, spacing slips, slow bigrams, and capitalization errors without permanently storing raw keystroke logs.",
  },
  {
    num: "03",
    title: "Practice what drags speed",
    desc: "Jump straight into targeted drills built from your weakest keys and compare every new run against your historical baseline.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero section */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="pointer-events-none absolute inset-0 tf-grid-bg opacity-45 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,#000_40%,transparent_100%)]" />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pb-24 sm:pt-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-[#111317] px-3 py-1 text-[11px] font-mono text-[#b2b8c6]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#a3e635]" />
                <span>Typing Intelligence Platform</span>
              </div>

              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[56px] lg:leading-[1.06]">
                Understand your typing.{" "}
                <span className="bg-gradient-to-r from-[#38bdf8] via-[#a78bfa] to-[#a3e635] bg-clip-text text-transparent">
                  Master your speed.
                </span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#9ca3b2] sm:text-[17px]">
                TypeFlow goes beyond a WPM counter. It measures key-level accuracy, spots recurring
                letter confusions and pacing drops, and turns your real telemetry into focused
                practice drills.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/test"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#f4f5f7] px-5 py-3 text-sm font-semibold text-[#090a0c] transition-all hover:bg-white shadow-[0_10px_30px_-10px_rgba(244,245,247,0.35)]"
                >
                  Start Typing
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/analytics"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#111317] px-5 py-3 text-sm font-medium text-[#d4d8e1] transition-colors hover:border-white/20 hover:bg-[#171a20]"
                >
                  Explore Analytics
                  <ChevronRight className="h-4 w-4 text-[#7d8596]" />
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-mono text-[#717888]">
                <span className="inline-flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5 text-[#38bdf8]" />
                  No account required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5 text-[#a3e635]" />
                  7 text categories
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Keyboard className="h-3.5 w-3.5 text-[#a78bfa]" />
                  Live QWERTY heatmap
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroPreview />
            </div>
          </div>
        </div>
      </section>

      {/* Real user snapshot (guest local storage or clean empty CTA) */}
      <HomeStatsBanner />

      {/* Features bento */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#38bdf8]">
            Capabilities
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Every keystroke becomes clear, measurable signal.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#8b92a1]">
            Built for developers, writers, students, and anyone aiming to type faster with fewer
            corrections. No gimmicks — just clean instrumentation and targeted training.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="tf-card p-6 transition-colors hover:border-white/[0.15]"
              >
                <div
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${feature.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-5 text-[15px] font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#8b92a1]">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How TypeFlow works */}
      <section className="border-t border-white/[0.06] bg-[#0b0d10]/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#a3e635]">
                Workflow
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                How TypeFlow works
              </h2>
            </div>
            <Link
              href="/practice"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38bdf8] hover:text-[#7dd3fc]"
            >
              View personalised drills
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-white/[0.07] bg-[#111317]/80 p-6"
              >
                <span className="font-mono text-xs font-semibold text-[#38bdf8]">{step.num}</span>
                <h3 className="mt-3 text-base font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#8b92a1]">{step.desc}</p>
              </div>
            ))}
          </div>

          {/* Closing CTA strip */}
          <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl border border-white/[0.09] bg-gradient-to-r from-[#11141a] via-[#121620] to-[#11141a] p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h3 className="text-lg font-semibold text-white">Ready to see your baseline?</h3>
              <p className="mt-1 text-xs text-[#9ca3b2]">
                A single 30-second test unlocks your keyboard heatmap, error pattern summary, and
                coaching recommendations.
              </p>
            </div>
            <Link
              href="/test"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#38bdf8] px-5 py-2.5 text-sm font-semibold text-[#090a0c] transition-colors hover:bg-[#7dd3fc]"
            >
              Launch Typing Test
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
