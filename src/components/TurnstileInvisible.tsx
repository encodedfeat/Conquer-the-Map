"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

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

export interface TurnstileTokenResult {
  token?: string;
  reason?: "script_blocked" | "cloudflare_error" | "timeout";
  code?: string;
}

export interface TurnstileController {
  getToken: () => Promise<TurnstileTokenResult>;
}

interface TurnstileInvisibleProps {
  controllerRef: React.MutableRefObject<TurnstileController>;
}

export default function TurnstileInvisible({
  controllerRef,
}: TurnstileInvisibleProps) {
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const tokenRef = useRef<string | null>(null);
  const scriptFailedRef = useRef(false);
  const lastErrorCodeRef = useRef<string | undefined>(undefined);
  const resettingRef = useRef(false);
  const pendingResolveRef = useRef<
    ((res: TurnstileTokenResult) => void) | null
  >(null);

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (!siteKey) {
      controllerRef.current = {
        getToken: async () => ({}),
      };
      return;
    }

    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    const triggerReset = () => {
      if (!window.turnstile || !widgetIdRef.current || resettingRef.current) {
        return;
      }
      resettingRef.current = true;
      lastErrorCodeRef.current = undefined;
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        resettingRef.current = false;
      }
    };

    const mountWidget = () => {
      if (
        cancelled ||
        !window.turnstile ||
        !containerRef.current ||
        widgetIdRef.current
      ) {
        return;
      }

      resettingRef.current = true;
      lastErrorCodeRef.current = undefined;
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        appearance: "interaction-only",
        theme: "light",
        execution: "render",
        callback: (token: string) => {
          resettingRef.current = false;
          lastErrorCodeRef.current = undefined;
          if (pendingResolveRef.current) {
            const resolve = pendingResolveRef.current;
            pendingResolveRef.current = null;
            tokenRef.current = null;
            resolve({ token });
            triggerReset();
          } else {
            tokenRef.current = token;
          }
        },
        "expired-callback": () => {
          resettingRef.current = false;
          tokenRef.current = null;
          triggerReset();
        },
        "error-callback": (code?: string) => {
          console.warn("[Turnstile] Verification error:", code);
          resettingRef.current = false;
          tokenRef.current = null;
          lastErrorCodeRef.current = code ? String(code) : "unknown";
          if (pendingResolveRef.current) {
            const resolve = pendingResolveRef.current;
            pendingResolveRef.current = null;
            resolve({
              reason: "cloudflare_error",
              code: lastErrorCodeRef.current,
            });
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
      script.onload = () => {
        scriptFailedRef.current = false;
        mountWidget();
      };
      script.onerror = () => {
        scriptFailedRef.current = true;
        if (pendingResolveRef.current) {
          const resolve = pendingResolveRef.current;
          pendingResolveRef.current = null;
          resolve({ reason: "script_blocked" });
        }
      };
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
          if (tokenRef.current) {
            const readyToken = tokenRef.current;
            tokenRef.current = null;
            resolve({ token: readyToken });
            triggerReset();
            return;
          }

          if (scriptFailedRef.current) {
            resolve({ reason: "script_blocked" });
            return;
          }

          if (!window.turnstile || !widgetIdRef.current) {
            mountWidget();
          } else if (!resettingRef.current) {
            triggerReset();
          }

          pendingResolveRef.current = resolve;

          setTimeout(() => {
            if (pendingResolveRef.current) {
              const r = pendingResolveRef.current;
              pendingResolveRef.current = null;
              if (!window.turnstile) {
                r({ reason: "script_blocked" });
              } else if (lastErrorCodeRef.current) {
                r({
                  reason: "cloudflare_error",
                  code: lastErrorCodeRef.current,
                });
              } else {
                r({ reason: "timeout" });
              }
            }
          }, 10_000);
        }),
    };

    return () => {
      cancelled = true;
      if (pollTimer) clearInterval(pollTimer);
      tokenRef.current = null;
      pendingResolveRef.current = null;
      resettingRef.current = false;
      if (window.turnstile && widgetIdRef.current) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
    };
  }, [mounted, siteKey, controllerRef]);

  if (!mounted || !siteKey) return null;

  return createPortal(
    <div
      ref={containerRef}
      className="fixed bottom-20 left-1/2 z-[100] flex -translate-x-1/2 justify-center drop-shadow-2xl empty:hidden lg:bottom-4"
    />,
    document.body
  );
}
