import { NextRequest, NextResponse } from "next/server";
import { extractClientIp, hashIp } from "@/lib/ip";
import { IS_PAUSED } from "@/lib/maintenance";
import { castVotes, hasVerifiedIpForMatch, VoteError } from "@/lib/store";
import { verifyTurnstileToken } from "@/lib/turnstile";
import type { VoteRequest } from "@/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (IS_PAUSED) {
    return NextResponse.json(
      { paused: true, error: "Tournament is temporarily paused." },
      { status: 503 }
    );
  }
  try {
    const body = (await req.json()) as Partial<VoteRequest>;

    const hasSplitVotes =
      body.votes_a !== undefined || body.votes_b !== undefined;
    const hasLegacyVote =
      body.voted_country !== undefined && body.vote_count !== undefined;

    if (!body.match_id || (!hasSplitVotes && !hasLegacyVote)) {
      return NextResponse.json(
        {
          error:
            "Missing required fields: match_id and votes_a/votes_b (or voted_country & vote_count).",
        },
        { status: 400 }
      );
    }

    const clientIp = extractClientIp(req);
    const ipHash = hashIp(clientIp);
    const matchId = String(body.match_id);

    // 1. Verify Cloudflare Turnstile token on first submission for this IP + match.
    // If this IP already passed Turnstile for this match and is submitting a follow-up
    // partial batch within their 100-vote budget, allow it if a new token isn't ready yet.
    const alreadyVerified = await hasVerifiedIpForMatch(matchId, ipHash);
    if (!alreadyVerified || body.turnstile_token) {
      const turnstile = await verifyTurnstileToken(
        body.turnstile_token,
        clientIp
      );
      if (!turnstile.success && !alreadyVerified) {
        return NextResponse.json(
          { error: turnstile.error || "Bot verification failed." },
          { status: 403 }
        );
      }
    }

    // 2. Enforce 100-vote per-match IP cap in Redis / store
    const result = await castVotes({
      matchId,
      votesA: body.votes_a !== undefined ? Number(body.votes_a) : undefined,
      votesB: body.votes_b !== undefined ? Number(body.votes_b) : undefined,
      votedCountry: body.voted_country
        ? String(body.voted_country)
        : undefined,
      voteCount:
        body.vote_count !== undefined ? Number(body.vote_count) : undefined,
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
