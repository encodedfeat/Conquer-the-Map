import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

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

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (
  !url ||
  !serviceKey ||
  url.includes("your-project.supabase.co") ||
  serviceKey.includes("your-service-role-key")
) {
  console.error(
    "❌ Missing or placeholder SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in .env.local"
  );
  console.error(
    "   Create a project at https://supabase.com/dashboard -> Settings -> API and paste Project URL + service_role key into .env.local."
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function main() {
  console.log("🔌 Connecting to Supabase PostgreSQL...");

  const [countriesRes, matchesRes, historyRes] = await Promise.all([
    supabase.from("countries").select("id, status"),
    supabase.from("matches").select("id, day_number, status"),
    supabase.from("daily_history").select("day_number"),
  ]);

  if (countriesRes.error) {
    throw new Error(
      `countries table check failed: ${countriesRes.error.message} (Did you run supabase/schema.sql?)`
    );
  }
  if (matchesRes.error) {
    throw new Error(
      `matches table check failed: ${matchesRes.error.message}`
    );
  }
  if (historyRes.error) {
    throw new Error(
      `daily_history table check failed: ${historyRes.error.message}`
    );
  }

  const countries = countriesRes.data ?? [];
  const matches = matchesRes.data ?? [];
  const history = historyRes.data ?? [];

  const alive = countries.filter((c) => c.status === "alive").length;
  const active = matches.filter((m) => m.status === "active").length;
  const ended = matches.filter((m) => m.status === "ended").length;
  const upcoming = matches.filter((m) => m.status === "upcoming").length;

  console.log(
    `✅ countries:     ${countries.length} total (${alive} alive empires, ${
      countries.length - alive
    } conquered)`
  );
  console.log(
    `✅ matches:       ${matches.length} total (${ended} ended, ${active} active, ${upcoming} upcoming)`
  );
  console.log(`✅ daily_history: ${history.length} timelapse snapshots`);

  if (countries.length === 0 || matches.length === 0) {
    console.warn(
      "\n⚠️  Tables exist but are empty! Run supabase/seed.sql in your Supabase SQL Editor to seed Day 0..14 data."
    );
    process.exit(1);
  }

  console.log(
    "\n🎉 Supabase PostgreSQL is connected, seeded, and ready for Conquer the Map!"
  );
}

main().catch((err) => {
  console.error("❌ Supabase verification failed:", err.message || err);
  process.exit(1);
});
