"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, LogOut, UserCheck, Database } from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export function AuthCard() {
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!configured) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, [configured]);

  if (!configured) {
    return (
      <div className="tf-card p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#15181e] text-[#8b92a1]">
            <Database className="h-4 w-4" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-white">Guest Mode (Local Storage)</h3>
            <p className="text-xs leading-relaxed text-[#8b92a1]">
              Your sessions, heatmap aggregates, and XP are stored privately in this browser. To enable
              cloud accounts and cross-device sync, add{" "}
              <code className="rounded bg-white/[0.06] px-1 py-0.5 font-mono text-[11px] text-[#d4d8e1]">
                NEXT_PUBLIC_SUPABASE_URL
              </code>{" "}
              and{" "}
              <code className="rounded bg-white/[0.06] px-1 py-0.5 font-mono text-[11px] text-[#d4d8e1]">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>{" "}
              and run <code className="font-mono text-[11px] text-[#38bdf8]">supabase/schema.sql</code>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    setLoading(true);
    setStatus(null);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setStatus("Signed in successfully.");
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setStatus("Account created. Check your inbox to confirm your email.");
      }
      setPassword("");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Authentication error.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUserEmail(null);
    setStatus("Signed out.");
  };

  if (userEmail) {
    return (
      <div className="tf-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#a3e635]/30 bg-[#a3e635]/10 text-[#bef264]">
            <UserCheck className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.1em] text-[#a3e635]">
              Supabase Connected
            </div>
            <div className="text-sm font-medium text-white">{userEmail}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#15181e] px-3 py-1.5 text-xs font-medium text-[#d4d8e1] hover:bg-[#1e222a]"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="tf-card p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#38bdf8]" />
          <h3 className="text-sm font-semibold text-white">
            {mode === "signin" ? "Sign in to TypeFlow Cloud" : "Create TypeFlow Account"}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setMode((m) => (m === "signin" ? "signup" : "signin"))}
          className="text-xs text-[#38bdf8] hover:text-[#7dd3fc]"
        >
          {mode === "signin" ? "Need an account?" : "Have an account?"}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 grid gap-3 sm:grid-cols-3">
        <input
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-lg border border-white/10 bg-[#0b0d11] px-3 py-2 text-xs text-white placeholder-[#5c6372]"
        />
        <input
          type="password"
          required
          minLength={6}
          placeholder="Password (min 6 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-lg border border-white/10 bg-[#0b0d11] px-3 py-2 text-xs text-white placeholder-[#5c6372]"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[#f4f5f7] px-4 py-2 text-xs font-semibold text-[#090a0c] hover:bg-white disabled:opacity-60"
        >
          {loading ? "Please wait..." : mode === "signin" ? "Sign in" : "Sign up"}
        </button>
      </form>
      {status && <p className="mt-2.5 text-xs text-[#9ca3b2]">{status}</p>}
    </div>
  );
}
