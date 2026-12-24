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
          "error-callback"?: () => void;
        }
      ) => string;
      execute: (widgetId: string) => void;
      reset: (widgetId: string) => void;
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
  const pendingResolveRef = useRef<((token: string | undefined) => void) | null>(
    null
  );

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (!siteKey) {
      controllerRef.current = {
        getToken: async () => undefined,
      };
      return;
    }

    const mountWidget = () => {
      if (!window.turnstile || !containerRef.current || widgetIdRef.current) {
        return;
      }
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        appearance: "interaction-only",
        theme: "light",
        execution: "execute",
        callback: (token: string) => {
          pendingResolveRef.current?.(token);
          pendingResolveRef.current = null;
        },
        "error-callback": () => {
          pendingResolveRef.current?.(undefined);
          pendingResolveRef.current = null;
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
    } else {
      mountWidget();
    }

    controllerRef.current = {
      getToken: () =>
        new Promise((resolve) => {
          if (!window.turnstile || !widgetIdRef.current) {
            resolve(undefined);
            return;
          }
          pendingResolveRef.current = resolve;
          try {
            window.turnstile.reset(widgetIdRef.current);
            window.turnstile.execute(widgetIdRef.current);
          } catch {
            pendingResolveRef.current = null;
            resolve(undefined);
          }
          // Failsafe timeout so submit never hangs
          setTimeout(() => {
            if (pendingResolveRef.current) {
              pendingResolveRef.current(undefined);
              pendingResolveRef.current = null;
            }
          }, 6000);
        }),
    };
  }, [siteKey, controllerRef]);

  return (
    <div
      ref={containerRef}
      className="flex justify-center empty:hidden"
    />
  );
}
