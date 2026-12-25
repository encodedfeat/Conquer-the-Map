import { NextResponse } from "next/server";
import { IS_PAUSED } from "@/lib/maintenance";
import { getMapPayload } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (IS_PAUSED) {
    return NextResponse.json({ paused: true }, { status: 503 });
  }
  try {
    const payload = await getMapPayload();
    return NextResponse.json(payload, {
      status: 200,
      headers: {
        // World map territory ownership only changes once per day at 00:00 UTC
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load world map.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
