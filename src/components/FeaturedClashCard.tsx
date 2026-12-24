"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Check, Clock, Copy } from "lucide-react";
import type { MatchWithCountries, VoteResponse } from "@/types";
import CountryFlag from "@/components/CountryFlag";
import TurnstileInvisible, {
  type TurnstileController,
} from "@/components/TurnstileInvisible";

interface FeaturedClashCardProps {
  match: MatchWithCountries;
  dayNumber: number;
  nextRolloverUtc: string;
  onVotesCommitted: (res: VoteResponse) => void;
}

interface FloatingParticle {
  id: number;
  x: number;
  y: number;
  side: "A" | "B";
}

const MAX_BUDGET = 100;

function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: n >= 1_000_000 ? "compact" : "standard",
    maximumFractionDigits: n >= 1_000_000 ? 2 : 0,
  }).format(n);
}

function getStorageKey(matchId: string): string {
  return `ctm_budget_v1_${matchId}`;
}

function formatCountdown(targetIso: string): string {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const totalMinutes = Math.floor(diff / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const seconds = Math.floor((diff % 60_000) / 1000);
  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, "0")}m left`;
  }
  return `${minutes}m ${String(seconds).padStart(2, "0")}s left`;
}

function buildProgressBlocks(pctA: number): string {
  const filled = Math.max(0, Math.min(10, Math.round(pctA / 10)));
  return "▓".repeat(filled) + "░".repeat(10 - filled);
}

export default function FeaturedClashCard({
  match,
  dayNumber,
  nextRolloverUtc,
  onVotesCommitted,
}: FeaturedClashCardProps) {
  const [countdown, setCountdown] = useState("--h --m left");
  const [usedBudget, setUsedBudget] = useState(0);
  const [pendingA, setPendingA] = useState(0);
  const [pendingB, setPendingB] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastSubmitted, setLastSubmitted] = useState<{
    tapsA: number;
    tapsB: number;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [particles, setParticles] = useState<FloatingParticle[]>([]);

  const particleIdRef = useRef(0);
  const autoSubmitGuardRef = useRef(false);
  const turnstileRef = useRef<TurnstileController>({
    getToken: async () => ({}),
  });

  useEffect(() => {
    setPendingA(0);
    setPendingB(0);
    setErrorMsg(null);
    setLastSubmitted(null);
    setCopied(false);
    autoSubmitGuardRef.current = false;

    try {
      const raw = window.localStorage.getItem(getStorageKey(match.id));
      if (raw) {
        const parsed = JSON.parse(raw) as { used?: number };
        setUsedBudget(
          Math.max(0, Math.min(MAX_BUDGET, Number(parsed.used ?? 0)))
        );
      } else {
        setUsedBudget(0);
      }
    } catch {
      setUsedBudget(0);
    }
  }, [match.id]);

  useEffect(() => {
    setCountdown(formatCountdown(nextRolloverUtc));
    const interval = setInterval(() => {
      setCountdown(formatCountdown(nextRolloverUtc));
    }, 1000);
    return () => clearInterval(interval);
  }, [nextRolloverUtc]);

  const remainingBudget = Math.max(0, MAX_BUDGET - usedBudget);
  const totalPending = pendingA + pendingB;
  const totalVotes = match.votes_a + match.votes_b;
  const pctA =
    totalVotes > 0 ? Number(((match.votes_a / totalVotes) * 100).toFixed(1)) : 50;
  const pctB = totalVotes > 0 ? Number((100 - pctA).toFixed(1)) : 50;

  const submitVotes = useCallback(
    async (countA: number, countB: number) => {
      if (submitting || countA + countB <= 0) return;
      setSubmitting(true);
      setErrorMsg(null);

      try {
        if (typeof navigator !== "undefined" && navigator.onLine === false) {
          setErrorMsg(
            "No internet connection. Please check your internet and try again."
          );
          return;
        }

        // Only wait for a fresh Turnstile token on the first submission for this match;
        // once the IP is verified (usedBudget > 0), skip waiting so follow-up submits are instant.
        const turnstileEnabled = Boolean(
          process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim()
        );
        const turnstileRes =
          usedBudget === 0
            ? await turnstileRef.current.getToken()
            : { token: undefined };
        const token = turnstileRes.token;

        if (usedBudget === 0 && turnstileEnabled && !token) {
          if (turnstileRes.reason === "script_blocked") {
            setErrorMsg(
              "Security check couldn't load — check your internet connection or disable ad/tracker blockers (e.g. Brave Shields) for this site."
            );
          } else if (turnstileRes.reason === "cloudflare_error") {
            setErrorMsg(
              `Security check failed (code ${turnstileRes.code ?? "error"}). Please refresh and try again.`
            );
          } else {
            setErrorMsg(
              "Security check timed out — slow connection or incomplete check. Please tap Submit again."
            );
          }
          return;
        }

        const res = await fetch("/api/vote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            match_id: match.id,
            votes_a: countA,
            votes_b: countB,
            turnstile_token: token,
          }),
        });

        const data = (await res.json()) as VoteResponse & { error?: string };

        if (!res.ok) {
          if (res.status === 429) {
            setUsedBudget(MAX_BUDGET);
            setPendingA(0);
            setPendingB(0);
            try {
              window.localStorage.setItem(
                getStorageKey(match.id),
                JSON.stringify({ used: MAX_BUDGET })
              );
            } catch {
              // ignore
            }
          }
          setErrorMsg(data.error || "Unable to submit votes.");
          return;
        }

        setUsedBudget(data.used_budget);
        setPendingA(0);
        setPendingB(0);
        setLastSubmitted({
          tapsA: data.accepted_a,
          tapsB: data.accepted_b,
        });

        try {
          window.localStorage.setItem(
            getStorageKey(match.id),
            JSON.stringify({ used: data.used_budget })
          );
        } catch {
          // ignore
        }

        onVotesCommitted(data);
      } catch {
        setErrorMsg(
          "Unable to reach the server. Please check your internet connection and try again."
        );
      } finally {
        setSubmitting(false);
        autoSubmitGuardRef.current = false;
      }
    },
    [match.id, onVotesCommitted, submitting, usedBudget]
  );

  // Auto-submit in a single request when user hits their remaining budget (100/100)
  useEffect(() => {
    if (
      remainingBudget > 0 &&
      totalPending >= remainingBudget &&
      !submitting &&
      !autoSubmitGuardRef.current
    ) {
      autoSubmitGuardRef.current = true;
      void submitVotes(pendingA, pendingB);
    }
  }, [
    pendingA,
    pendingB,
    totalPending,
    remainingBudget,
    submitting,
    submitVotes,
  ]);

  const handleTap = (
    side: "A" | "B",
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (submitting || remainingBudget <= 0) return;
    if (totalPending >= remainingBudget) return;

    setErrorMsg(null);
    if (side === "A") {
      setPendingA((prev) => prev + 1);
    } else {
      setPendingB((prev) => prev + 1);
    }

    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(10);
      } catch {
        // ignore
      }
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x =
      e.clientX > 0
        ? e.clientX - rect.left
        : rect.width * (0.35 + Math.random() * 0.3);
    const y =
      e.clientY > 0
        ? e.clientY - rect.top
        : rect.height * (0.3 + Math.random() * 0.2);

    const pid = ++particleIdRef.current;
    setParticles((prev) => [...prev.slice(-14), { id: pid, x, y, side }]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== pid));
    }, 680);
  };

  const copyBattleReport = async () => {
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      (typeof window !== "undefined" ? window.location.origin : "");
    const bar = buildProgressBlocks(pctA);
    const aTaps = lastSubmitted?.tapsA ?? 0;
    const bTaps = lastSubmitted?.tapsB ?? 0;

    let tapLine = `I dropped ${usedBudget} taps in today's war!`;
    if (aTaps > 0 && bTaps > 0) {
      tapLine = `I dropped ${aTaps} taps for ${match.country_a_info.flag_emoji} & ${bTaps} taps for ${match.country_b_info.flag_emoji}!`;
    } else if (aTaps > 0) {
      tapLine = `I dropped ${aTaps} taps for ${match.country_a_info.flag_emoji}!`;
    } else if (bTaps > 0) {
      tapLine = `I dropped ${bTaps} taps for ${match.country_b_info.flag_emoji}!`;
    }

    const report = [
      `⚔️ CONQUER THE MAP — Day ${dayNumber}`,
      `${match.country_a_info.flag_emoji} ${match.country_a_info.name.toUpperCase()} [${bar}] ${pctA.toFixed(1)}% vs ${match.country_b_info.flag_emoji} ${match.country_b_info.name.toUpperCase()} ${pctB.toFixed(1)}%`,
      `${tapLine} Join the war ➔ ${siteUrl}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setErrorMsg("Could not copy automatically.");
    }
  };

  const displayTapProgress = usedBudget + totalPending;
  const progressPercent = Math.min(100, (displayTapProgress / MAX_BUDGET) * 100);

  let submitButtonLabel = "Tap Either Country Above to Vote";
  if (submitting) {
    submitButtonLabel = "Submitting...";
  } else if (remainingBudget <= 0) {
    submitButtonLabel = "All 100 Votes Deployed";
  } else if (pendingA > 0 && pendingB > 0) {
    submitButtonLabel = `Submit ${totalPending} Votes (${pendingA} ${match.country_a_info.name} • ${pendingB} ${match.country_b_info.name})`;
  } else if (pendingA > 0) {
    submitButtonLabel = `Submit ${pendingA} ${
      pendingA === 1 ? "Vote" : "Votes"
    } for ${match.country_a_info.name}`;
  } else if (pendingB > 0) {
    submitButtonLabel = `Submit ${pendingB} ${
      pendingB === 1 ? "Vote" : "Votes"
    } for ${match.country_b_info.name}`;
  }

  return (
    <section className="glass-card relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-2xl p-4 sm:p-5">
      <TurnstileInvisible controllerRef={turnstileRef} />

      {/* Clean Compact Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[#FF2E7E]" />
          <h1 className="text-xs font-extrabold tracking-wider text-[#24111B] uppercase sm:text-sm">
            {match.is_featured ? "Today's Featured Clash" : "Active Battle"}
          </h1>
        </div>

        <span
          suppressHydrationWarning
          className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-pink-50 px-2.5 py-1 text-[11px] font-bold text-[#D61F69]"
        >
          <Clock className="h-3 w-3" />
          {countdown}
        </span>
      </div>

      {/* Unified Tap Arena (Tap either country freely up to 100 total taps) */}
      <div className="relative grid flex-1 grid-cols-2 gap-3">
        {/* Floating Center VS Badge */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 z-10 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#FF4D8D] bg-white text-xs font-black text-[#FF2E7E] shadow-lg">
          VS
        </div>

        {/* Country A Tap Card */}
        <button
          type="button"
          onClick={(e) => handleTap("A", e)}
          disabled={submitting || remainingBudget <= 0}
          className={`group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-white px-3 py-6 shadow-md transition-all active:scale-[0.98] ${
            pendingA > 0
              ? "bg-[#E62E73] ring-2 ring-white/60"
              : "bg-[#FF4D8D] hover:bg-[#FF3B82]"
          } disabled:cursor-not-allowed disabled:opacity-50`}
        >
          <CountryFlag
            iso={match.country_a_info.id}
            name={match.country_a_info.name}
            size="lg"
            className="transition-transform group-active:scale-105"
          />
          <span className="mt-3 text-base font-black tracking-tight text-white uppercase sm:text-lg">
            {match.country_a_info.name}
          </span>
          <span className="mt-0.5 text-[11px] font-bold text-white/90">
            {match.territories_a}{" "}
            {match.territories_a === 1 ? "territory" : "territories"}
          </span>
          <span
            className={`mt-3 rounded-full px-3 py-1 text-[11px] font-extrabold tracking-wide uppercase transition ${
              pendingA > 0
                ? "bg-white text-[#D61F69]"
                : "bg-black/25 text-white group-hover:bg-black/35"
            }`}
          >
            {pendingA > 0 ? `+${pendingA} Queued` : "Tap +1"}
          </span>

          {particles
            .filter((p) => p.side === "A")
            .map((p) => (
              <span
                key={p.id}
                className="animate-float-plus pointer-events-none absolute z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-black text-[#D61F69] shadow-lg"
                style={{ left: p.x, top: p.y }}
              >
                +1
              </span>
            ))}
        </button>

        {/* Country B Tap Card */}
        <button
          type="button"
          onClick={(e) => handleTap("B", e)}
          disabled={submitting || remainingBudget <= 0}
          className={`group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-white px-3 py-6 shadow-md transition-all active:scale-[0.98] ${
            pendingB > 0
              ? "bg-[#E62E73] ring-2 ring-white/60"
              : "bg-[#FF4D8D] hover:bg-[#FF3B82]"
          } disabled:cursor-not-allowed disabled:opacity-50`}
        >
          <CountryFlag
            iso={match.country_b_info.id}
            name={match.country_b_info.name}
            size="lg"
            className="transition-transform group-active:scale-105"
          />
          <span className="mt-3 text-base font-black tracking-tight text-white uppercase sm:text-lg">
            {match.country_b_info.name}
          </span>
          <span className="mt-0.5 text-[11px] font-bold text-white/90">
            {match.territories_b}{" "}
            {match.territories_b === 1 ? "territory" : "territories"}
          </span>
          <span
            className={`mt-3 rounded-full px-3 py-1 text-[11px] font-extrabold tracking-wide uppercase transition ${
              pendingB > 0
                ? "bg-white text-[#D61F69]"
                : "bg-black/25 text-white group-hover:bg-black/35"
            }`}
          >
            {pendingB > 0 ? `+${pendingB} Queued` : "Tap +1"}
          </span>

          {particles
            .filter((p) => p.side === "B")
            .map((p) => (
              <span
                key={p.id}
                className="animate-float-plus pointer-events-none absolute z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-black text-[#D61F69] shadow-lg"
                style={{ left: p.x, top: p.y }}
              >
                +1
              </span>
            ))}
        </button>
      </div>

      {/* Compact Tap Meter + Primary Action */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-extrabold text-[#24111B]">
            {displayTapProgress} / {MAX_BUDGET} taps
          </span>
          {usedBudget > 0 ? (
            <button
              type="button"
              onClick={copyBattleReport}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D61F69] transition hover:text-[#FF2E7E]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Report Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Battle Report</span>
                </>
              )}
            </button>
          ) : (
            <span className="text-[11px] font-medium text-[#7A4D62]">
              Split freely across both sides • Max 100
            </span>
          )}
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-pink-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#FF2E7E] to-[#FF6B9D] transition-all duration-150"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <button
          type="button"
          onClick={() => {
            if (totalPending > 0) {
              void submitVotes(pendingA, pendingB);
            }
          }}
          disabled={submitting || totalPending <= 0}
          className="btn-pink-gradient w-full rounded-xl px-5 py-3 text-sm font-extrabold tracking-wide text-white uppercase transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {submitButtonLabel}
        </button>

        {errorMsg && (
          <p className="text-center text-xs font-semibold text-rose-600">
            {errorMsg}
          </p>
        )}
      </div>

      {/* Clean Live Global Percentage Bar */}
      <div className="border-t border-pink-100 pt-3">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-bold">
          <div className="flex items-center gap-1.5 text-[#24111B]">
            <CountryFlag
              iso={match.country_a_info.id}
              name={match.country_a_info.name}
              size="xs"
            />
            <span className="text-[#FF2E7E]">{pctA.toFixed(1)}%</span>
            <span className="text-[11px] font-medium text-[#7A4D62]">
              ({formatNumber(match.votes_a)})
            </span>
          </div>

          <span className="text-[11px] font-extrabold text-[#7A4D62] tabular-nums">
            {formatNumber(totalVotes)} total{" "}
            {totalVotes === 1 ? "vote" : "votes"}
          </span>

          <div className="flex items-center gap-1.5 text-[#24111B]">
            <span className="text-[11px] font-medium text-[#7A4D62]">
              ({formatNumber(match.votes_b)})
            </span>
            <span className="text-[#7A4D62]">{pctB.toFixed(1)}%</span>
            <CountryFlag
              iso={match.country_b_info.id}
              name={match.country_b_info.name}
              size="xs"
            />
          </div>
        </div>

        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-pink-100 p-0.5">
          <div
            className="h-full rounded-l-full bg-gradient-to-r from-[#FF2E7E] to-[#FF6B9D] transition-all duration-500"
            style={{ width: `${pctA}%` }}
          />
          <div
            className="h-full rounded-r-full bg-pink-300/90 transition-all duration-500"
            style={{ width: `${pctB}%` }}
          />
        </div>
      </div>
    </section>
  );
}
