"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          size?: "invisible" | "compact" | "normal" | "flexible";
          appearance?: "always" | "execute" | "interaction-only";
          theme?: "light" | "dark" | "auto";
          execution?: "execute" | "render";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: (errorCode?: string) => void;
        }
      ) => string;
      execute: (widgetId: string) => void;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

export interface TurnstileController {
  getToken: () => Promise<string | undefined>;
}

interface TurnstileInvisibleProps {
  controllerRef: React.MutableRefObject<TurnstileController>;
}

export default function TurnstileInvisible({
  controllerRef,
}: TurnstileInvisibleProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const tokenRef = useRef<string | null>(null);
  const pendingResolveRef = useRef<((token: string | undefined) => void) | null>(
    null
  );

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();

  useEffect(() => {
    if (!siteKey) {
      controllerRef.current = {
        getToken: async () => undefined,
      };
      return;
    }

    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    const mountWidget = () => {
      if (
        cancelled ||
        !window.turnstile ||
        !containerRef.current ||
        widgetIdRef.current
      ) {
        return;
      }

      // Managed widget in render + interaction-only mode:
      // Verifies silently while the user taps so the token is ready on submit,
      // and only renders visibly if Cloudflare requires an interactive check.
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        appearance: "interaction-only",
        theme: "light",
        execution: "render",
        callback: (token: string) => {
          tokenRef.current = token;
          if (pendingResolveRef.current) {
            const resolve = pendingResolveRef.current;
            pendingResolveRef.current = null;
            tokenRef.current = null;
            resolve(token);
            // Prepare a fresh token for any subsequent submit
            setTimeout(() => {
              if (window.turnstile && widgetIdRef.current) {
                try {
                  window.turnstile.reset(widgetIdRef.current);
                } catch {
                  // ignore
                }
              }
            }, 300);
          }
        },
        "expired-callback": () => {
          tokenRef.current = null;
          if (window.turnstile && widgetIdRef.current) {
            try {
              window.turnstile.reset(widgetIdRef.current);
            } catch {
              // ignore
            }
          }
        },
        "error-callback": (code?: string) => {
          console.warn("[Turnstile] Verification error:", code);
          tokenRef.current = null;
          if (pendingResolveRef.current) {
            const resolve = pendingResolveRef.current;
            pendingResolveRef.current = null;
            resolve(undefined);
          }
        },
      });
    };

    if (!document.getElementById("cf-turnstile-script")) {
      const script = document.createElement("script");
      script.id = "cf-turnstile-script";
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = mountWidget;
      document.head.appendChild(script);
    }

    if (window.turnstile) {
      mountWidget();
    } else {
      pollTimer = setInterval(() => {
        if (window.turnstile) {
          if (pollTimer) clearInterval(pollTimer);
          mountWidget();
        }
      }, 100);
    }

    controllerRef.current = {
      getToken: () =>
        new Promise((resolve) => {
          // Fast path: token already verified while user was tapping!
          if (tokenRef.current) {
            const readyToken = tokenRef.current;
            tokenRef.current = null;
            resolve(readyToken);
            if (window.turnstile && widgetIdRef.current) {
              setTimeout(() => {
                if (window.turnstile && widgetIdRef.current) {
                  try {
                    window.turnstile.reset(widgetIdRef.current);
                  } catch {
                    // ignore
                  }
                }
              }, 300);
            }
            return;
          }

          if (!window.turnstile || !widgetIdRef.current) {
            mountWidget();
          }

          pendingResolveRef.current = resolve;

          // Timeout failsafe (12s to allow interactive Managed challenge if shown)
          setTimeout(() => {
            if (pendingResolveRef.current) {
              const r = pendingResolveRef.current;
              pendingResolveRef.current = null;
              r(undefined);
            }
          }, 12_000);
        }),
    };

    return () => {
      cancelled = true;
      if (pollTimer) clearInterval(pollTimer);
      tokenRef.current = null;
      pendingResolveRef.current = null;
      if (window.turnstile && widgetIdRef.current) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, controllerRef]);

  return (
    <div ref={containerRef} className="flex justify-center empty:hidden" />
  );
}
