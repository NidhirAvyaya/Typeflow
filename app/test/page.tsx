import type { Metadata } from "next";
import { TypingEngine } from "@/components/TypingEngine";

export const metadata: Metadata = {
  title: "Typing Test — TypeFlow",
  description:
    "Run a real-time typing test across timed, word-count, code, punctuation, numbers, and custom modes with instant WPM, accuracy, and heatmap analysis.",
};

export default function TestPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#38bdf8]">
            Typing Engine
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Typing Test
          </h1>
          <p className="mt-1 text-sm text-[#8b92a1]">
            Configure your mode, difficulty, and passage category. The timer begins on your first
            keystroke.
          </p>
        </div>
      </div>

      <TypingEngine />
    </div>
  );
}
