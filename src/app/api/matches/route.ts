import { NextRequest, NextResponse } from "next/server";
import { IS_PAUSED } from "@/lib/maintenance";
import { getLiveActiveScores, getMatchesPayload } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (IS_PAUSED) {
    return NextResponse.json({ paused: true }, { status: 503 });
  }
  try {
    // Lightweight mode (?live=1): returns only active match vote totals (~200 bytes)
    if (req.nextUrl.searchParams.get("live") === "1") {
      const scores = await getLiveActiveScores();
      return NextResponse.json(
        { scores },
        {
          status: 200,
          headers: {
            "Cache-Control": "public, s-maxage=5, stale-while-revalidate=10",
          },
        }
      );
    }

    const payload = await getMatchesPayload();
    return NextResponse.json(payload, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=5, stale-while-revalidate=10",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load matches.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
