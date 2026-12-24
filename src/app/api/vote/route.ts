import { NextRequest, NextResponse } from "next/server";
import { extractClientIp, hashIp } from "@/lib/ip";
import { castVotes, VoteError } from "@/lib/store";
import { verifyTurnstileToken } from "@/lib/turnstile";
import type { VoteRequest } from "@/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<VoteRequest>;

    if (!body.match_id || !body.voted_country || body.vote_count === undefined) {
      return NextResponse.json(
        { error: "Missing required fields: match_id, voted_country, vote_count." },
        { status: 400 }
      );
    }

    const clientIp = extractClientIp(req);

    // 1. Verify Cloudflare Turnstile token (if configured)
    const turnstile = await verifyTurnstileToken(
      body.turnstile_token,
      clientIp
    );
    if (!turnstile.success) {
      return NextResponse.json(
        { error: turnstile.error || "Bot verification failed." },
        { status: 403 }
      );
    }

    // 2. Hash client IP and enforce 100-vote per-match IP cap in Redis / store
    const ipHash = hashIp(clientIp);
    const result = await castVotes({
      matchId: String(body.match_id),
      votedCountry: String(body.voted_country),
      voteCount: Number(body.vote_count),
      ipHash,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (err instanceof VoteError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message =
      err instanceof Error ? err.message : "Failed to submit votes.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
