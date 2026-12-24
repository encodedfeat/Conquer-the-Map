import fs from "node:fs";
import ts from "typescript";
import { createClient } from "@supabase/supabase-js";
import { Redis } from "@upstash/redis";

// Load .env.local
if (fs.existsSync(".env.local")) {
  const lines = fs.readFileSync(".env.local", "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed
      .slice(eqIdx + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

const src = fs.readFileSync("src/data/countries.ts", "utf8");
const transpiled = ts.transpileModule(src, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
}).outputText;

const mod = { exports: {} };
new Function("exports", "module", transpiled)(mod.exports, mod);
const { buildInitialTournamentState } = mod.exports;
const { countries, matches, dailyHistory } = buildInitialTournamentState();

async function main() {
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  console.log("🧹 Clearing old seeded matches and daily_history in Supabase...");
  const { error: delMatchesErr } = await supabase
    .from("matches")
    .delete()
    .neq("id", "__never__");
  if (delMatchesErr) throw new Error(delMatchesErr.message);

  const { error: delHistoryErr } = await supabase
    .from("daily_history")
    .delete()
    .gte("day_number", 0);
  if (delHistoryErr) throw new Error(delHistoryErr.message);

  console.log(`🌍 Resetting all ${countries.length} countries to alive & sovereign...`);
  const countryRows = countries.map((c) => ({
    id: c.id,
    name: c.name,
    flag_emoji: c.flag_emoji,
    current_owner: c.id,
    status: "alive",
    color: c.color,
  }));
  const { error: upsertCountriesErr } = await supabase
    .from("countries")
    .upsert(countryRows, { onConflict: "id" });
  if (upsertCountriesErr) throw new Error(upsertCountriesErr.message);

  console.log(`⚔️  Inserting ${matches.length} Phase 1 matches (Days 1..14)...`);
  const { error: insertMatchesErr } = await supabase
    .from("matches")
    .insert(matches);
  if (insertMatchesErr) throw new Error(insertMatchesErr.message);

  console.log("🗺️  Inserting Day 0 Phase 1 launch baseline snapshot...");
  const { error: insertHistoryErr } = await supabase
    .from("daily_history")
    .insert(dailyHistory);
  if (insertHistoryErr) throw new Error(insertHistoryErr.message);

  // Clear ALL test match votes, IP budgets, and test presence counters in Upstash Redis
  if (
    process.env.UPSTASH_REDIS_REST_URL &&
    process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    const redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });
    const allKeys = await redis.keys("*");
    const keysToDelete = allKeys.filter(
      (k) =>
        k.startsWith("match:") ||
        k.startsWith("budget:") ||
        k.startsWith("presence:")
    );
    if (keysToDelete.length > 0) {
      await redis.del(...keysToDelete);
    }
    await redis.set("presence:total_visitors", 0);
    console.log(
      `🧹 Cleared ${keysToDelete.length} test keys from Upstash Redis (votes, budgets, presence).`
    );
  }

  console.log("\n🎉 Live database is now reset to Phase 1 — Day 1 Launch!");
}

main().catch((err) => {
  console.error("❌ Reset failed:", err.message || err);
  process.exit(1);
});
