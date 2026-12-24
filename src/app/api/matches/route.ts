import { NextResponse } from "next/server";
import { getMatchesPayload } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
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
