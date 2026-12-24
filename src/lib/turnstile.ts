export interface TurnstileVerificationResult {
  success: boolean;
  error?: string;
}

export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp?: string
): Promise<TurnstileVerificationResult> {
  const secret = (process.env.TURNSTILE_SECRET_KEY ?? "")
    .trim()
    .replace(/^["'\s]+|["'\s]+$/g, "");

  // Allow local development / demo mode when Turnstile is not configured
  if (!secret) {
    return { success: true };
  }

  if (!token) {
    return { success: false, error: "Missing Turnstile verification token." };
  }

  try {
    const formData = new URLSearchParams();
    formData.append("secret", secret);
    formData.append("response", token);
    if (remoteIp) {
      formData.append("remoteip", remoteIp);
    }

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      }
    );

    if (!res.ok) {
      return { success: false, error: "Turnstile verification service error." };
    }

    const data = (await res.json()) as {
      success: boolean;
      "error-codes"?: string[];
    };

    if (!data.success) {
      return {
        success: false,
        error: `Turnstile check failed (${(data["error-codes"] ?? []).join(", ") || "invalid token"}).`,
      };
    }

    return { success: true };
  } catch {
    return { success: false, error: "Unable to reach Turnstile verification." };
  }
}
