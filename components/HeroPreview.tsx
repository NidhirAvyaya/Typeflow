"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { RotateCcw, ArrowRight } from "lucide-react";
import { computeAccuracy, computeWpm, computeRawWpm } from "@/lib/typing-engine";

const PREVIEW_PASSAGE =
  "clean rhythm creates effortless speed focus on accurate keystrokes and every session sharpens your precision";

export function HeroPreview() {
  const [typed, setTyped] = useState("");
  const [focused, setFocused] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState<number>(0);
  const [totalKeys, setTotalKeys] = useState(0);
  const [correctKeys, setCorrectKeys] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!startedAt || typed.length >= PREVIEW_PASSAGE.length) return;
    const id = window.setInterval(() => setNow(performance.now()), 200);
    return () => window.clearInterval(id);
  }, [startedAt, typed.length]);

  const elapsedSec = startedAt ? Math.max(0.2, (now - startedAt) / 1000) : 0;
  let bufferCorrect = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === PREVIEW_PASSAGE[i]) bufferCorrect++;
  }
  const wpm = startedAt ? computeWpm(bufferCorrect, elapsedSec) : 0;
  const rawWpm = startedAt ? computeRawWpm(Math.max(typed.length, totalKeys), elapsedSec) : 0;
  const accuracy = totalKeys > 0 ? computeAccuracy(correctKeys, totalKeys) : 100;
  const finished = typed.length >= PREVIEW_PASSAGE.length;

  const reset = () => {
    setTyped("");
    setStartedAt(null);
    setNow(0);
    setTotalKeys(0);
    setCorrectKeys(0);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "v") {
      e.preventDefault();
      return;
    }
    if (e.key === "Tab" || e.key === "Escape") {
      e.preventDefault();
      reset();
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      if (!finished) setTyped((prev) => prev.slice(0, -1));
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1 || finished) return;
    e.preventDefault();

    const ts = performance.now();
    if (!startedAt) {
      setStartedAt(ts);
      setNow(ts);
    }
    const idx = typed.length;
    setTotalKeys((c) => c + 1);
    if (e.key === PREVIEW_PASSAGE[idx]) setCorrectKeys((c) => c + 1);
    setTyped((prev) => prev + e.key);
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className={`relative rounded-2xl border bg-[#0e1015]/95 p-5 sm:p-6 transition-all cursor-text ${
        focused
          ? "border-[#38bdf8]/40 shadow-[0_0_0_1px_rgba(56,189,248,0.14),0_24px_70px_-30px_rgba(56,189,248,0.28)]"
          : "border-white/[0.09] hover:border-white/[0.16]"
      }`}
    >
      <input
        ref={inputRef}
        type="text"
        value=""
        onChange={() => {}}
        onKeyDown={handleKeyDown}
        onPaste={(e) => e.preventDefault()}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        aria-label="Interactive typing preview"
        className="pointer-events-none absolute opacity-0 h-0 w-0"
      />

      {/* Preview header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-3.5">
        <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.12em] text-[#7c8496]">
          <span
            className={`h-2 w-2 rounded-full ${
              finished ? "bg-[#a3e635]" : focused ? "bg-[#38bdf8]" : "bg-[#4f5666]"
            }`}
          />
          <span>
            {finished
              ? "Preview complete"
              : focused
              ? "Live preview — keep typing"
              : "Interactive preview — click to try"}
          </span>
        </div>

        <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
          <span>
            <span className="text-[#656c7c] mr-1">WPM</span>
            <strong className="text-[#38bdf8]">{startedAt ? wpm.toFixed(0) : "—"}</strong>
          </span>
          <span>
            <span className="text-[#656c7c] mr-1">RAW</span>
            <strong className="text-[#d4d8e1]">{startedAt ? rawWpm.toFixed(0) : "—"}</strong>
          </span>
          <span>
            <span className="text-[#656c7c] mr-1">ACC</span>
            <strong className={accuracy >= 95 ? "text-[#a3e635]" : "text-[#fbbf24]"}>
              {totalKeys > 0 ? `${accuracy.toFixed(0)}%` : "—"}
            </strong>
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              reset();
            }}
            className="rounded-md p-1 text-[#788092] transition-colors hover:bg-white/[0.06] hover:text-white"
            aria-label="Reset preview"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Text area */}
      <div className="mt-5 min-h-[84px] select-none font-mono text-[17px] sm:text-[19px] leading-[1.85] tracking-[0.01em]">
        {Array.from(PREVIEW_PASSAGE).map((ch, idx) => {
          const isTyped = idx < typed.length;
          const isCurrent = idx === typed.length;
          const isWrong = isTyped && typed[idx] !== ch;
          return (
            <span
              key={idx}
              className={`relative inline ${
                isWrong
                  ? "text-[#fb7185] underline decoration-[#fb7185]/70 underline-offset-4"
                  : isTyped
                  ? "text-[#f4f5f7]"
                  : "text-[#586071]"
              }`}
            >
              {isCurrent && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-[-1px] top-[10%] bottom-[10%] w-[2px] rounded-full bg-[#38bdf8] ${
                    focused ? "tf-caret-blink" : "opacity-60"
                  }`}
                />
              )}
              {ch}
            </span>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5 text-xs">
        <span className="font-mono text-[#656c7c]">
          Real deterministic metrics · Zero simulated numbers
        </span>
        <Link
          href="/test"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1.5 font-medium text-[#38bdf8] transition-colors hover:text-[#7dd3fc]"
        >
          Open full typing test
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
