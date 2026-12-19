import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Cpu, Calculator, Keyboard } from "lucide-react";

export const metadata: Metadata = {
  title: "About & Methodology — TypeFlow",
  description: "How TypeFlow calculates deterministic typing metrics, protects privacy, and structures AI coaching.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div>
        <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#38bdf8]">
          Methodology & Privacy
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
          About TypeFlow
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#9ca3b2]">
          TypeFlow is designed as an evidence-based typing improvement platform. Core calculations
          are deterministic and run directly in your browser — AI is used only after a session
          completes to explain aggregated patterns and generate targeted drills.
        </p>
      </div>

      <section className="tf-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-white font-semibold text-sm">
          <Calculator className="h-4 w-4 text-[#38bdf8]" />
          <span>Deterministic Metric Formulas</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 font-mono text-xs">
          <div className="rounded-xl border border-white/[0.06] bg-[#0b0d11] p-4">
            <div className="text-[#38bdf8] font-semibold">Net WPM</div>
            <div className="mt-1 text-[#c5cad4]">(Correct chars ÷ 5) ÷ (Elapsed sec ÷ 60)</div>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#0b0d11] p-4">
            <div className="text-[#a78bfa] font-semibold">Raw WPM</div>
            <div className="mt-1 text-[#c5cad4]">(Total typed chars ÷ 5) ÷ (Elapsed sec ÷ 60)</div>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#0b0d11] p-4">
            <div className="text-[#a3e635] font-semibold">Accuracy</div>
            <div className="mt-1 text-[#c5cad4]">(Correct keystrokes ÷ Total keystrokes) × 100</div>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#0b0d11] p-4">
            <div className="text-[#fbbf24] font-semibold">Consistency</div>
            <div className="mt-1 text-[#c5cad4]">clamp(0, 100, 100 − (σ / μ) × 100)</div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="tf-card p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-white font-semibold text-sm">
            <Keyboard className="h-4 w-4 text-[#a3e635]" />
            <span>Measured Facts vs. Explanations</span>
          </div>
          <p className="text-xs leading-relaxed text-[#9ca3b2]">
            TypeFlow strictly separates directly measured observations (such as accuracy drops,
            spacing mistakes, substitution counts, and inter-key intervals) from possible
            explanations. Keystroke data alone cannot reveal posture, finger placement, or physical
            ergonomics — so TypeFlow never pretends to know them.
          </p>
        </div>

        <div className="tf-card p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-white font-semibold text-sm">
            <ShieldCheck className="h-4 w-4 text-[#38bdf8]" />
            <span>Privacy-Minimal Telemetry</span>
          </div>
          <p className="text-xs leading-relaxed text-[#9ca3b2]">
            Raw keystroke events live only in temporary memory during an active test and are
            discarded immediately after computing your aggregated summary. Guest results stay in
            your browser and can be exported or wiped anytime from the Dashboard.
          </p>
        </div>
      </section>

      <section className="tf-card p-6 space-y-3">
        <div className="flex items-center gap-2 text-white font-semibold text-sm">
          <Cpu className="h-4 w-4 text-[#c4b5fd]" />
          <span>Optional AI & Cloud Architecture</span>
        </div>
        <p className="text-xs leading-relaxed text-[#9ca3b2]">
          The server-side <code className="font-mono text-[#d4d8e1]">/api/analyse</code> route
          accepts strictly validated aggregate JSON payloads (never raw keystrokes) and uses{" "}
          <code className="font-mono text-[#d4d8e1]">OPENAI_API_KEY</code> and{" "}
          <code className="font-mono text-[#d4d8e1]">OPENAI_MODEL</code> from server environment
          variables. When unconfigured, TypeFlow falls back cleanly to its deterministic coaching
          engine. Supabase authentication and Row Level Security schema are ready in{" "}
          <code className="font-mono text-[#38bdf8]">supabase/schema.sql</code>.
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/test"
          className="inline-flex items-center gap-2 rounded-xl bg-[#f4f5f7] px-5 py-2.5 text-xs font-semibold text-[#090a0c] hover:bg-white"
        >
          Start a Typing Test
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#111317] px-5 py-2.5 text-xs font-medium text-[#d4d8e1] hover:bg-[#171a20]"
        >
          Manage Your Data
        </Link>
      </div>
    </div>
  );
}
