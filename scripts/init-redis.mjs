import fs from "node:fs";
import { Redis } from "@upstash/redis";

// Load .env.local if present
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
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

if (!url || !token || url.includes("your-redis.upstash.io")) {
  console.error(
    "❌ Missing or placeholder UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN in .env.local"
  );
  console.error(
    "   Create a free Redis database at https://console.upstash.com and paste the REST URL & REST TOKEN into .env.local."
  );
  process.exit(1);
}

const redis = new Redis({ url, token });

async function main() {
  console.log("🔌 Connecting to Upstash Redis...");
  const pong = await redis.ping();
  console.log(`✅ PING -> ${pong}`);

  // Smoke test write + expire + read + delete
  await redis.set("health:init_test", "ok", { ex: 15 });
  const val = await redis.get("health:init_test");
  await redis.del("health:init_test");
  if (val !== "ok") {
    throw new Error("Read/write verification failed.");
  }
  console.log("✅ Read/Write/TTL verified");

  // Initialize presence counter if not set
  await redis.setnx("presence:total_visitors", 0);
  const totalVisitors = await redis.get("presence:total_visitors");
  console.log(`✅ presence:total_visitors initialized (${totalVisitors})`);

  console.log(
    "\n🎉 Upstash Redis is initialized and ready for Conquer the Map!"
  );
  console.log("Keys managed automatically by the app:");
  console.log("  • budget:{match_id}:{ip_hash}  -> 100-vote per-IP cap (25h TTL)");
  console.log("  • match:{match_id}             -> live vote hash (HINCRBY)");
  console.log("  • presence:online              -> 2-min active sessions ZSET");
  console.log("  • presence:unique_visitors     -> unique visitor HyperLogLog");
  console.log("  • presence:total_visitors      -> total visit counter");
}

main().catch((err) => {
  console.error("❌ Redis initialization failed:", err.message || err);
  process.exit(1);
});
