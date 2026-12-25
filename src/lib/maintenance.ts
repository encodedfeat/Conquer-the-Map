/**
 * Single code-only switch to pause/hibernate Conquer the Map.
 *
 * When `IS_PAUSED = true`:
 *  - Homepage renders the "We'll Be Back Soon" screen with 0 Supabase & 0 Redis calls.
 *  - All API routes and /api/cron/conquer exit immediately without touching any database.
 *
 * To relaunch when you're ready:
 *  1. Change `IS_PAUSED` below from `true` to `false`.
 *  2. Restore the cron schedule in `vercel.json`:
 *     { "crons": [{ "path": "/api/cron/conquer", "schedule": "0 0 * * *" }] }
 *  3. Run `node scripts/reset-phase1.mjs` to start fresh on Day 1, then push to GitHub.
 */
export const IS_PAUSED = true;
