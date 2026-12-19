import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-[#08090b]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#38bdf8]" />
            <span className="text-sm font-semibold tracking-tight text-white">TypeFlow</span>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-[#717888]">
            Deterministic typing telemetry, keyboard heatmaps, and AI-assisted practice drills.
            All core metrics are calculated locally in real time.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#8b92a1]" aria-label="Footer navigation">
          <Link href="/" className="transition-colors hover:text-white">
            Home
          </Link>
          <Link href="/test" className="transition-colors hover:text-white">
            Typing Test
          </Link>
          <Link href="/practice" className="transition-colors hover:text-white">
            Practice
          </Link>
          <Link href="/analytics" className="transition-colors hover:text-white">
            Analytics
          </Link>
          <Link href="/dashboard" className="transition-colors hover:text-white">
            Dashboard
          </Link>
          <Link href="/about" className="transition-colors hover:text-white">
            About & Privacy
          </Link>
        </nav>
      </div>
      <div className="border-t border-white/[0.04] px-4 py-4 text-center text-[11px] font-mono text-[#565c6b]">
        TypeFlow — Built for deliberate speed and measurable accuracy.
      </div>
    </footer>
  );
}
