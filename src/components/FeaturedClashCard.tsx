"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Check, Clock, Copy, RefreshCw } from "lucide-react";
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
  const [countdown, setCountdown] = useState(() =>
    formatCountdown(nextRolloverUtc)
  );
  const [usedBudget, setUsedBudget] = useState(0);
  const [pendingTaps, setPendingTaps] = useState(0);
  const [lockedSide, setLockedSide] = useState<"A" | "B" | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastSubmitted, setLastSubmitted] = useState<{
    taps: number;
    countryFlag: string;
    countryName: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [particles, setParticles] = useState<FloatingParticle[]>([]);

  const particleIdRef = useRef(0);
  const autoSubmitGuardRef = useRef(false);
  const turnstileRef = useRef<TurnstileController>({
    getToken: async () => undefined,
  });

  useEffect(() => {
    setPendingTaps(0);
    setLockedSide(null);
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
  const totalVotes = match.votes_a + match.votes_b;
  const pctA =
    totalVotes > 0 ? Number(((match.votes_a / totalVotes) * 100).toFixed(1)) : 50;
  const pctB = totalVotes > 0 ? Number((100 - pctA).toFixed(1)) : 50;

  const submitVotes = useCallback(
    async (countToSend: number, sideToSend: "A" | "B") => {
      if (submitting || countToSend <= 0) return;
      setSubmitting(true);
      setErrorMsg(null);

      const votedCountry =
        sideToSend === "A" ? match.country_a : match.country_b;
      const votedInfo =
        sideToSend === "A" ? match.country_a_info : match.country_b_info;

      try {
        const token = await turnstileRef.current.getToken();
        const res = await fetch("/api/vote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            match_id: match.id,
            voted_country: votedCountry,
            vote_count: countToSend,
            turnstile_token: token,
          }),
        });

        const data = (await res.json()) as VoteResponse & { error?: string };

        if (!res.ok) {
          if (res.status === 429) {
            setUsedBudget(MAX_BUDGET);
            setPendingTaps(0);
            try {
              window.localStorage.setItem(
                getStorageKey(match.id),
                JSON.stringify({ used: MAX_BUDGET, lastSide: sideToSend })
              );
            } catch {
              // ignore
            }
          }
          setErrorMsg(data.error || "Unable to submit votes.");
          return;
        }

        setUsedBudget(data.used_budget);
        setPendingTaps(0);
        setLockedSide(null);
        setLastSubmitted({
          taps: data.accepted_votes,
          countryFlag: votedInfo.flag_emoji,
          countryName: votedInfo.name,
        });

        try {
          window.localStorage.setItem(
            getStorageKey(match.id),
            JSON.stringify({ used: data.used_budget, lastSide: sideToSend })
          );
        } catch {
          // ignore
        }

        onVotesCommitted(data);
      } catch {
        setErrorMsg("Network error. Please try again.");
      } finally {
        setSubmitting(false);
        autoSubmitGuardRef.current = false;
      }
    },
    [
      match.country_a,
      match.country_a_info,
      match.country_b,
      match.country_b_info,
      match.id,
      onVotesCommitted,
      submitting,
    ]
  );

  useEffect(() => {
    if (
      remainingBudget > 0 &&
      pendingTaps >= remainingBudget &&
      lockedSide &&
      !submitting &&
      !autoSubmitGuardRef.current
    ) {
      autoSubmitGuardRef.current = true;
      void submitVotes(pendingTaps, lockedSide);
    }
  }, [pendingTaps, remainingBudget, lockedSide, submitting, submitVotes]);

  const handleTap = (
    side: "A" | "B",
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (submitting || remainingBudget <= 0) return;
    if (lockedSide && lockedSide !== side) return;
    if (pendingTaps >= remainingBudget) return;

    if (!lockedSide) setLockedSide(side);

    setErrorMsg(null);
    setPendingTaps((prev) => Math.min(remainingBudget, prev + 1));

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

  const handleSwitchSide = () => {
    if (submitting) return;
    setLockedSide(null);
    setPendingTaps(0);
    setErrorMsg(null);
  };

  const copyBattleReport = async () => {
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      (typeof window !== "undefined" ? window.location.origin : "");
    const bar = buildProgressBlocks(pctA);
    const droppedCount = lastSubmitted?.taps ?? usedBudget;
    const droppedFlag =
      lastSubmitted?.countryFlag ?? match.country_a_info.flag_emoji;

    const report = [
      `⚔️ CONQUER THE MAP — Day ${dayNumber}`,
      `${match.country_a_info.flag_emoji} ${match.country_a_info.name.toUpperCase()} [${bar}] ${pctA.toFixed(1)}% vs ${match.country_b_info.flag_emoji} ${match.country_b_info.name.toUpperCase()} ${pctB.toFixed(1)}%`,
      `I dropped ${droppedCount} taps for ${droppedFlag}! Join the war ➔ ${siteUrl}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setErrorMsg("Could not copy automatically.");
    }
  };

  const displayTapProgress = usedBudget + pendingTaps;
  const progressPercent = Math.min(100, (displayTapProgress / MAX_BUDGET) * 100);
  const selectedCountryName =
    lockedSide === "A"
      ? match.country_a_info.name
      : lockedSide === "B"
      ? match.country_b_info.name
      : null;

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

        <div className="flex items-center gap-2">
          {lockedSide && pendingTaps > 0 && (
            <button
              type="button"
              onClick={handleSwitchSide}
              className="inline-flex items-center gap-1 rounded-full border border-pink-200 bg-pink-50 px-2.5 py-1 text-[11px] font-bold text-[#D61F69] transition hover:bg-pink-100"
            >
              <RefreshCw className="h-3 w-3" />
              Switch
            </button>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-pink-50 px-2.5 py-1 text-[11px] font-bold text-[#D61F69]">
            <Clock className="h-3 w-3" />
            {countdown}
          </span>
        </div>
      </div>

      {/* Unified Tap Arena (Matchup + Rapid Tapper Combined) */}
      <div className="relative grid flex-1 grid-cols-2 gap-3">
        {/* Floating Center VS Badge */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 z-10 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#FF4D8D] bg-white text-xs font-black text-[#FF2E7E] shadow-lg">
          VS
        </div>

        {/* Country A Tap Card */}
        <button
          type="button"
          onClick={(e) => handleTap("A", e)}
          disabled={
            submitting ||
            remainingBudget <= 0 ||
            (lockedSide !== null && lockedSide !== "A")
          }
          className={`group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-white px-3 py-6 shadow-md transition-all active:scale-[0.98] ${
            lockedSide === "A"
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
              lockedSide === "A" && pendingTaps > 0
                ? "bg-white text-[#D61F69]"
                : "bg-black/25 text-white group-hover:bg-black/35"
            }`}
          >
            {lockedSide === "A" && pendingTaps > 0
              ? `+${pendingTaps} Queued`
              : "Tap +1"}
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
          disabled={
            submitting ||
            remainingBudget <= 0 ||
            (lockedSide !== null && lockedSide !== "B")
          }
          className={`group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-white px-3 py-6 shadow-md transition-all active:scale-[0.98] ${
            lockedSide === "B"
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
              lockedSide === "B" && pendingTaps > 0
                ? "bg-white text-[#D61F69]"
                : "bg-black/25 text-white group-hover:bg-black/35"
            }`}
          >
            {lockedSide === "B" && pendingTaps > 0
              ? `+${pendingTaps} Queued`
              : "Tap +1"}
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
              Max 100 per IP • No login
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
            if (lockedSide && pendingTaps > 0) {
              void submitVotes(pendingTaps, lockedSide);
            }
          }}
          disabled={submitting || pendingTaps <= 0 || !lockedSide}
          className="btn-pink-gradient w-full rounded-xl px-5 py-3 text-sm font-extrabold tracking-wide text-white uppercase transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {submitting
            ? "Submitting..."
            : remainingBudget <= 0
            ? "All 100 Votes Deployed"
            : pendingTaps > 0
            ? `Submit ${pendingTaps} ${pendingTaps === 1 ? "Vote" : "Votes"}${
                selectedCountryName ? ` for ${selectedCountryName}` : ""
              }`
            : "Tap a Country Above to Vote"}
        </button>

        {errorMsg && (
          <p className="text-center text-xs font-semibold text-rose-600">
            {errorMsg}
          </p>
        )}
      </div>

      {/* Clean Live Percentage Bar */}
      <div className="border-t border-pink-100 pt-3">
        <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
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
