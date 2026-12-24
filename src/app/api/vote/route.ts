import { NextRequest, NextResponse } from "next/server";
import { extractClientIp, hashIp } from "@/lib/ip";
import { castVotes, VoteError } from "@/lib/store";
import { verifyTurnstileToken } from "@/lib/turnstile";
import type { VoteRequest } from "@/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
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
