import {
  buildInitialTournamentState,
  NUMERIC_BY_ISO,
} from "@/data/countries";
import { getRedis, isRedisConfigured } from "@/lib/redis";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import type {
  Country,
  DailyHistory,
  EmpireSummary,
  MapCountryOwnership,
  MapResponse,
  Match,
  MatchesResponse,
  MatchWithCountries,
  TournamentStats,
  VoteResponse,
} from "@/types";

const MAX_VOTES_PER_IP = 100;
const BUDGET_TTL_SECONDS = 25 * 60 * 60; // 25 hours
const DEMO_STATE_VERSION = 4;

interface DemoState {
  version: number;
  countries: Country[];
  matches: Match[];
  dailyHistory: DailyHistory[];
  currentDay: number;
  budgets: Map<string, { used: number; expiresAt: number }>;
}

interface LoadedSnapshot {
  countries: Country[];
  matches: Match[];
  dailyHistory: DailyHistory[];
  currentDay: number;
  mode: "production" | "demo";
}

// Persist demo state & short-lived production cache across hot reloads
const globalForStore = globalThis as unknown as {
  __conquerDemoState?: DemoState;
  __conquerLastKnownGood?: LoadedSnapshot;
  __conquerLastKnownGoodAt?: number;
  __conquerLiveScores?: Map<string, { votes_a: number; votes_b: number }>;
};

function getLiveScoresCache(): Map<string, { votes_a: number; votes_b: number }> {
  if (!globalForStore.__conquerLiveScores) {
    globalForStore.__conquerLiveScores = new Map();
  }
  return globalForStore.__conquerLiveScores;
}

const MATCH_META_CACHE_TTL_MS = 60_000;

async function getFastMatchById(matchId: string): Promise<Match | null> {
  const cached = globalForStore.__conquerLastKnownGood;
  const cachedAt = globalForStore.__conquerLastKnownGoodAt ?? 0;
  if (cached && Date.now() - cachedAt < MATCH_META_CACHE_TTL_MS) {
    const found = cached.matches.find((m) => m.id === matchId);
    if (found) return found;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return getDemoState().matches.find((m) => m.id === matchId) ?? null;
  }

  // Targeted single-row query instead of loading all 172 countries + history
  const { data, error } = await supabase
    .from("matches")
    .select("*")
    .eq("id", matchId)
    .maybeSingle();

  if (error || !data) {
    return cached?.matches.find((m) => m.id === matchId) ?? null;
  }

  return {
    id: data.id,
    day_number: Number(data.day_number),
    country_a: data.country_a,
    country_b: data.country_b,
    is_featured: Boolean(data.is_featured),
    scheduled_date: data.scheduled_date,
    status: data.status,
    votes_a: Number(data.votes_a ?? 0),
    votes_b: Number(data.votes_b ?? 0),
    winner: data.winner ?? null,
  };
}

function getDemoState(): DemoState {
  if (
    !globalForStore.__conquerDemoState ||
    globalForStore.__conquerDemoState.version !== DEMO_STATE_VERSION
  ) {
    const initial = buildInitialTournamentState();
    globalForStore.__conquerDemoState = {
      version: DEMO_STATE_VERSION,
      ...initial,
      budgets: new Map(),
    };
  }
  return globalForStore.__conquerDemoState;
}

export function getNextMidnightUtcIso(): string {
  const now = new Date();
  const next = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + 1,
      0,
      0,
      0,
      0
    )
  );
  return next.toISOString();
}

function computeStats(
  countries: Country[],
  matches: Match[],
  fallbackDay: number
): TournamentStats {
  const activeDay =
    matches.find((m) => m.status === "active")?.day_number ?? fallbackDay;
  const aliveCount = countries.filter((c) => c.status === "alive").length;
  const conqueredCount = countries.length - aliveCount;

  return {
    day_number: activeDay,
    empires_left: aliveCount,
    conquered_count: conqueredCount,
    total_countries: countries.length,
    next_rollover_utc: getNextMidnightUtcIso(),
  };
}

function hydrateMatches(
  matches: Match[],
  countries: Country[]
): MatchWithCountries[] {
  const byId = new Map(countries.map((c) => [c.id, c]));
  const territoryCounts = new Map<string, number>();
  for (const c of countries) {
    territoryCounts.set(
      c.current_owner,
      (territoryCounts.get(c.current_owner) ?? 0) + 1
    );
  }

  return matches
    .map((m) => {
      const a = byId.get(m.country_a);
      const b = byId.get(m.country_b);
      if (!a || !b) return null;
      return {
        ...m,
        country_a_info: a,
        country_b_info: b,
        territories_a: territoryCounts.get(a.id) ?? 1,
        territories_b: territoryCounts.get(b.id) ?? 1,
      };
    })
    .filter((m): m is MatchWithCountries => m !== null);
}

async function fetchAllActiveRedisScores(
  activeMatches: Match[]
): Promise<Map<string, { votes_a: number; votes_b: number }>> {
  const cache = getLiveScoresCache();
  const out = new Map<string, { votes_a: number; votes_b: number }>();

  for (const m of activeMatches) {
    const cached = cache.get(m.id);
    out.set(m.id, {
      votes_a: Math.max(m.votes_a, cached?.votes_a ?? 0),
      votes_b: Math.max(m.votes_b, cached?.votes_b ?? 0),
    });
  }

  const redis = getRedis();
  if (!redis || activeMatches.length === 0) return out;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      // Single pipelined HTTP request for ALL active matches at once
      const pipeline = redis.pipeline();
      for (const m of activeMatches) {
        pipeline.hgetall(`match:${m.id}`);
      }
      const results = await pipeline.exec();

      activeMatches.forEach((m, idx) => {
        const hash = results[idx] as Record<string, string | number> | null;
        if (!hash) return;
        const redisA = Number(hash[m.country_a] ?? 0);
        const redisB = Number(hash[m.country_b] ?? 0);
        const current = out.get(m.id) ?? { votes_a: m.votes_a, votes_b: m.votes_b };
        const merged = {
          votes_a: Math.max(
            current.votes_a,
            Number.isFinite(redisA) ? redisA : 0
          ),
          votes_b: Math.max(
            current.votes_b,
            Number.isFinite(redisB) ? redisB : 0
          ),
        };
        out.set(m.id, merged);
        cache.set(m.id, merged);
      });
      return out;
    } catch (err) {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 200));
        continue;
      }
      console.warn("[Redis] Pipelined live score fetch failed:", err);
    }
  }

  return out;
}

async function querySupabaseOnce() {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const [countriesRes, matchesRes, historyRes] = await Promise.all([
    supabase.from("countries").select("*"),
    supabase.from("matches").select("*").order("day_number", { ascending: true }),
    supabase
      .from("daily_history")
      .select("*")
      .order("day_number", { ascending: true }),
  ]);

  if (countriesRes.error || matchesRes.error || historyRes.error) {
    throw new Error(
      countriesRes.error?.message ||
        matchesRes.error?.message ||
        historyRes.error?.message ||
        "Failed to load data from Supabase."
    );
  }

  const countries: Country[] = (countriesRes.data ?? []).map((row) => ({
    id: row.id,
    numeric_id: NUMERIC_BY_ISO[row.id] ?? "",
    name: row.name,
    flag_emoji: row.flag_emoji,
    current_owner: row.current_owner ?? row.id,
    status: row.status,
    color: row.color,
  }));

  const matches: Match[] = (matchesRes.data ?? []).map((row) => ({
    id: row.id,
    day_number: Number(row.day_number),
    country_a: row.country_a,
    country_b: row.country_b,
    is_featured: Boolean(row.is_featured),
    scheduled_date: row.scheduled_date,
    status: row.status,
    votes_a: Number(row.votes_a ?? 0),
    votes_b: Number(row.votes_b ?? 0),
    winner: row.winner ?? null,
  }));

  // Exact 00:00:00 UTC Pre-Launch Auto-Unlock:
  // If no matches are active yet and Day 1's scheduled_date <= todayUtc,
  // activate Day 1 immediately so launch never waits for Vercel Hobby's cron window.
  const todayUtc = new Date().toISOString().slice(0, 10);
  const hasAnyActive = matches.some((m) => m.status === "active");
  if (!hasAnyActive) {
    const dueUpcoming = matches
      .filter((m) => m.status === "upcoming" && m.scheduled_date <= todayUtc)
      .sort((a, b) => a.day_number - b.day_number);

    if (dueUpcoming.length > 0) {
      const launchDay = dueUpcoming[0].day_number;
      const toActivate = dueUpcoming.filter((m) => m.day_number === launchDay);
      const ids = toActivate.map((m) => m.id);
      const { error: actErr } = await supabase
        .from("matches")
        .update({ status: "active", scheduled_date: todayUtc })
        .in("id", ids);

      if (!actErr) {
        for (const m of toActivate) {
          m.status = "active";
          m.scheduled_date = todayUtc;
        }
      }
    }
  }

  const dailyHistory: DailyHistory[] = (historyRes.data ?? []).map((row) => ({
    day_number: Number(row.day_number),
    conquered_map_state: row.conquered_map_state ?? {},
    summary_text: row.summary_text ?? "",
    created_at: row.created_at,
  }));

  const maxDay =
    matches.find((m) => m.status === "active")?.day_number ??
    (matches.reduce((acc, m) => Math.max(acc, m.day_number), 1) || 1);

  return {
    countries,
    matches,
    dailyHistory,
    currentDay: maxDay,
    mode: "production" as const,
  };
}

async function loadCountriesAndMatches(
  forceRefresh = false
): Promise<LoadedSnapshot> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const state = getDemoState();
    return {
      countries: state.countries,
      matches: state.matches,
      dailyHistory: state.dailyHistory,
      currentDay: state.currentDay,
      mode: "demo",
    };
  }

  // Serve warm 60s in-memory cache so high-traffic reads don't hammer Supabase
  const cached = globalForStore.__conquerLastKnownGood;
  const cachedAt = globalForStore.__conquerLastKnownGoodAt ?? 0;
  if (
    !forceRefresh &&
    cached &&
    Date.now() - cachedAt < MATCH_META_CACHE_TTL_MS
  ) {
    return cached;
  }

  // Try Supabase with 1 fast retry for transient Windows/network fetch blips
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const snapshot = await querySupabaseOnce();
      if (snapshot) {
        globalForStore.__conquerLastKnownGood = snapshot;
        globalForStore.__conquerLastKnownGoodAt = Date.now();
        return snapshot;
      }
    } catch (err) {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 250));
        continue;
      }
      console.warn(
        "[Supabase] Transient fetch failed; serving fallback snapshot:",
        err instanceof Error ? err.message : err
      );
    }
  }

  if (globalForStore.__conquerLastKnownGood) {
    return globalForStore.__conquerLastKnownGood;
  }

  const state = getDemoState();
  return {
    countries: state.countries,
    matches: state.matches,
    dailyHistory: state.dailyHistory,
    currentDay: state.currentDay,
    mode: "demo",
  };
}

// Ultra-lightweight payload (~200 bytes) for 10s live score polling
export async function getLiveActiveScores(): Promise<
  Record<string, { votes_a: number; votes_b: number }>
> {
  const { matches } = await loadCountriesAndMatches();
  const activeMatches = matches.filter((m) => m.status === "active");
  const scoreMap = await fetchAllActiveRedisScores(activeMatches);
  return Object.fromEntries(scoreMap.entries());
}

export async function getMatchesPayload(): Promise<MatchesResponse> {
  const { countries, matches, currentDay, mode } =
    await loadCountriesAndMatches();

  // Merge live Redis scores for active matches in a single pipelined call
  const activeMatches = matches.filter((m) => m.status === "active");
  const liveScoreMap = await fetchAllActiveRedisScores(activeMatches);

  const enrichedMatches = matches.map((m) => {
    const live = liveScoreMap.get(m.id);
    if (!live) return m;
    return { ...m, votes_a: live.votes_a, votes_b: live.votes_b };
  });

  const hydrated = hydrateMatches(enrichedMatches, countries);

  const active = hydrated
    .filter((m) => m.status === "active")
    .sort((a, b) => Number(b.is_featured) - Number(a.is_featured));

  const upcoming = hydrated
    .filter((m) => m.status === "upcoming")
    .sort(
      (a, b) =>
        a.day_number - b.day_number ||
        Number(b.is_featured) - Number(a.is_featured)
    );

  const past_ended = hydrated
    .filter((m) => m.status === "ended")
    .sort(
      (a, b) =>
        a.day_number - b.day_number ||
        Number(b.is_featured) - Number(a.is_featured)
    );

  const recent_ended = [...past_ended]
    .sort((a, b) => b.day_number - a.day_number)
    .slice(0, 12);

  return {
    stats: computeStats(countries, enrichedMatches, currentDay),
    active,
    upcoming,
    recent_ended,
    past_ended,
    mode,
    storage: {
      supabase: isSupabaseConfigured(),
      redis: isRedisConfigured(),
    },
  };
}

export async function getMapPayload(): Promise<MapResponse> {
  const { countries, matches, dailyHistory, currentDay } =
    await loadCountriesAndMatches();

  const byId = new Map(countries.map((c) => [c.id, c]));
  const countriesMap: Record<string, MapCountryOwnership> = {};
  const byNumericId: Record<string, MapCountryOwnership> = {};
  const empireBuckets = new Map<string, string[]>();

  for (const c of countries) {
    const owner = byId.get(c.current_owner) ?? c;
    const entry: MapCountryOwnership = {
      id: c.id,
      numeric_id: c.numeric_id,
      name: c.name,
      flag_emoji: c.flag_emoji,
      current_owner: owner.id,
      owner_name: owner.name,
      owner_flag: owner.flag_emoji,
      status: c.status,
      color: owner.color,
    };
    countriesMap[c.id] = entry;
    if (c.numeric_id) {
      byNumericId[c.numeric_id] = entry;
    }

    const list = empireBuckets.get(owner.id) ?? [];
    list.push(c.name);
    empireBuckets.set(owner.id, list);
  }

  const empires: EmpireSummary[] = Array.from(empireBuckets.entries())
    .map(([ownerId, territories]) => {
      const owner = byId.get(ownerId);
      if (!owner) return null;
      return {
        id: owner.id,
        name: owner.name,
        flag_emoji: owner.flag_emoji,
        color: owner.color,
        territory_count: territories.length,
        territories: territories.sort(),
      };
    })
    .filter((e): e is EmpireSummary => e !== null)
    .sort((a, b) => b.territory_count - a.territory_count);

  const featured =
    matches.find((m) => m.status === "active" && m.is_featured) ??
    matches.find((m) => m.status === "active") ??
    matches.find((m) => m.status === "upcoming" && m.is_featured) ??
    matches.find((m) => m.status === "upcoming") ??
    null;

  const featuredA = featured ? byId.get(featured.country_a) : null;
  const featuredB = featured ? byId.get(featured.country_b) : null;

  return {
    stats: computeStats(countries, matches, currentDay),
    countries: countriesMap,
    by_numeric_id: byNumericId,
    empires,
    daily_history: dailyHistory,
    featured_clash:
      featured && featuredA && featuredB
        ? {
            match_id: featured.id,
            country_a: featuredA.id,
            country_b: featuredB.id,
            numeric_a: featuredA.numeric_id,
            numeric_b: featuredB.numeric_id,
            label: `${featuredA.name} vs ${featuredB.name}`,
          }
        : null,
  };
}

export class VoteError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function hasVerifiedIpForMatch(
  matchId: string,
  ipHash: string
): Promise<boolean> {
  const budgetKey = `budget:${matchId}:${ipHash}`;
  const redis = getRedis();
  if (redis && isRedisConfigured()) {
    try {
      const used = Number((await redis.get<number | string>(budgetKey)) ?? 0);
      return used > 0;
    } catch {
      return false;
    }
  }
  const state = getDemoState();
  const existing = state.budgets.get(budgetKey);
  return Boolean(existing && existing.expiresAt > Date.now() && existing.used > 0);
}

export async function castVotes(params: {
  matchId: string;
  votesA?: number;
  votesB?: number;
  votedCountry?: string;
  voteCount?: number;
  ipHash: string;
}): Promise<VoteResponse> {
  const match = await getFastMatchById(params.matchId);
  if (!match) {
    throw new VoteError("Match not found.", 404);
  }
  if (match.status !== "active") {
    throw new VoteError("This battle is no longer active.", 400);
  }

  let reqA = Math.max(0, Math.min(MAX_VOTES_PER_IP, Math.floor(Number(params.votesA ?? 0))));
  let reqB = Math.max(0, Math.min(MAX_VOTES_PER_IP, Math.floor(Number(params.votesB ?? 0))));

  // Backward-compatible single-side payload support
  if (reqA === 0 && reqB === 0 && params.votedCountry && params.voteCount !== undefined) {
    const clamped = Math.max(
      1,
      Math.min(MAX_VOTES_PER_IP, Math.floor(Number(params.voteCount)))
    );
    const voted = params.votedCountry.toUpperCase();
    if (voted === match.country_a) {
      reqA = clamped;
    } else if (voted === match.country_b) {
      reqB = clamped;
    } else {
      throw new VoteError(
        "Voted country is not a participant in this match.",
        400
      );
    }
  }

  if (!Number.isFinite(reqA) || !Number.isFinite(reqB) || reqA + reqB < 1) {
    throw new VoteError("Must submit at least 1 vote.", 400);
  }

  const budgetKey = `budget:${match.id}:${params.ipHash}`;
  const matchKey = `match:${match.id}`;
  const redis = getRedis();

  if (redis && isRedisConfigured()) {
    const usedRaw = await redis.get<number | string>(budgetKey);
    const used = Number(usedRaw ?? 0);
    const remaining = Math.max(0, MAX_VOTES_PER_IP - used);

    if (remaining <= 0) {
      throw new VoteError(
        "You have used all 100 votes for this match!",
        429
      );
    }

    const acceptedA = Math.min(reqA, remaining);
    const acceptedB = Math.min(reqB, remaining - acceptedA);
    const totalAccepted = acceptedA + acceptedB;

    const pipeline = redis.pipeline();
    pipeline.incrby(budgetKey, totalAccepted);
    pipeline.expire(budgetKey, BUDGET_TTL_SECONDS);
    if (acceptedA > 0) {
      pipeline.hincrby(matchKey, match.country_a, acceptedA);
    }
    if (acceptedB > 0) {
      pipeline.hincrby(matchKey, match.country_b, acceptedB);
    }
    pipeline.hgetall(matchKey);
    const pipeRes = await pipeline.exec();

    const hash = (pipeRes[pipeRes.length - 1] ?? null) as Record<
      string,
      string | number
    > | null;
    const redisA = Number(hash?.[match.country_a] ?? 0);
    const redisB = Number(hash?.[match.country_b] ?? 0);
    const cache = getLiveScoresCache();
    const prevCached = cache.get(match.id);
    const updatedScores = {
      votes_a: Math.max(
        match.votes_a,
        prevCached?.votes_a ?? 0,
        Number.isFinite(redisA) ? redisA : 0
      ),
      votes_b: Math.max(
        match.votes_b,
        prevCached?.votes_b ?? 0,
        Number.isFinite(redisB) ? redisB : 0
      ),
    };
    cache.set(match.id, updatedScores);

    // Update cached snapshot in place so 60s server cache immediately reflects new scores
    const cachedSnapshot = globalForStore.__conquerLastKnownGood;
    if (cachedSnapshot) {
      const cachedMatch = cachedSnapshot.matches.find((m) => m.id === match.id);
      if (cachedMatch) {
        cachedMatch.votes_a = updatedScores.votes_a;
        cachedMatch.votes_b = updatedScores.votes_b;
      }
    }

    // Await Supabase vote sync so Vercel serverless never terminates before it finishes
    const supabase = getSupabaseAdmin();
    if (supabase) {
      try {
        const { error } = await supabase
          .from("matches")
          .update({
            votes_a: updatedScores.votes_a,
            votes_b: updatedScores.votes_b,
          })
          .eq("id", match.id);
        if (error) {
          console.warn("[Supabase] Vote sync error:", error.message);
        }
      } catch (err) {
        console.warn("[Supabase] Vote sync failed:", err);
      }
    }

    const newUsed = used + totalAccepted;

    return {
      match_id: match.id,
      voted_country:
        acceptedA >= acceptedB ? match.country_a : match.country_b,
      accepted_votes: totalAccepted,
      accepted_a: acceptedA,
      accepted_b: acceptedB,
      votes_a: updatedScores.votes_a,
      votes_b: updatedScores.votes_b,
      used_budget: newUsed,
      remaining_budget: Math.max(0, MAX_VOTES_PER_IP - newUsed),
    };
  }

  // Fallback when Redis is not configured: still persist to Supabase if configured!
  const state = getDemoState();
  const now = Date.now();
  const existing = state.budgets.get(budgetKey);
  const used = existing && existing.expiresAt > now ? existing.used : 0;
  const remaining = Math.max(0, MAX_VOTES_PER_IP - used);

  if (remaining <= 0) {
    throw new VoteError("You have used all 100 votes for this match!", 429);
  }

  const acceptedA = Math.min(reqA, remaining);
  const acceptedB = Math.min(reqB, remaining - acceptedA);
  const totalAccepted = acceptedA + acceptedB;
  const newUsed = used + totalAccepted;

  state.budgets.set(budgetKey, {
    used: newUsed,
    expiresAt: now + BUDGET_TTL_SECONDS * 1000,
  });

  const supabaseFallback = getSupabaseAdmin();
  if (supabaseFallback) {
    const newVotesA = match.votes_a + acceptedA;
    const newVotesB = match.votes_b + acceptedB;
    const cache = getLiveScoresCache();
    cache.set(match.id, { votes_a: newVotesA, votes_b: newVotesB });
    const cachedSnapshot = globalForStore.__conquerLastKnownGood;
    if (cachedSnapshot) {
      const cachedMatch = cachedSnapshot.matches.find((m) => m.id === match.id);
      if (cachedMatch) {
        cachedMatch.votes_a = newVotesA;
        cachedMatch.votes_b = newVotesB;
      }
    }
    await supabaseFallback
      .from("matches")
      .update({ votes_a: newVotesA, votes_b: newVotesB })
      .eq("id", match.id);

    return {
      match_id: match.id,
      voted_country:
        acceptedA >= acceptedB ? match.country_a : match.country_b,
      accepted_votes: totalAccepted,
      accepted_a: acceptedA,
      accepted_b: acceptedB,
      votes_a: newVotesA,
      votes_b: newVotesB,
      used_budget: newUsed,
      remaining_budget: Math.max(0, MAX_VOTES_PER_IP - newUsed),
    };
  }

  const demoMatch = state.matches.find((m) => m.id === match.id)!;
  demoMatch.votes_a += acceptedA;
  demoMatch.votes_b += acceptedB;

  return {
    match_id: demoMatch.id,
    voted_country:
      acceptedA >= acceptedB ? demoMatch.country_a : demoMatch.country_b,
    accepted_votes: totalAccepted,
    accepted_a: acceptedA,
    accepted_b: acceptedB,
    votes_a: demoMatch.votes_a,
    votes_b: demoMatch.votes_b,
    used_budget: newUsed,
    remaining_budget: Math.max(0, MAX_VOTES_PER_IP - newUsed),
  };
}

export interface RolloverResult {
  conquered_matches: Array<{
    match_id: string;
    winner: string;
    loser: string;
    votes_a: number;
    votes_b: number;
  }>;
  activated_matches: string[];
  auto_paired_matches: string[];
  snapshot_day: number;
}

export async function runMidnightConquestRollover(): Promise<RolloverResult> {
  const todayUtc = new Date().toISOString().slice(0, 10);
  const tomorrowDate = new Date();
  tomorrowDate.setUTCDate(tomorrowDate.getUTCDate() + 1);
  const tomorrowUtc = tomorrowDate.toISOString().slice(0, 10);

  const supabase = getSupabaseAdmin();
  const redis = getRedis();

  if (supabase && isSupabaseConfigured()) {
    // Check all currently active matches
    const { data: allActive, error: allActiveErr } = await supabase
      .from("matches")
      .select("*")
      .eq("status", "active");

    if (allActiveErr) throw new Error(allActiveErr.message);

    // Pre-Launch Kickoff: if no matches are active yet, activate upcoming matches
    // scheduled for today (scheduled_date <= todayUtc) at 00:00 UTC!
    if (!allActive || allActive.length === 0) {
      const { data: dueUpcoming, error: upErr } = await supabase
        .from("matches")
        .select("*")
        .eq("status", "upcoming")
        .lte("scheduled_date", todayUtc)
        .order("day_number", { ascending: true });

      if (upErr) throw new Error(upErr.message);

      const activated: string[] = [];
      if (dueUpcoming && dueUpcoming.length > 0) {
        const launchDay = dueUpcoming[0].day_number;
        for (const u of dueUpcoming.filter((m) => m.day_number === launchDay)) {
          await supabase
            .from("matches")
            .update({ status: "active", scheduled_date: todayUtc })
            .eq("id", u.id);
          activated.push(u.id);
        }
        globalForStore.__conquerLastKnownGood = undefined;
        globalForStore.__conquerLastKnownGoodAt = 0;
        globalForStore.__conquerLiveScores = new Map();
      }

      return {
        conquered_matches: [],
        activated_matches: activated,
        auto_paired_matches: [],
        snapshot_day: 0,
      };
    }

    // Strictly < todayUtc ensures idempotency: Day 1 (scheduled_date = yesterday) settles at
    // 00:00 UTC today, Day 2 activates with scheduled_date = todayUtc, and any duplicate cron
    // trigger later today becomes a safe no-op instead of prematurely ending Day 2.
    const activeMatches = allActive.filter((m) => m.scheduled_date < todayUtc);

    if (activeMatches.length === 0) {
      return {
        conquered_matches: [],
        activated_matches: [],
        auto_paired_matches: [],
        snapshot_day: 0,
      };
    }

    const normalizedActive: Match[] = (activeMatches ?? []).map((m) => ({
      ...m,
      day_number: Number(m.day_number),
      votes_a: Number(m.votes_a ?? 0),
      votes_b: Number(m.votes_b ?? 0),
    }));
    const finalScoresMap = await fetchAllActiveRedisScores(normalizedActive);

    const conqueredMatches: RolloverResult["conquered_matches"] = [];
    let latestDay = 1;

    for (const m of normalizedActive) {
      latestDay = Math.max(latestDay, m.day_number);
      const scores = finalScoresMap.get(m.id) ?? {
        votes_a: m.votes_a,
        votes_b: m.votes_b,
      };

      let votesA = scores.votes_a;
      let votesB = scores.votes_b;
      if (votesA === votesB) {
        // Tie-breaker: award 1 tie-breaker vote randomly
        if (Math.random() < 0.5) votesA += 1;
        else votesB += 1;
      }

      const winnerId = votesA > votesB ? m.country_a : m.country_b;
      const loserId = winnerId === m.country_a ? m.country_b : m.country_a;

      // Atomic Postgres transaction via RPC
      const { error: rpcErr } = await supabase.rpc("conquer_territory", {
        p_match_id: m.id,
        p_votes_a: votesA,
        p_votes_b: votesB,
        p_winner_id: winnerId,
        p_loser_id: loserId,
      });

      if (rpcErr) {
        // Fallback if RPC wasn't created yet
        await supabase
          .from("matches")
          .update({
            votes_a: votesA,
            votes_b: votesB,
            winner: winnerId,
            status: "ended",
          })
          .eq("id", m.id);
        await supabase
          .from("countries")
          .update({ current_owner: winnerId })
          .eq("current_owner", loserId);
        await supabase
          .from("countries")
          .update({ status: "eliminated" })
          .eq("id", loserId);
      }

      if (redis) {
        await redis.del(`match:${m.id}`);
      }

      conqueredMatches.push({
        match_id: m.id,
        winner: winnerId,
        loser: loserId,
        votes_a: votesA,
        votes_b: votesB,
      });
    }

    // Save snapshot into daily_history
    const { data: updatedCountries } = await supabase
      .from("countries")
      .select("id, current_owner, status, name");

    const mapState: Record<string, string> = {};
    for (const c of updatedCountries ?? []) {
      mapState[c.id] = c.current_owner ?? c.id;
    }

    const summaryText =
      conqueredMatches.length > 0
        ? `Day ${latestDay}: ${conqueredMatches
            .map((c) => `${c.winner} conquered ${c.loser}`)
            .join(" • ")}`
        : `Day ${latestDay}: No active matches concluded.`;

    if (conqueredMatches.length > 0) {
      await supabase.from("daily_history").upsert({
        day_number: latestDay,
        conquered_map_state: mapState,
        summary_text: summaryText,
      });
    }

    // Activate next scheduled matches
    const { data: upcoming } = await supabase
      .from("matches")
      .select("*")
      .eq("status", "upcoming")
      .order("day_number", { ascending: true });

    const activated: string[] = [];
    const autoPaired: string[] = [];

    if (upcoming && upcoming.length > 0) {
      const nextDay = upcoming[0].day_number;
      const toActivate = upcoming.filter((u) => u.day_number === nextDay);
      for (const u of toActivate) {
        await supabase
          .from("matches")
          .update({ status: "active", scheduled_date: todayUtc })
          .eq("id", u.id);
        activated.push(u.id);
      }
    } else {
      // Auto-pair remaining alive empires for the next round
      const alive = (updatedCountries ?? []).filter(
        (c) => c.status === "alive"
      );
      const shuffled = [...alive].sort(() => Math.random() - 0.5);
      const nextDay = latestDay + 1;
      const pairCount = Math.min(4, Math.floor(shuffled.length / 2));

      for (let i = 0; i < pairCount; i++) {
        const a = shuffled[i * 2];
        const b = shuffled[i * 2 + 1];
        const matchId = `day${nextDay}-${a.id.toLowerCase()}-${b.id.toLowerCase()}`;
        await supabase.from("matches").insert({
          id: matchId,
          day_number: nextDay,
          country_a: a.id,
          country_b: b.id,
          is_featured: i === 0,
          scheduled_date: todayUtc,
          status: "active",
          votes_a: 0,
          votes_b: 0,
        });
        autoPaired.push(matchId);
      }
    }

    // Invalidate in-memory caches so the next request reflects the new day immediately
    globalForStore.__conquerLastKnownGood = undefined;
    globalForStore.__conquerLastKnownGoodAt = 0;
    globalForStore.__conquerLiveScores = new Map();

    return {
      conquered_matches: conqueredMatches,
      activated_matches: activated,
      auto_paired_matches: autoPaired,
      snapshot_day: latestDay,
    };
  }

  // Demo mode rollover
  const state = getDemoState();
  const dueActive = state.matches.filter((m) => m.status === "active");
  const conqueredMatches: RolloverResult["conquered_matches"] = [];
  let latestDay = state.currentDay;

  for (const m of dueActive) {
    latestDay = Math.max(latestDay, m.day_number);
    let votesA = m.votes_a;
    let votesB = m.votes_b;
    if (votesA === votesB) {
      votesA += 1;
    }
    const winnerId = votesA > votesB ? m.country_a : m.country_b;
    const loserId = winnerId === m.country_a ? m.country_b : m.country_a;

    m.votes_a = votesA;
    m.votes_b = votesB;
    m.winner = winnerId;
    m.status = "ended";

    for (const c of state.countries) {
      if (c.current_owner === loserId) {
        c.current_owner = winnerId;
      }
    }
    const loserCountry = state.countries.find((c) => c.id === loserId);
    if (loserCountry) loserCountry.status = "eliminated";

    conqueredMatches.push({
      match_id: m.id,
      winner: winnerId,
      loser: loserId,
      votes_a: votesA,
      votes_b: votesB,
    });
  }

  if (conqueredMatches.length > 0) {
    const mapState = Object.fromEntries(
      state.countries.map((c) => [c.id, c.current_owner])
    );
    state.dailyHistory.push({
      day_number: latestDay,
      conquered_map_state: mapState,
      summary_text: `Day ${latestDay}: ${conqueredMatches
        .map((c) => `${c.winner} conquered ${c.loser}`)
        .join(" • ")}`,
      created_at: new Date().toISOString(),
    });
  }

  const upcoming = state.matches
    .filter((m) => m.status === "upcoming")
    .sort((a, b) => a.day_number - b.day_number);

  const activated: string[] = [];
  const autoPaired: string[] = [];

  if (upcoming.length > 0) {
    const nextDay = upcoming[0].day_number;
    state.currentDay = nextDay;
    for (const u of upcoming.filter((m) => m.day_number === nextDay)) {
      u.status = "active";
      u.scheduled_date = tomorrowUtc;
      activated.push(u.id);
    }
  } else {
    const alive = state.countries.filter((c) => c.status === "alive");
    const shuffled = [...alive].sort(() => Math.random() - 0.5);
    const nextDay = latestDay + 1;
    state.currentDay = nextDay;
    const pairCount = Math.min(4, Math.floor(shuffled.length / 2));
    for (let i = 0; i < pairCount; i++) {
      const a = shuffled[i * 2];
      const b = shuffled[i * 2 + 1];
      const matchId = `day${nextDay}-${a.id.toLowerCase()}-${b.id.toLowerCase()}`;
      state.matches.push({
        id: matchId,
        day_number: nextDay,
        country_a: a.id,
        country_b: b.id,
        is_featured: i === 0,
        scheduled_date: tomorrowUtc,
        status: "active",
        votes_a: 0,
        votes_b: 0,
        winner: null,
      });
      autoPaired.push(matchId);
    }
  }

  return {
    conquered_matches: conqueredMatches,
    activated_matches: activated,
    auto_paired_matches: autoPaired,
    snapshot_day: latestDay,
  };
}
