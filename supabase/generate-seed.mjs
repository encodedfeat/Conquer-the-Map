import fs from "node:fs";
import ts from "typescript";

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

const esc = (value) => `'${String(value).replace(/'/g, "''")}'`;

const lines = [
  "-- =============================================================================",
  "-- Conquer the Map — Complete Supabase Seed Data (Day 0 through Day 14 + Schedule)",
  "-- 1. Run supabase/schema.sql first in your Supabase SQL Editor.",
  "-- 2. Run this file (supabase/seed.sql) to populate all countries, matches, and history.",
  "-- =============================================================================",
  "",
  "BEGIN;",
  "",
  `-- 1. Insert all ${countries.length} countries (self-owned initially to satisfy FK constraints)`,
  "INSERT INTO countries (id, name, flag_emoji, current_owner, status, color) VALUES",
  countries
    .map(
      (c) =>
        `  (${esc(c.id)}, ${esc(c.name)}, ${esc(c.flag_emoji)}, ${esc(
          c.id
        )}, 'alive', ${esc(c.color)})`
    )
    .join(",\n"),
  "ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, flag_emoji = EXCLUDED.flag_emoji, color = EXCLUDED.color;",
  "",
  "-- 2. Apply Day 1..13 conquest ownership & eliminated statuses",
  ...countries
    .filter((c) => c.current_owner !== c.id || c.status !== "alive")
    .map(
      (c) =>
        `UPDATE countries SET current_owner = ${esc(
          c.current_owner
        )}, status = ${esc(c.status)} WHERE id = ${esc(c.id)};`
    ),
  "",
  `-- 3. Insert all ${matches.length} matches (Days 1..13 ended, Day 14 active, Days 15..16 upcoming)`,
  "INSERT INTO matches (id, day_number, country_a, country_b, is_featured, scheduled_date, status, votes_a, votes_b, winner) VALUES",
  matches
    .map(
      (m) =>
        `  (${esc(m.id)}, ${m.day_number}, ${esc(m.country_a)}, ${esc(
          m.country_b
        )}, ${m.is_featured ? "true" : "false"}, ${esc(
          m.scheduled_date
        )}, ${esc(m.status)}, ${m.votes_a}, ${m.votes_b}, ${
          m.winner ? esc(m.winner) : "NULL"
        })`
    )
    .join(",\n"),
  "ON CONFLICT (id) DO UPDATE SET day_number = EXCLUDED.day_number, status = EXCLUDED.status, votes_a = EXCLUDED.votes_a, votes_b = EXCLUDED.votes_b, winner = EXCLUDED.winner;",
  "",
  `-- 4. Insert Day 0..13 daily_history snapshots (${dailyHistory.length} frames for Replay Timelapse)`,
  "INSERT INTO daily_history (day_number, conquered_map_state, summary_text, created_at) VALUES",
  dailyHistory
    .map(
      (h) =>
        `  (${h.day_number}, ${esc(
          JSON.stringify(h.conquered_map_state)
        )}::jsonb, ${esc(h.summary_text)}, ${esc(h.created_at)}::timestamptz)`
    )
    .join(",\n"),
  "ON CONFLICT (day_number) DO UPDATE SET conquered_map_state = EXCLUDED.conquered_map_state, summary_text = EXCLUDED.summary_text;",
  "",
  "COMMIT;",
  "",
];

fs.writeFileSync("supabase/seed.sql", lines.join("\n"), "utf8");
console.log(
  `Generated supabase/seed.sql (${countries.length} countries, ${matches.length} matches, ${dailyHistory.length} history snapshots, ${fs.statSync("supabase/seed.sql").size} bytes)`
);
