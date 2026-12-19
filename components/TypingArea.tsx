"use client";

import { useEffect, useMemo, useRef } from "react";
import { Lock } from "lucide-react";

interface TypingAreaProps {
  target: string;
  typed: string;
  focused: boolean;
  disabled?: boolean;
  onFocusChange: (focused: boolean) => void;
  onKeyInput: (key: string) => void;
  onBackspace: (ctrlWord?: boolean) => void;
  onRestartShortcut?: () => void;
  compact?: boolean;
}

export function TypingArea({
  target,
  typed,
  focused,
  disabled = false,
  onFocusChange,
  onKeyInput,
  onBackspace,
  onRestartShortcut,
  compact = false,
}: TypingAreaProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const caretRef = useRef<HTMLSpanElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Split target into words preserving trailing spaces so words wrap cleanly
  const words = useMemo(() => {
    const tokens: Array<{ word: string; startIndex: number }> = [];
    let cursor = 0;
    const regex = /\S+\s*|\s+/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(target)) !== null) {
      tokens.push({ word: match[0], startIndex: cursor });
      cursor += match[0].length;
    }
    return tokens;
  }, [target]);

  // Keep active caret inside viewport gently
  useEffect(() => {
    const caret = caretRef.current;
    const container = containerRef.current;
    if (!caret || !container) return;

    const caretRect = caret.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const relativeTop = caretRect.top - containerRect.top;

    if (relativeTop > containerRect.height * 0.62) {
      container.scrollTop += caretRect.height * 1.4;
    } else if (relativeTop < 0) {
      container.scrollTop = Math.max(0, container.scrollTop + relativeTop - 16);
    }
  }, [typed.length]);

  const handleContainerClick = () => {
    if (disabled) return;
    inputRef.current?.focus();
    onFocusChange(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if ((e.metaKey || e.ctrlKey) && (e.key === "v" || e.key === "V")) {
      e.preventDefault();
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      onRestartShortcut?.();
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      onRestartShortcut?.();
      return;
    }

    if (e.key === "Backspace") {
      e.preventDefault();
      onBackspace(e.ctrlKey || e.altKey);
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      return;
    }

    if (e.metaKey || e.ctrlKey || e.altKey) {
      return;
    }

    if (e.key.length === 1) {
      e.preventDefault();
      onKeyInput(e.key);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLInputElement>) => {
    e.preventDefault();
  };

  const currentPos = typed.length;

  return (
    <div
      onClick={handleContainerClick}
      className={`group relative rounded-2xl border transition-all duration-200 cursor-text ${
        focused
          ? "border-[#38bdf8]/40 bg-[#0d0f13] shadow-[0_0_0_1px_rgba(56,189,248,0.12),0_20px_60px_-30px_rgba(56,189,248,0.22)]"
          : "border-white/[0.08] bg-[#0d0f13]/90 hover:border-white/[0.15]"
      } ${compact ? "p-5" : "p-6 sm:p-8"}`}
    >
      {/* Hidden keyboard capture input */}
      <input
        ref={inputRef}
        type="text"
        value=""
        onChange={() => {}}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onDrop={handleDrop}
        onFocus={() => onFocusChange(true)}
        onBlur={() => onFocusChange(false)}
        aria-label="Typing test input area"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        disabled={disabled}
        className="pointer-events-none absolute opacity-0 h-0 w-0"
      />

      {/* Top subtle bar */}
      <div className="mb-4 flex items-center justify-between text-[11px] font-mono text-[#656c7c]">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full transition-colors ${
              focused ? "bg-[#a3e635]" : "bg-[#4b5160]"
            }`}
          />
          <span>{focused ? "LIVE CAPTURE" : "PAUSED — CLICK TO FOCUS"}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[#5a6170]">
          <Lock className="h-3 w-3" />
          <span>Paste disabled</span>
        </div>
      </div>

      {/* Rendered text passage */}
      <div
        ref={containerRef}
        className={`relative overflow-y-auto select-none font-mono tracking-[0.01em] transition-[filter,opacity] duration-200 ${
          compact
            ? "max-h-[144px] text-[18px] sm:text-[20px] leading-[1.85]"
            : "max-h-[210px] text-[20px] sm:text-[24px] leading-[1.9]"
        } ${!focused && currentPos > 0 ? "blur-[2px] opacity-65" : "opacity-100"}`}
      >
        <div className="flex flex-wrap">
          {words.map((token, wIdx) => (
            <span key={wIdx} className="inline-flex whitespace-pre">
              {Array.from(token.word).map((expectedChar, offset) => {
                const idx = token.startIndex + offset;
                const isTyped = idx < currentPos;
                const isCurrent = idx === currentPos;
                const actualChar = typed[idx];
                const isCorrect = isTyped && actualChar === expectedChar;
                const isWrong = isTyped && actualChar !== expectedChar;

                let colorClass = "text-[#575f70]";
                if (isCorrect) colorClass = "text-[#f2f4f7]";
                if (isWrong) {
                  colorClass =
                    expectedChar === " "
                      ? "bg-[#fb7185]/35 text-[#fecdd3] rounded-[3px]"
                      : "text-[#fb7185] underline decoration-[#fb7185]/70 decoration-2 underline-offset-4";
                }

                return (
                  <span key={idx} className={`relative inline-block ${colorClass}`}>
                    {isCurrent && (
                      <span
                        ref={caretRef}
                        aria-hidden="true"
                        className={`pointer-events-none absolute left-[-1px] top-[14%] bottom-[14%] w-[2.5px] rounded-full bg-[#38bdf8] shadow-[0_0_8px_rgba(56,189,248,0.85)] ${
                          focused ? "tf-caret-blink" : "opacity-40"
                        }`}
                      />
                    )}
                    {isWrong && expectedChar === " "
                      ? "·"
                      : expectedChar === " "
                      ? " "
                      : expectedChar}
                  </span>
                );
              })}
            </span>
          ))}
          {currentPos >= target.length && (
            <span
              ref={caretRef}
              aria-hidden="true"
              className="inline-block w-[2.5px] h-[1.2em] self-center rounded-full bg-[#38bdf8] tf-caret-blink"
            />
          )}
        </div>
      </div>

      {/* Unfocused overlay when mid-test */}
      {!focused && !disabled && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <span className="rounded-full border border-white/10 bg-[#14171d]/95 px-3 py-1 text-[11px] font-mono text-[#c5cad4] shadow-lg">
            {currentPos === 0 ? "Click here and start typing to begin" : "Click to resume typing"}
          </span>
        </div>
      )}
    </div>
  );
}
