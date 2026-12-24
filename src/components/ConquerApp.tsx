"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Clock,
  Coffee,
  Crown,
  Eye,
  Globe2,
  HelpCircle,
  Map as MapIcon,
  Menu,
  Swords,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import CountryFlag from "@/components/CountryFlag";
import FeaturedClashCard from "@/components/FeaturedClashCard";
import WorldWarMap from "@/components/WorldWarMap";
import type {
  MapResponse,
  MatchesResponse,
  MatchWithCountries,
  VoteResponse,
} from "@/types";

type NavTab = "battles" | "map" | "schedule" | "empires" | "how-it-works";

interface ConquerAppProps {
  initialMatches: MatchesResponse;
  initialMap: MapResponse;
}

function getPercentages(m: MatchWithCountries): { pctA: number; pctB: number } {
  const total = m.votes_a + m.votes_b;
  if (total <= 0) return { pctA: 50, pctB: 50 };
  const pctA = Math.round((m.votes_a / total) * 100);
  return { pctA, pctB: 100 - pctA };
}

function formatHeaderTimer(targetIso: string): string {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const hours = Math.floor(diff / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);
  return `${String(hours).padStart(2, "0")} : ${String(minutes).padStart(
    2,
    "0"
  )} : ${String(seconds).padStart(2, "0")}`;
}

export default function ConquerApp({
  initialMatches,
  initialMap,
}: ConquerAppProps) {
  const [activeTab, setActiveTab] = useState<NavTab>("battles");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [matchesData, setMatchesData] =
    useState<MatchesResponse>(initialMatches);
  const [mapData] = useState<MapResponse>(initialMap);
  const [selectedMatchId, setSelectedMatchId] = useState<string>(
    initialMatches.active[0]?.id ?? ""
  );
  const [selectedScheduleDay, setSelectedScheduleDay] = useState<number | "all">(
    "all"
  );
  const [headerTimer, setHeaderTimer] = useState("-- : -- : --");
  const [presence, setPresence] = useState<{
    online: number;
    unique_visitors: number;
    total_visitors: number;
  }>({ online: 1, unique_visitors: 1, total_visitors: 1 });

  const buyMeACoffeeUrl =
    process.env.NEXT_PUBLIC_BUY_ME_A_COFFEE_URL ||
    "https://buymeacoffee.com/encodedfeat";

  // Lightweight 10s poll: fetches ONLY active match vote totals (~200 bytes)
  // instead of re-downloading the full world map & 14-day schedule every 10 seconds.
  const refreshLiveScores = useCallback(async () => {
    try {
      const res = await fetch("/api/matches?live=1", { cache: "no-store" });
      if (!res.ok) return;
      const { scores } = (await res.json()) as {
        scores: Record<string, { votes_a: number; votes_b: number }>;
      };
      if (!scores) return;

      setMatchesData((prev) => ({
        ...prev,
        active: prev.active.map((m) => {
          const live = scores[m.id];
          if (!live) return m;
          return {
            ...m,
            votes_a: Math.max(m.votes_a, live.votes_a),
            votes_b: Math.max(m.votes_b, live.votes_b),
          };
        }),
      }));
    } catch {
      // Keep current state on transient network hiccups
    }
  }, []);

  // Auto-transition from Pre-Launch Countdown straight into Day 1 Live Battles at 00:00 UTC
  useEffect(() => {
    if (matchesData.active.length > 0 || matchesData.upcoming.length === 0) {
      return;
    }

    const checkLaunch = async () => {
      try {
        const res = await fetch("/api/matches", { cache: "no-store" });
        if (!res.ok) return;
        const fresh = (await res.json()) as MatchesResponse;
        if (fresh.active.length > 0) {
          setMatchesData(fresh);
          setSelectedMatchId(fresh.active[0]?.id ?? "");
        }
      } catch {
        // ignore transient network hiccups
      }
    };

    const msUntilLaunch = Math.max(
      0,
      new Date(matchesData.stats.next_rollover_utc).getTime() - Date.now()
    );
    const launchTimer = setTimeout(() => {
      void checkLaunch();
    }, msUntilLaunch + 1500);

    const pollTimer = setInterval(() => {
      if (Date.now() >= new Date(matchesData.stats.next_rollover_utc).getTime()) {
        void checkLaunch();
      }
    }, 10_000);

    return () => {
      clearTimeout(launchTimer);
      clearInterval(pollTimer);
    };
  }, [
    matchesData.active.length,
    matchesData.upcoming.length,
    matchesData.stats.next_rollover_utc,
  ]);

  // Poll lightweight live vote totals immediately on mount, on tab refocus, and every 6s
  useEffect(() => {
    void refreshLiveScores();
    const timer = setInterval(() => {
      void refreshLiveScores();
    }, 6_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void refreshLiveScores();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refreshLiveScores]);

  // Live 1s countdown timer in header for today's schedule rollover (00:00 UTC)
  useEffect(() => {
    const update = () =>
      setHeaderTimer(formatHeaderTimer(matchesData.stats.next_rollover_utc));
    update();
    const tick = setInterval(update, 1000);
    return () => clearInterval(tick);
  }, [matchesData.stats.next_rollover_utc]);

  // Live online, unique & total visitor presence heartbeat (every 30s)
  useEffect(() => {
    let sessionId = "";
    let isNewVisit = false;
    try {
      sessionId = window.sessionStorage.getItem("ctm_sid") || "";
      if (!sessionId) {
        sessionId = `${Date.now().toString(36)}-${Math.random()
          .toString(36)
          .slice(2, 10)}`;
        window.sessionStorage.setItem("ctm_sid", sessionId);
        isNewVisit = true;
      }
    } catch {
      sessionId = `${Date.now().toString(36)}`;
    }

    const ping = async (firstPing: boolean) => {
      try {
        const res = await fetch("/api/presence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_id: sessionId,
            is_new_visit: firstPing && isNewVisit,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            online: number;
            unique_visitors: number;
            total_visitors: number;
          };
          setPresence((prev) => ({
            online: Math.max(1, data.online),
            unique_visitors: Math.max(prev.unique_visitors, data.unique_visitors),
            total_visitors: Math.max(prev.total_visitors, data.total_visitors),
          }));
        }
      } catch {
        // ignore transient network errors
      }
    };

    void ping(true);
    const interval = setInterval(() => {
      void ping(false);
    }, 30_000);
    return () => clearInterval(interval);
  }, []);

  const navigateTo = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const activeMatch = useMemo(() => {
    return (
      matchesData.active.find((m) => m.id === selectedMatchId) ??
      matchesData.active[0] ??
      null
    );
  }, [matchesData.active, selectedMatchId]);

  const otherTodayBattles = useMemo(() => {
    if (!activeMatch) return [];
    return matchesData.active.filter((m) => m.id !== activeMatch.id);
  }, [matchesData.active, activeMatch]);

  const tomorrowMatches = useMemo(() => {
    const firstUpcomingDay = matchesData.upcoming[0]?.day_number;
    if (!firstUpcomingDay) return [];
    return matchesData.upcoming.filter(
      (m) => m.day_number === firstUpcomingDay
    );
  }, [matchesData.upcoming]);

  const isPreLaunch =
    matchesData.active.length === 0 && matchesData.upcoming.length > 0;
  const openingMainEvent = tomorrowMatches[0] ?? null;
  const openingOtherMatches = tomorrowMatches.slice(1);

  // Unified Schedule & Results Timeline grouped by Day (Past Ended + Live Active + Upcoming)
  const scheduleByDay = useMemo(() => {
    const allScheduled = [
      ...(matchesData.past_ended ?? []),
      ...matchesData.active,
      ...matchesData.upcoming,
    ].sort(
      (a, b) =>
        a.day_number - b.day_number ||
        Number(b.is_featured) - Number(a.is_featured)
    );
    const groups = new Map<number, MatchWithCountries[]>();
    for (const m of allScheduled) {
      const list = groups.get(m.day_number) ?? [];
      list.push(m);
      groups.set(m.day_number, list);
    }
    return Array.from(groups.entries()).map(([day, matches]) => {
      const isLive = matches.some((m) => m.status === "active");
      const isEnded =
        !isLive && matches.length > 0 && matches.every((m) => m.status === "ended");
      const totalVotes = matches.reduce(
        (sum, m) => sum + m.votes_a + m.votes_b,
        0
      );
      return {
        day,
        date: matches[0]?.scheduled_date ?? "",
        isLive,
        isEnded,
        totalVotes,
        tier: day <= 2 ? ("underdogs" as const) : ("mixed" as const),
        matches,
      };
    });
  }, [matchesData.past_ended, matchesData.active, matchesData.upcoming]);

  const handleVotesCommitted = useCallback((res: VoteResponse) => {
    setMatchesData((prev) => ({
      ...prev,
      active: prev.active.map((m) =>
        m.id === res.match_id
          ? { ...m, votes_a: res.votes_a, votes_b: res.votes_b }
          : m
      ),
    }));
  }, []);

  const selectedClashForMap = activeMatch
    ? {
        numeric_a: activeMatch.country_a_info.numeric_id,
        numeric_b: activeMatch.country_b_info.numeric_id,
        label: `${activeMatch.country_a_info.name} vs ${activeMatch.country_b_info.name}`,
      }
    : mapData.featured_clash;

  const { stats } = matchesData;

  return (
    <div className="flex min-h-screen flex-col pb-16 lg:pb-0">
      {/* Desktop & Mobile Sticky Top Navigation (Bright Pink) */}
      <header className="sticky top-0 z-30 border-b border-pink-300/40 bg-gradient-to-r from-[#FF2E7E] via-[#FF4D8D] to-[#FF6B9D] shadow-lg shadow-pink-500/25 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Logo */}
          <button
            type="button"
            onClick={() => setActiveTab("battles")}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 text-white shadow-sm ring-1 ring-white/40">
              <Globe2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-black tracking-tight text-white sm:text-base">
                CONQUER THE MAP
              </div>
              <div className="hidden text-[11px] font-medium text-pink-100 sm:block">
                Daily World Conquest Tournament
              </div>
              <div className="text-[11px] font-bold text-white/90 sm:hidden">
                {isPreLaunch
                  ? `Starts 00:00 UTC • ${stats.empires_left} Nations`
                  : `Day ${stats.day_number} • ${stats.empires_left} Left`}
              </div>
            </div>
          </button>

          {/* Desktop Nav Tabs */}
          <nav className="hidden items-center gap-1 lg:flex">
            {(
              [
                { id: "battles", label: "Battles" },
                { id: "map", label: "War Map" },
                { id: "schedule", label: "Schedule" },
                { id: "empires", label: "Empires" },
                { id: "how-it-works", label: "How It Works" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-bold transition ${
                  activeTab === tab.id
                    ? "bg-white text-[#D61F69] shadow-sm"
                    : "text-white/90 hover:bg-white/15 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Right Status Pill + Buy Me a Coffee + Mobile Menu Button */}
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 text-sm font-extrabold tracking-tight text-white xl:flex">
              <span>{isPreLaunch ? "Phase 1 Pre-Launch" : `Day ${stats.day_number}`}</span>
              <span className="text-white/60">•</span>
              <span>{stats.empires_left} {isPreLaunch ? "Nations" : "Left"}</span>
              <span className="text-white/60">•</span>
              <span>{isPreLaunch ? "Starts 00:00 UTC" : `${stats.conquered_count} Conquered`}</span>
            </div>

            <a
              href={buyMeACoffeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full bg-[#0D0D14] px-3.5 py-2 text-xs font-bold text-white shadow-md ring-1 ring-white/25 transition hover:bg-black active:scale-95 sm:inline-flex sm:px-4"
            >
              <Coffee className="h-3.5 w-3.5 text-pink-400" />
              <span>Buy Me a Coffee</span>
            </a>

            {/* Mobile Hamburger Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/35 bg-black/20 text-white transition hover:bg-black/35 active:scale-95 lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Full-Width Single-Row Timer Strip: Online (Left) • Big Timer (Center) • Unique & Total Visitors (Right) */}
        <div className="w-full border-t border-white/20 bg-black/20 py-2 backdrop-blur-md">
          <div className="mx-auto grid max-w-[1380px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 sm:px-6">
            {/* Left: Online */}
            <div className="flex items-center justify-start gap-1.5 text-[11px] font-extrabold text-white tabular-nums sm:text-sm">
              <span className="inline-block h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#00F5A0]" />
              <span className="truncate">
                {new Intl.NumberFormat("en-US").format(presence.online)} Online
              </span>
            </div>

            {/* Center: Big Timer */}
            <div className="flex shrink-0 items-center justify-center gap-1.5 sm:gap-2">
              <Clock className="h-4 w-4 text-white/90 sm:h-6 sm:w-6" />
              <span
                suppressHydrationWarning
                className="text-lg font-black tracking-wider text-white tabular-nums drop-shadow-sm sm:text-2xl md:text-3xl md:tracking-widest"
              >
                {headerTimer}
              </span>
            </div>

            {/* Right: Unique & Total Visitors */}
            <div className="flex flex-col items-end justify-end leading-tight text-[10px] font-extrabold text-white tabular-nums sm:flex-row sm:items-center sm:gap-3 sm:text-sm">
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Eye className="hidden h-3.5 w-3.5 text-pink-200 sm:inline" />
                <span>
                  {new Intl.NumberFormat("en-US").format(
                    presence.unique_visitors
                  )}{" "}
                  Unique Visitors
                </span>
              </span>
              <span className="hidden text-white/50 sm:inline">•</span>
              <span className="whitespace-nowrap text-pink-100 sm:text-white">
                {new Intl.NumberFormat("en-US").format(presence.total_visitors)}{" "}
                Total Visitors
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Slide-Down Navigation Drawer (with extra navigation + status + support) */}
        {mobileMenuOpen && (
          <div className="border-t border-pink-200 bg-white/98 px-4 py-4 shadow-lg backdrop-blur-xl lg:hidden">
            <div className="mb-3 flex items-center justify-between rounded-xl border border-pink-200 bg-pink-50 px-3.5 py-2.5 text-xs">
              <div className="font-bold text-[#24111B]">
                Day {stats.day_number} •{" "}
                <span className="text-[#D61F69]">
                  {stats.empires_left} Empires Left
                </span>
              </div>
              <div className="font-semibold text-[#7A4D62]">
                {stats.conquered_count} Conquered
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {(
                [
                  { id: "battles", label: "Today's Battles", Icon: Swords },
                  { id: "map", label: "Live War Map", Icon: MapIcon },
                  { id: "schedule", label: "Schedule & Results", Icon: Calendar },
                  { id: "empires", label: "Surviving Empires", Icon: Trophy },
                  {
                    id: "how-it-works",
                    label: "How It Works",
                    Icon: HelpCircle,
                  },
                ] as const
              ).map(({ id, label, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => navigateTo(id)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-bold transition ${
                      isActive
                        ? "border border-pink-300 bg-pink-100 text-[#D61F69]"
                        : "text-[#24111B] hover:bg-pink-50"
                    }`}
                  >
                    <Icon className="h-4 w-4 text-[#FF2E7E]" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 border-t border-pink-100 pt-3">
              <a
                href={buyMeACoffeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pink-gradient flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold text-white"
              >
                <Coffee className="h-4 w-4" />
                <span>Buy Me a Coffee (@encodedfeat)</span>
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 pt-4 sm:px-6 sm:pt-6">
        {/* BATTLES TAB (Primary Split Grid on Desktop, Vertical 1-Thumb Flow on Mobile) */}
        {activeTab === "battles" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
            {/* TOP LEFT: Featured Clash */}
            <div className="flex flex-col lg:col-span-6">
              {activeMatch ? (
                <FeaturedClashCard
                  match={activeMatch}
                  dayNumber={stats.day_number}
                  nextRolloverUtc={stats.next_rollover_utc}
                  onVotesCommitted={handleVotesCommitted}
                />
              ) : isPreLaunch ? (
                <section className="glass-card relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-2xl p-5 sm:p-6">
                  {/* Top Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 rounded-full bg-pink-100 px-3 py-1 text-[11px] font-black tracking-wider text-[#D61F69] uppercase">
                      <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[#FF2E7E]" />
                      <span>Phase 1 Launch Countdown</span>
                    </div>
                    <span className="text-xs font-bold text-[#7A4D62]">
                      {openingMainEvent?.scheduled_date} • 00:00 UTC
                    </span>
                  </div>

                  {/* Big Center Countdown Box */}
                  <div className="rounded-2xl border-2 border-white bg-[#FF4D8D] px-4 py-6 text-center text-white shadow-md">
                    <p className="text-xs font-extrabold tracking-widest text-white/90 uppercase">
                      Day 1 Voting Unlocks In
                    </p>
                    <div
                      suppressHydrationWarning
                      className="mt-2 text-4xl font-black tracking-widest text-white tabular-nums drop-shadow-sm sm:text-5xl"
                    >
                      {headerTimer}
                    </div>
                    <p className="mt-2 text-xs font-semibold text-white/90">
                      172 sovereign nations • 100 rapid taps per IP • No login
                      required
                    </p>
                  </div>

                  {/* Opening Main Event Preview */}
                  {openingMainEvent && (
                    <div className="rounded-2xl border border-pink-200 bg-pink-50/70 p-4">
                      <div className="flex items-center justify-between text-[11px] font-black text-[#D61F69] uppercase">
                        <span>★ Day 1 Main Event</span>
                        <span>Opens 00:00 UTC</span>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 font-black text-[#24111B]">
                          <CountryFlag
                            iso={openingMainEvent.country_a_info.id}
                            name={openingMainEvent.country_a_info.name}
                            size="md"
                          />
                          <span className="text-sm uppercase sm:text-base">
                            {openingMainEvent.country_a_info.name}
                          </span>
                        </div>
                        <span className="rounded-full bg-[#FF2E7E] px-2.5 py-1 text-[11px] font-black text-white">
                          VS
                        </span>
                        <div className="flex items-center gap-2.5 font-black text-[#24111B]">
                          <span className="text-sm uppercase sm:text-base">
                            {openingMainEvent.country_b_info.name}
                          </span>
                          <CountryFlag
                            iso={openingMainEvent.country_b_info.id}
                            name={openingMainEvent.country_b_info.name}
                            size="md"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* CTA to inspect full Phase 1 Schedule */}
                  <button
                    type="button"
                    onClick={() => navigateTo("schedule")}
                    className="btn-pink-gradient w-full rounded-xl px-5 py-3 text-sm font-extrabold tracking-wide text-white uppercase transition active:scale-[0.99]"
                  >
                    View Full 14-Day Phase 1 Schedule →
                  </button>
                </section>
              ) : (
                <div className="glass-card flex h-full flex-col items-center justify-center rounded-2xl p-8 text-center">
                  <Trophy className="mx-auto h-10 w-10 text-[#FF2E7E]" />
                  <h2 className="mt-3 text-lg font-extrabold text-[#24111B]">
                    Tournament Complete!
                  </h2>
                  <p className="mt-1 text-sm text-[#7A4D62]">
                    One supreme empire now rules the entire world map.
                  </p>
                </div>
              )}
            </div>

            {/* TOP RIGHT: Live World War Map (equal height to Featured Clash on desktop) */}
            <div className="flex flex-col lg:col-span-6">
              <WorldWarMap
                mapData={mapData}
                selectedClash={selectedClashForMap}
              />
            </div>

            {/* BOTTOM LEFT: Other Today's Battles (or Day 1 Opening Clashes during Pre-Launch) */}
            <div className="flex flex-col lg:col-span-6">
              {otherTodayBattles.length > 0 ? (
                <div className="glass-card flex h-full flex-col justify-between rounded-2xl p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-extrabold tracking-wider text-[#24111B] uppercase">
                      OTHER TODAY&apos;S BATTLES
                    </h3>
                    <span className="text-[11px] font-semibold text-[#7A4D62]">
                      Tap any clash to vote
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {otherTodayBattles.map((m) => {
                      const { pctA, pctB } = getPercentages(m);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSelectedMatchId(m.id)}
                          className="group rounded-xl border-2 border-white bg-[#FF4D8D] p-3 text-left shadow-md transition hover:bg-[#FF3B82] active:scale-[0.98]"
                        >
                          <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-white">
                            <CountryFlag
                              iso={m.country_a_info.id}
                              name={m.country_a_info.name}
                              size="xs"
                            />
                            <span className="truncate">
                              {m.country_a_info.name}
                            </span>
                            <span className="text-[10px] font-black text-white/80">
                              vs
                            </span>
                            <CountryFlag
                              iso={m.country_b_info.id}
                              name={m.country_b_info.name}
                              size="xs"
                            />
                            <span className="truncate">
                              {m.country_b_info.name}
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/30">
                            <div
                              className="h-full bg-white"
                              style={{ width: `${pctA}%` }}
                            />
                          </div>
                          <div className="mt-1.5 text-center text-[11px] font-extrabold text-white tabular-nums">
                            {pctA}% — {pctB}% •{" "}
                            {new Intl.NumberFormat("en-US", {
                              notation:
                                m.votes_a + m.votes_b >= 1_000_000
                                  ? "compact"
                                  : "standard",
                              maximumFractionDigits: 1,
                            }).format(m.votes_a + m.votes_b)}{" "}
                            votes
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : isPreLaunch && openingOtherMatches.length > 0 ? (
                <div className="glass-card flex h-full flex-col justify-between rounded-2xl p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-extrabold tracking-wider text-[#24111B] uppercase">
                      DAY 1 OPENING CLASHES
                    </h3>
                    <span className="text-[11px] font-semibold text-[#D61F69]">
                      Unlocks 00:00 UTC
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {openingOtherMatches.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-xl border-2 border-white bg-[#FF4D8D] px-3 py-2.5 text-center shadow-md"
                      >
                        <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-white">
                          <CountryFlag
                            iso={m.country_a_info.id}
                            name={m.country_a_info.name}
                            size="xs"
                          />
                          <span className="truncate">
                            {m.country_a_info.name}
                          </span>
                          <span className="text-[10px] font-black text-white/80">
                            vs
                          </span>
                          <CountryFlag
                            iso={m.country_b_info.id}
                            name={m.country_b_info.name}
                            size="xs"
                          />
                          <span className="truncate">
                            {m.country_b_info.name}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] font-bold text-white/90">
                          Day 1 • Underdog Round
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {/* BOTTOM RIGHT: Tomorrow's Rivalry Schedule Strip (or Day 3 Big Clashes Preview during Pre-Launch) */}
            <div className="flex flex-col lg:col-span-6">
              <div className="glass-card flex h-full flex-col justify-between rounded-2xl p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-xs font-extrabold tracking-wider text-[#24111B] uppercase">
                    {isPreLaunch
                      ? "COMING UP IN PHASE 1"
                      : "TOMORROW'S RIVALRY SCHEDULE"}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("schedule")}
                    className="text-xs font-bold text-[#FF2E7E] hover:underline"
                  >
                    View Full Schedule →
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {(isPreLaunch
                    ? matchesData.upcoming
                        .filter((m) => m.day_number >= 3 && m.is_featured)
                        .slice(0, 3)
                    : tomorrowMatches.slice(0, 3)
                  ).map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border-2 border-white bg-[#FF4D8D] px-3 py-2.5 text-center shadow-md"
                    >
                      <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-white">
                        <CountryFlag
                          iso={m.country_a_info.id}
                          name={m.country_a_info.name}
                          size="xs"
                        />
                        <span className="truncate">
                          {m.country_a_info.name}
                        </span>
                        <span className="text-[10px] font-black text-white/80">
                          vs
                        </span>
                        <CountryFlag
                          iso={m.country_b_info.id}
                          name={m.country_b_info.name}
                          size="xs"
                        />
                        <span className="truncate">
                          {m.country_b_info.name}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] font-bold text-white/90">
                        Day {m.day_number} •{" "}
                        {isPreLaunch
                          ? "★ Big Clash"
                          : `${m.territories_a + m.territories_b} territories at stake`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* WAR MAP FULL VIEW */}
        {activeTab === "map" && (
          <div className="space-y-4">
            <WorldWarMap
              mapData={mapData}
              fullHeight
              selectedClash={selectedClashForMap}
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border-2 border-white bg-[#FF4D8D] p-4 shadow-md">
                <div className="text-[11px] font-extrabold text-white/90 uppercase">
                  Current Day
                </div>
                <div className="mt-1 text-2xl font-black text-white">
                  Day {stats.day_number}
                </div>
              </div>
              <div className="rounded-2xl border-2 border-white bg-[#FF4D8D] p-4 shadow-md">
                <div className="text-[11px] font-extrabold text-white/90 uppercase">
                  Empires Remaining
                </div>
                <div className="mt-1 text-2xl font-black text-white">
                  {stats.empires_left}
                </div>
              </div>
              <div className="rounded-2xl border-2 border-white bg-[#FF4D8D] p-4 shadow-md">
                <div className="text-[11px] font-extrabold text-white/90 uppercase">
                  Territories Conquered
                </div>
                <div className="mt-1 text-2xl font-black text-white">
                  {stats.conquered_count}
                </div>
              </div>
              <div className="rounded-2xl border-2 border-white bg-[#FF4D8D] p-4 shadow-md">
                <div className="text-[11px] font-extrabold text-white/90 uppercase">
                  Leading Superpower
                </div>
                <div className="mt-1 flex items-center gap-2 truncate text-lg font-black text-white">
                  {mapData.empires[0] ? (
                    <>
                      <CountryFlag
                        iso={mapData.empires[0].id}
                        name={mapData.empires[0].name}
                        size="sm"
                      />
                      <span className="truncate">{mapData.empires[0].name}</span>
                    </>
                  ) : (
                    "—"
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SCHEDULE & RESULTS VIEW (Unified Phase 1 Timeline) */}
        {activeTab === "schedule" && (
          <div className="space-y-5">
            <div className="glass-card rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-3 py-1 text-[11px] font-black tracking-wider text-[#D61F69] uppercase">
                    <span>Phase 1 Schedule &amp; Results</span>
                    <span>•</span>
                    <span>{scheduleByDay.length} Days</span>
                  </div>
                  <h2 className="mt-2 text-xl font-black text-[#24111B]">
                    Official Phase 1 Rivalry Schedule
                  </h2>
                  <p className="mt-1 text-xs text-[#7A4D62]">
                    Track past results, today&apos;s live clashes, and upcoming
                    rounds in one timeline. Days 1–2 feature underdogs; Days
                    3–14 pair 2 big powers + 3 underdog battles daily at 00:00
                    UTC.
                  </p>
                </div>
              </div>

              {/* Horizontal Scrollable Day Filter Tabs */}
              <div className="no-scrollbar mt-4 flex flex-nowrap items-center gap-2 overflow-x-auto py-1">
                <button
                  type="button"
                  onClick={() => setSelectedScheduleDay("all")}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                    selectedScheduleDay === "all"
                      ? "bg-[#FF2E7E] text-white shadow-sm ring-2 ring-pink-300"
                      : "border border-pink-200 bg-pink-50 text-[#7A4D62] hover:bg-pink-100 hover:text-[#24111B]"
                  }`}
                >
                  All Days
                </button>
                {scheduleByDay.map((group) => {
                  const active = selectedScheduleDay === group.day;
                  return (
                    <button
                      key={group.day}
                      type="button"
                      onClick={() => setSelectedScheduleDay(group.day)}
                      className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                        active
                          ? "bg-[#FF2E7E] text-white shadow-sm ring-2 ring-pink-300"
                          : "border border-pink-200 bg-pink-50 text-[#7A4D62] hover:bg-pink-100 hover:text-[#24111B]"
                      }`}
                    >
                      Day {group.day}
                      {group.isLive ? " • Live" : group.isEnded ? " ✓" : ""}
                    </button>
                  );
                })}
              </div>

              {/* Day-by-Day Phase 1 Groups */}
              <div className="mt-5 space-y-6">
                {scheduleByDay
                  .filter(
                    (g) =>
                      selectedScheduleDay === "all" ||
                      selectedScheduleDay === g.day
                  )
                  .map((group) => (
                    <div
                      key={group.day}
                      className="rounded-2xl border border-pink-100 bg-pink-50/40 p-4"
                    >
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-black text-[#24111B] uppercase">
                            Day {group.day}
                          </h3>
                          <span className="text-xs font-semibold text-[#7A4D62]">
                            {group.date} • 00:00 UTC
                          </span>
                          {group.isLive && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#00F5A0] px-2.5 py-0.5 text-[10px] font-black text-[#062018] uppercase">
                              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#062018]" />
                              Live Now
                            </span>
                          )}
                          {group.isEnded && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#24111B] px-2.5 py-0.5 text-[10px] font-black text-white uppercase">
                              Completed •{" "}
                              {new Intl.NumberFormat("en-US").format(
                                group.totalVotes
                              )}{" "}
                              Votes
                            </span>
                          )}
                        </div>

                        <span className="rounded-full border border-pink-200 bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-[#D61F69] uppercase">
                          {group.tier === "underdogs"
                            ? "Underdog Round"
                            : "2 Big Powers + Underdogs"}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
                        {group.matches.map((m) => {
                          const total = m.votes_a + m.votes_b;
                          const pctA =
                            total > 0
                              ? Number(((m.votes_a / total) * 100).toFixed(1))
                              : 50;
                          const pctB = Number((100 - pctA).toFixed(1));
                          const aWon = m.winner === m.country_a;
                          const bWon = m.winner === m.country_b;

                          return (
                            <div
                              key={m.id}
                              className="flex flex-col justify-between rounded-2xl border-2 border-white bg-[#FF4D8D] p-3.5 text-white shadow-md"
                            >
                              <div className="flex items-center justify-between text-[10px] font-black uppercase">
                                <span>
                                  {m.is_featured
                                    ? group.tier === "mixed"
                                      ? "★ Big Clash"
                                      : "★ Main Event"
                                    : "Underdog Clash"}
                                </span>
                                <span className="text-white/90 tabular-nums">
                                  {m.status === "ended"
                                    ? `${new Intl.NumberFormat("en-US").format(
                                        total
                                      )} votes`
                                    : m.status === "active"
                                    ? "LIVE"
                                    : "00:00 UTC"}
                                </span>
                              </div>

                              <div className="mt-3 flex items-center justify-between gap-1.5">
                                <div className="flex min-w-0 items-center gap-1.5 font-extrabold">
                                  <CountryFlag
                                    iso={m.country_a_info.id}
                                    name={m.country_a_info.name}
                                    size="sm"
                                  />
                                  <span className="truncate text-xs sm:text-sm">
                                    {m.country_a_info.name}
                                  </span>
                                </div>
                                <span className="shrink-0 rounded-full bg-black/25 px-1.5 py-0.5 text-[10px] font-black">
                                  VS
                                </span>
                                <div className="flex min-w-0 items-center gap-1.5 font-extrabold">
                                  <span className="truncate text-xs sm:text-sm">
                                    {m.country_b_info.name}
                                  </span>
                                  <CountryFlag
                                    iso={m.country_b_info.id}
                                    name={m.country_b_info.name}
                                    size="sm"
                                  />
                                </div>
                              </div>

                              {m.status === "ended" && (
                                <div className="mt-3 space-y-1.5">
                                  <div className="flex items-center justify-between text-[10px] font-black uppercase">
                                    <span className="tabular-nums">
                                      {pctA.toFixed(1)}%{" "}
                                      {aWon ? "🏆 Winner" : ""}
                                    </span>
                                    <span className="tabular-nums">
                                      {bWon ? "🏆 Winner " : ""}
                                      {pctB.toFixed(1)}%
                                    </span>
                                  </div>
                                  <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-black/30">
                                    <div
                                      className={`h-full ${
                                        aWon ? "bg-white" : "bg-white/40"
                                      }`}
                                      style={{ width: `${pctA}%` }}
                                    />
                                    <div
                                      className={`h-full ${
                                        bWon ? "bg-white" : "bg-white/40"
                                      }`}
                                      style={{ width: `${pctB}%` }}
                                    />
                                  </div>
                                </div>
                              )}

                              {m.status === "active" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedMatchId(m.id);
                                    navigateTo("battles");
                                    window.scrollTo({
                                      top: 0,
                                      behavior: "smooth",
                                    });
                                  }}
                                  className="mt-3 w-full rounded-full bg-white py-1.5 text-[11px] font-black text-[#D61F69] uppercase transition hover:bg-pink-50 active:scale-95"
                                >
                                  Vote Now →
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* EMPIRES LEADERBOARD VIEW */}
        {activeTab === "empires" && (
          <div className="glass-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-[#24111B]">
                  Surviving World Empires ({mapData.empires.length})
                </h2>
                <p className="mt-0.5 text-xs text-[#7A4D62]">
                  Ranked by total territories controlled. When an empire falls,
                  all its holdings are absorbed at once.
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
              {mapData.empires.slice(0, 30).map((emp, idx) => (
                <div
                  key={emp.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border-2 border-white bg-[#FF4D8D] p-3.5 shadow-md"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/50 bg-black/25 text-sm font-black text-white">
                      #{idx + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 text-sm font-extrabold text-white">
                        <CountryFlag
                          iso={emp.id}
                          name={emp.name}
                          size="xs"
                        />
                        <span>{emp.name}</span>
                      </div>
                      <div className="mt-1 line-clamp-2 text-[11px] font-medium text-white/90">
                        {emp.territory_count > 1
                          ? `Controls: ${emp.territories.slice(0, 5).join(", ")}${
                              emp.territories.length > 5
                                ? ` +${emp.territories.length - 5} more`
                                : ""
                            }`
                          : "Sovereign homeland"}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 rounded-full border border-white bg-black/25 px-2.5 py-1 text-xs font-black text-white">
                    {emp.territory_count}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* HOW IT WORKS VIEW */}
        {activeTab === "how-it-works" && (
          <div className="glass-card mx-auto max-w-3xl rounded-2xl p-6">
            <h2 className="text-xl font-black text-[#24111B]">
              How Conquer the Map Works
            </h2>
            <p className="mt-1 text-sm text-[#7A4D62]">
              A daily global battle royale where anyone in the world can tap to
              reshape borders — zero login required.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border-2 border-white bg-[#FF4D8D] p-4 shadow-md">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/25 text-white">
                  <Zap className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-sm font-black text-white">
                  1. Rapid Tap (Up to 100)
                </h3>
                <p className="mt-1 text-xs leading-relaxed font-medium text-white/95">
                  Pick your country in any active battle and rapid-tap up to 100
                  votes per IP. Hit submit (or auto-submit at 100) in a single
                  request.
                </p>
              </div>

              <div className="rounded-2xl border-2 border-white bg-[#FF4D8D] p-4 shadow-md">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/25 text-white">
                  <Swords className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-sm font-black text-white">
                  2. Midnight UTC Conquest
                </h3>
                <p className="mt-1 text-xs leading-relaxed font-medium text-white/95">
                  Every day at 00:00 UTC, votes lock. The winning country
                  permanently conquers the loser—absorbing all of the
                  loser&apos;s existing territories at once.
                </p>
              </div>

              <div className="rounded-2xl border-2 border-white bg-[#FF4D8D] p-4 shadow-md">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/25 text-white">
                  <Crown className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-sm font-black text-white">
                  3. Last Empire Standing
                </h3>
                <p className="mt-1 text-xs leading-relaxed font-medium text-white/95">
                  Borders erase automatically on the live world map. Replay the
                  daily timelapse anytime until only one global empire remains!
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveTab("battles")}
                className="btn-pink-gradient rounded-full px-5 py-2.5 text-xs font-bold text-white"
              >
                Jump Into Today&apos;s Battles →
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Site Footer (Vibrant Neon Mint-Green Pop Contrast) */}
      <footer className="mt-12 border-t-2 border-[#062018]/15 bg-gradient-to-r from-[#00F5A0] via-[#1BF09C] to-[#34F5B5] text-[#062018]">
        <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#062018] text-[#00F5A0] shadow-sm">
                <Globe2 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-base font-black tracking-tight text-[#062018]">
                  CONQUER THE MAP
                </div>
                <div className="text-xs font-semibold text-[#062018]/75">
                  Daily World Conquest Tournament • Resets 00:00 UTC
                </div>
              </div>
            </div>

            {/* Footer Navigation */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-extrabold text-[#062018]">
              {(
                [
                  { id: "battles", label: "Battles" },
                  { id: "map", label: "War Map" },
                  { id: "schedule", label: "Schedule" },
                  { id: "empires", label: "Empires" },
                  { id: "how-it-works", label: "How It Works" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    navigateTo(tab.id);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="transition hover:text-[#D61F69] hover:underline underline-offset-4"
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Support CTA */}
            <a
              href={buyMeACoffeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pink-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold text-white transition active:scale-95"
            >
              <Coffee className="h-3.5 w-3.5" />
              <span>Buy Me a Coffee</span>
            </a>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-[#062018]/15 pt-5 text-xs font-semibold text-[#062018]/80 md:flex-row">
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              <span>Check more by me:</span>
              <a
                href="https://encogoals.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-extrabold text-[#062018] underline decoration-[#062018]/50 underline-offset-2 transition hover:text-[#D61F69] hover:decoration-[#D61F69]"
              >
                encogoals.com
              </a>
              <span className="text-[#062018]/40">•</span>
              <a
                href="https://findusefulusers.online"
                target="_blank"
                rel="noopener noreferrer"
                className="font-extrabold text-[#062018] underline decoration-[#062018]/50 underline-offset-2 transition hover:text-[#D61F69] hover:decoration-[#D61F69]"
              >
                findusefulusers.online
              </a>
            </div>
            <span>
              © {new Date().getFullYear()} Conquer the Map • Made by{" "}
              <a
                href="https://x.com/encodedfeat"
                target="_blank"
                rel="noopener noreferrer"
                className="font-extrabold text-[#062018] underline decoration-[#062018]/50 underline-offset-2 transition hover:text-[#D61F69] hover:decoration-[#D61F69]"
              >
                @encodedfeat
              </a>
            </span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-pink-200 bg-white/95 px-2 py-1.5 backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {(
            [
              { id: "battles", label: "Battles", Icon: Swords },
              { id: "map", label: "Map", Icon: MapIcon },
              { id: "schedule", label: "Schedule", Icon: Calendar },
              { id: "empires", label: "Empires", Icon: Trophy },
            ] as const
          ).map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-bold transition ${
                  isActive
                    ? "bg-pink-100 text-[#FF2E7E]"
                    : "text-[#7A4D62] hover:text-[#24111B]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="mt-0.5">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
