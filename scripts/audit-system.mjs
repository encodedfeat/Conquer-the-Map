import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { Redis } from "@upstash/redis";

// Load .env.local exactly like Next.js (without printing secrets)
const rawEnv = fs.existsSync(".env.local")
  ? fs.readFileSync(".env.local", "utf8")
  : "";

const envDiagnostics = {};
for (const line of rawEnv.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eqIdx = trimmed.indexOf("=");
  if (eqIdx <= 0) continue;
  const key = trimmed.slice(0, eqIdx).trim();
  const rawVal = trimmed.slice(eqIdx + 1).trim();
  const cleaned = rawVal.replace(/^["']|["']$/g, "");
  envDiagnostics[key] = {
    present: Boolean(cleaned),
    hadQuotes: rawVal !== cleaned,
    hasInlineComment: /\s#/.test(cleaned),
    hasWhitespace: /\s/.test(cleaned),
    length: cleaned.length,
  };
  if (!process.env[key]) {
    process.env[key] = cleaned;
  }
}

console.log("=== 1. ENV VARS AUDIT (.env.local) ===");
const requiredKeys = [
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
  "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
  "TURNSTILE_SECRET_KEY",
  "IP_SALT",
  "CRON_SECRET",
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_BUY_ME_A_COFFEE_URL",
];
for (const k of requiredKeys) {
  const d = envDiagnostics[k];
  if (!d || !d.present) {
    console.log(`  ❌ ${k}: MISSING`);
  } else {
    const flags = [];
    if (d.hadQuotes) flags.push("quoted");
    if (d.hasInlineComment) flags.push("⚠️ INLINE_COMMENT");
    if (d.hasWhitespace) flags.push("⚠️ CONTAINS_WHITESPACE");
    console.log(
      `  ✅ ${k}: set (len=${d.length}${flags.length ? ", " + flags.join(", ") : ""})`
    );
  }
}

async function auditSupabase() {
  console.log("\n=== 2. SUPABASE POSTGRESQL AUDIT ===");
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  const [cRes, mRes, hRes] = await Promise.all([
    supabase.from("countries").select("id, status, current_owner"),
    supabase.from("matches").select("*").order("day_number", { ascending: true }),
    supabase.from("daily_history").select("day_number, summary_text"),
  ]);

  if (cRes.error) console.log("  ❌ countries error:", cRes.error.message);
  if (mRes.error) console.log("  ❌ matches error:", mRes.error.message);
  if (hRes.error) console.log("  ❌ daily_history error:", hRes.error.message);

  const countries = cRes.data ?? [];
  const matches = mRes.data ?? [];
  const history = hRes.data ?? [];

  console.log(
    `  ✅ countries: ${countries.length} total (${countries.filter((c) => c.status === "alive").length} alive)`
  );
  console.log(
    `  ✅ matches: ${matches.length} total (active=${matches.filter((m) => m.status === "active").length}, upcoming=${matches.filter((m) => m.status === "upcoming").length}, ended=${matches.filter((m) => m.status === "ended").length})`
  );
  console.log(`  ✅ daily_history: ${history.length} snapshots`);

  const active = matches.filter((m) => m.status === "active");
  console.log("  📊 Active matches in Supabase:");
  for (const m of active) {
    console.log(
      `     - ${m.id} (Day ${m.day_number}, date=${m.scheduled_date}, featured=${m.is_featured}): ${m.country_a}=${m.votes_a} vs ${m.country_b}=${m.votes_b}`
    );
  }

  return active;
}

async function auditRedis(activeMatches) {
  console.log("\n=== 3. UPSTASH REDIS AUDIT ===");
  const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });

  const pong = await redis.ping();
  console.log(`  ✅ PING -> ${pong}`);

  const allKeys = await redis.keys("*");
  console.log(`  ✅ Total Redis keys: ${allKeys.length}`);
  console.log("  🔑 Keys:", allKeys.join(", "));

  // Test pipelined hgetall (exact same code path as fetchAllActiveRedisScores)
  const pipeline = redis.pipeline();
  for (const m of activeMatches) {
    pipeline.hgetall(`match:${m.id}`);
  }
  const pipeResults = await pipeline.exec();

  console.log("  📊 Active match hashes in Upstash Redis (via pipeline.hgetall):");
  activeMatches.forEach((m, i) => {
    console.log(`     - match:${m.id}:`, JSON.stringify(pipeResults[i]));
  });

  // Check presence keys
  const [onlineCount, uniqueCount, totalCount] = await Promise.all([
    redis.zcard("presence:online"),
    redis.pfcount("presence:unique_visitors"),
    redis.get("presence:total_visitors"),
  ]);
  console.log(
    `  👥 Presence in Redis: online(raw zcard)=${onlineCount}, unique_visitors=${uniqueCount}, total_visitors=${totalCount}`
  );

  // Check budget keys
  const budgetKeys = allKeys.filter((k) => k.startsWith("budget:"));
  console.log(`  🛡️  Active IP budget keys: ${budgetKeys.length}`);
  for (const bk of budgetKeys.slice(0, 10)) {
    const [val, ttl] = await Promise.all([redis.get(bk), redis.ttl(bk)]);
    console.log(`     - ${bk.slice(0, 32)}...: used=${val}/100, ttl=${ttl}s`);
  }
}

async function main() {
  const active = await auditSupabase();
  await auditRedis(active);
  console.log("\n=== AUDIT COMPLETE ===");
}

main().catch((err) => {
  console.error("❌ Audit crashed:", err.message || err);
  process.exit(1);
});
