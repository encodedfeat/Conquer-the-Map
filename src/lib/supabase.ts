import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null = null;

function cleanEnv(value: string | undefined): string {
  return (value ?? "").trim().replace(/^["'\s]+|["'\s]+$/g, "");
}

function isValidHttpUrl(value: string): boolean {
  if (!value || value.includes("your-project.supabase.co")) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isSupabaseConfigured(): boolean {
  const url = cleanEnv(process.env.SUPABASE_URL);
  const key = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !key || key.includes("your-service-role-key")) return false;
  if (!isValidHttpUrl(url)) {
    console.warn(
      `[Supabase] Invalid SUPABASE_URL ("${url.slice(0, 32)}..."). Expected https://<project-ref>.supabase.co — falling back to demo mode.`
    );
    return false;
  }
  return true;
}

export function getSupabaseAdmin(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(
      cleanEnv(process.env.SUPABASE_URL),
      cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY),
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );
  }
  return cachedClient;
}
