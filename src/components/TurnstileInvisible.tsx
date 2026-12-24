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

export interface TurnstileController {
  getToken: () => Promise<string | undefined>;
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
  const resettingRef = useRef(false);
  const pendingResolveRef = useRef<((token: string | undefined) => void) | null>(
    null
  );

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (!siteKey) {
      controllerRef.current = {
        getToken: async () => undefined,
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
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        appearance: "interaction-only",
        theme: "light",
        execution: "render",
        callback: (token: string) => {
          resettingRef.current = false;
          if (pendingResolveRef.current) {
            const resolve = pendingResolveRef.current;
            pendingResolveRef.current = null;
            tokenRef.current = null;
            resolve(token);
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
          if (tokenRef.current) {
            const readyToken = tokenRef.current;
            tokenRef.current = null;
            resolve(readyToken);
            triggerReset();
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
              r(undefined);
            }
          }, 3_500);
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
