import { NextRequest, NextResponse } from "next/server";
import { extractClientIp, hashIp } from "@/lib/ip";
import { IS_PAUSED } from "@/lib/maintenance";
import { getRedis, isRedisConfigured } from "@/lib/redis";

export const dynamic = "force-dynamic";

const ONLINE_WINDOW_MS = 120_000; // 2 minutes active window

interface PresenceCounts {
  online: number;
  unique_visitors: number;
  total_visitors: number;
}

interface DemoPresenceState {
  onlineSessions: Map<string, number>;
  seenSessions: Set<string>;
  uniqueVisitors: Set<string>;
  totalVisitors: number;
}

const globalForPresence = globalThis as unknown as {
  __conquerPresenceV2?: DemoPresenceState;
  __conquerLastPresence?: PresenceCounts;
};

function getDemoPresence(): DemoPresenceState {
  if (!globalForPresence.__conquerPresenceV2) {
    globalForPresence.__conquerPresenceV2 = {
      onlineSessions: new Map(),
      seenSessions: new Set(),
      uniqueVisitors: new Set(),
      totalVisitors: 0,
    };
  }
  return globalForPresence.__conquerPresenceV2;
}

async function trackAndCount(
  sessionId: string,
  ipHash: string,
  isNewVisit: boolean
): Promise<PresenceCounts> {
  const now = Date.now();
  const cutoff = now - ONLINE_WINDOW_MS;
  const redis = getRedis();

  if (redis && isRedisConfigured()) {
    // Retry once on transient network blip
    let lastError: unknown = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const pipeline = redis.pipeline();
        pipeline.zadd("presence:online", { score: now, member: sessionId });
        pipeline.zremrangebyscore("presence:online", 0, cutoff);
        pipeline.zcard("presence:online");
        pipeline.pfadd("presence:unique_visitors", ipHash);
        pipeline.pfcount("presence:unique_visitors");
        if (isNewVisit) {
          pipeline.incr("presence:total_visitors");
        } else {
          pipeline.get("presence:total_visitors");
        }
        const results = await pipeline.exec();

        const online = Math.max(1, Number(results[2] ?? 1));
        const unique_visitors = Math.max(online, Number(results[4] ?? 1));
        const rawTotal = Number(results[5] ?? 0);
        const total_visitors = Math.max(unique_visitors, rawTotal);

        // Ensure Redis total_visitors is never lagging behind unique_visitors
        if (rawTotal < total_visitors) {
          await redis.set("presence:total_visitors", total_visitors);
        }

        const counts: PresenceCounts = {
          online,
          unique_visitors,
          total_visitors,
        };
        globalForPresence.__conquerLastPresence = counts;
        return counts;
      } catch (err) {
        lastError = err;
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 200));
        }
      }
    }

    console.warn("[Presence] Redis unreachable, returning cached counts:", lastError);
    if (globalForPresence.__conquerLastPresence) {
      return globalForPresence.__conquerLastPresence;
    }
    throw lastError;
  }

  // Local / demo mode in-memory tracking
  const state = getDemoPresence();
  state.onlineSessions.set(sessionId, now);
  state.uniqueVisitors.add(ipHash);

  if (!state.seenSessions.has(sessionId)) {
    state.seenSessions.add(sessionId);
    state.totalVisitors += 1;
  }

  for (const [key, ts] of state.onlineSessions.entries()) {
    if (ts < cutoff) {
      state.onlineSessions.delete(key);
    }
  }

  const online = Math.max(1, state.onlineSessions.size);
  const unique_visitors = Math.max(online, state.uniqueVisitors.size);
  const total_visitors = Math.max(unique_visitors, state.totalVisitors);
  const counts: PresenceCounts = { online, unique_visitors, total_visitors };
  globalForPresence.__conquerLastPresence = counts;
  return counts;
}

export async function POST(req: NextRequest) {
  if (IS_PAUSED) {
    return NextResponse.json({ paused: true }, { status: 200 });
  }
  try {
    const ipHash = hashIp(extractClientIp(req));
    let sessionId = ipHash;
    let isNewVisit = false;
    try {
      const body = (await req.json()) as {
        session_id?: string;
        is_new_visit?: boolean;
      };
      if (body.session_id && typeof body.session_id === "string") {
        sessionId = body.session_id.slice(0, 64);
      }
      isNewVisit = Boolean(body.is_new_visit);
    } catch {
      // Optional body
    }

    const counts = await trackAndCount(sessionId, ipHash, isNewVisit);
    return NextResponse.json(counts, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    if (globalForPresence.__conquerLastPresence) {
      return NextResponse.json(globalForPresence.__conquerLastPresence, {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      });
    }
    return NextResponse.json(
      { error: "Presence temporarily unavailable" },
      { status: 503 }
    );
  }
}

export async function GET(req: NextRequest) {
  if (IS_PAUSED) {
    return NextResponse.json({ paused: true }, { status: 200 });
  }
  try {
    const ipHash = hashIp(extractClientIp(req));
    const counts = await trackAndCount(ipHash, ipHash, false);
    return NextResponse.json(counts, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    if (globalForPresence.__conquerLastPresence) {
      return NextResponse.json(globalForPresence.__conquerLastPresence, {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      });
    }
    return NextResponse.json(
      { error: "Presence temporarily unavailable" },
      { status: 503 }
    );
  }
}
