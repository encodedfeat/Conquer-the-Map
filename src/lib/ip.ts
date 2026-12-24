import crypto from "crypto";
import type { NextRequest } from "next/server";

export function extractClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "127.0.0.1";
}

export function hashIp(ip: string): string {
  const salt = process.env.IP_SALT || "conquer-the-map-local-dev-salt";
  return crypto.createHash("sha256").update(`${ip}${salt}`).digest("hex");
}
