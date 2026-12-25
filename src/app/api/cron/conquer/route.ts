import { NextRequest, NextResponse } from "next/server";
import { IS_PAUSED } from "@/lib/maintenance";
import { runMidnightConquestRollover } from "@/lib/store";

export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    // Allow local dev testing if CRON_SECRET is not set
    return process.env.NODE_ENV !== "production";
  }
  const authHeader = req.headers.get("authorization");
  return authHeader === `Bearer ${secret}`;
}

async function handleConquer(req: NextRequest) {
  if (IS_PAUSED) {
    return NextResponse.json({ ok: true, paused: true }, { status: 200 });
  }
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runMidnightConquestRollover();
    return NextResponse.json(
      {
        ok: true,
        ...result,
      },
      { status: 200 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Midnight conquest rollover failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  return handleConquer(req);
}

// Vercel Cron Jobs invoke endpoints via GET with Authorization: Bearer $CRON_SECRET
export async function GET(req: NextRequest) {
  return handleConquer(req);
}
