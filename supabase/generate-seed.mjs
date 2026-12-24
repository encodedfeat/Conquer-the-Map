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
  "-- Conquer the Map — Phase 1 Official Launch Seed (Fresh Day 1 + 14-Day Schedule)",
  "-- 1. Run supabase/schema.sql first in your Supabase SQL Editor.",
  "-- 2. Run this file (supabase/seed.sql) to reset to a clean Day 1 Phase 1 launch.",
  "-- =============================================================================",
  "",
  "BEGIN;",
  "",
  "-- 1. Clear any prior demo matches and history",
  "DELETE FROM matches;",
  "DELETE FROM daily_history;",
  "",
  `-- 2. Reset all ${countries.length} countries to alive & self-owned`,
  "INSERT INTO countries (id, name, flag_emoji, current_owner, status, color) VALUES",
  countries
    .map(
      (c) =>
        `  (${esc(c.id)}, ${esc(c.name)}, ${esc(c.flag_emoji)}, ${esc(
          c.id
        )}, 'alive', ${esc(c.color)})`
    )
    .join(",\n"),
  "ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, flag_emoji = EXCLUDED.flag_emoji, current_owner = EXCLUDED.id, status = 'alive', color = EXCLUDED.color;",
  "",
  `-- 3. Insert all ${matches.length} Phase 1 matches (Day 1 active, Days 2..14 upcoming)`,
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
  "-- 4. Insert Day 0 Phase 1 Launch baseline snapshot",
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
  `Generated Phase 1 supabase/seed.sql (${countries.length} countries, ${matches.length} matches, ${dailyHistory.length} baseline snapshot)`
);
