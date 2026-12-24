import { Redis } from "@upstash/redis";

let cachedRedis: Redis | null = null;

function cleanEnv(value: string | undefined): string {
  return (value ?? "").trim().replace(/^["'\s]+|["'\s]+$/g, "");
}

function isValidHttpUrl(value: string): boolean {
  if (!value || value.includes("your-redis.upstash.io")) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isRedisConfigured(): boolean {
  const url = cleanEnv(process.env.UPSTASH_REDIS_REST_URL);
  const token = cleanEnv(process.env.UPSTASH_REDIS_REST_TOKEN);
  if (!url || !token || token.includes("your-upstash-token")) return false;
  if (!isValidHttpUrl(url)) {
    console.warn(
      `[Redis] Invalid UPSTASH_REDIS_REST_URL — expected https://<name>.upstash.io. Falling back to in-memory mode.`
    );
    return false;
  }
  return true;
}

export function getRedis(): Redis | null {
  if (!isRedisConfigured()) return null;
  if (!cachedRedis) {
    cachedRedis = new Redis({
      url: cleanEnv(process.env.UPSTASH_REDIS_REST_URL),
      token: cleanEnv(process.env.UPSTASH_REDIS_REST_TOKEN),
    });
  }
  return cachedRedis;
}
