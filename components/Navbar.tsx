"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Flame, ArrowUpRight } from "lucide-react";
import { useUserData } from "@/lib/useUserData";
import { buildGamificationProfile } from "@/lib/gamification";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/test", label: "Typing Test" },
  { href: "/practice", label: "Practice" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/analytics", label: "Analytics" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data, hydrated } = useUserData();

  const profile = hydrated && data.results.length > 0 ? buildGamificationProfile(data.results) : null;

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#090a0c]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-[#f4f5f7] transition-opacity hover:opacity-90"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111317] shadow-inner">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-[#38bdf8]"
            >
              <path
                d="M4 7.5H20M12 7.5V19"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M16 14.5H20M16 18.5H19"
                stroke="#a3e635"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-semibold tracking-tight">TypeFlow</span>
            <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#6d7484]">
              Intelligence
            </span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-lg px-3 py-1.5 text-[13.5px] font-medium transition-colors ${
                  active
                    ? "text-white bg-white/[0.07]"
                    : "text-[#8b92a1] hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-3 -bottom-[17px] h-[2px] rounded-full bg-gradient-to-r from-[#38bdf8] to-[#a78bfa]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {profile && (
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#111317] px-2.5 py-1.5 text-xs font-mono text-[#c5cad4] transition-colors hover:border-white/15"
              title={`Level ${profile.level} — ${profile.totalXp} XP`}
            >
              <span className="inline-flex items-center gap-1 text-[#a3e635]">
                <Flame className="h-3.5 w-3.5" />
                {profile.currentStreak}d
              </span>
              <span className="h-3 w-px bg-white/10" />
              <span className="text-[#38bdf8]">LV {profile.level}</span>
            </Link>
          )}
          <Link
            href="/test"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#f4f5f7] px-3.5 py-1.5 text-[13px] font-semibold text-[#090a0c] transition-all hover:bg-white"
          >
            Start Typing
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#111317] text-[#c5cad4]"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/[0.06] bg-[#0c0e12] px-4 py-3">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-white/[0.08] text-white"
                      : "text-[#9ca3b2] hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/test"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#f4f5f7] px-3.5 py-2 text-sm font-semibold text-[#090a0c]"
            >
              Start Typing
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
