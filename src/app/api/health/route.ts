import { NextResponse } from "next/server";
import { getRedis, isRedisConfigured } from "@/lib/redis";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabaseConfigured = isSupabaseConfigured();
  const redisConfigured = isRedisConfigured();

  let supabaseConnected = false;
  let supabaseError: string | null = null;
  let activeMatchesCount = 0;

  if (supabaseConfigured) {
    try {
      const supabase = getSupabaseAdmin()!;
      const { data, error } = await supabase
        .from("matches")
        .select("id")
        .eq("status", "active");
      if (error) {
        supabaseError = error.message;
      } else {
        supabaseConnected = true;
        activeMatchesCount = data?.length ?? 0;
      }
    } catch (err) {
      supabaseError = err instanceof Error ? err.message : "Connection failed";
    }
  }

  let redisConnected = false;
  let redisError: string | null = null;
  let redisPing: string | null = null;

  if (redisConfigured) {
    try {
      const redis = getRedis()!;
      redisPing = await redis.ping();
      redisConnected = redisPing === "PONG";
    } catch (err) {
      redisError = err instanceof Error ? err.message : "Connection failed";
    }
  }

  const ok = supabaseConnected && redisConnected;

  return NextResponse.json(
    {
      ok,
      supabase: {
        configured: supabaseConfigured,
        connected: supabaseConnected,
        active_matches: activeMatchesCount,
        ...(supabaseError ? { error: supabaseError } : {}),
      },
      redis: {
        configured: redisConfigured,
        connected: redisConnected,
        ...(redisPing ? { ping: redisPing } : {}),
        ...(redisError ? { error: redisError } : {}),
      },
      turnstile: {
        site_key_set: Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim()),
        secret_key_set: Boolean(process.env.TURNSTILE_SECRET_KEY?.trim()),
      },
      security: {
        ip_salt_set: Boolean(process.env.IP_SALT?.trim()),
        cron_secret_set: Boolean(process.env.CRON_SECRET?.trim()),
      },
    },
    {
      status: ok ? 200 : 503,
      headers: { "Cache-Control": "no-store" },
    }
  );
}
