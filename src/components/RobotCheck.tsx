import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import {
  ROBOT_CHECK,
  ROBOT_NOT_LOADED,
  ROBOT_WAIT_MS,
  robotBoxSize,
  robotHostOn,
  robotScriptUrl,
  type RobotCheckSetting,
  type RobotProvider,
  type RobotToken,
} from "@/lib/robots";

/** What Cloudflare Turnstile and hCaptcha have in common on the page. */
type RobotApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string | number;
  reset: (id?: string | number) => void;
  remove: (id?: string | number) => void;
};

function apiOf(provider: RobotProvider): RobotApi | undefined {
  const page = window as unknown as { turnstile?: RobotApi; hcaptcha?: RobotApi };
  return provider === "turnstile" ? page.turnstile : page.hcaptcha;
}

const loading = new Map<RobotProvider, Promise<RobotApi>>();

/** Loads the provider's script once for the whole app. */
function loadRobotApi(provider: RobotProvider): Promise<RobotApi> {
  const ready = apiOf(provider);
  if (ready) return Promise.resolve(ready);
  const going = loading.get(provider);
  if (going) return going;
  const next = new Promise<RobotApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = robotScriptUrl(provider);
    script.async = true;
    script.defer = true;
    script.onload = () => {
      const api = apiOf(provider);
      if (api) resolve(api);
      else reject(new Error("robot check"));
    };
    script.onerror = () => {
      loading.delete(provider);
      script.remove();
      reject(new Error("robot check"));
    };
    document.head.appendChild(script);
  });
  loading.set(provider, next);
  return next;
}

export type RobotCheck = {
  /** The box, to put above the main button; null while the protection is off. */
  box: ReactNode;
  /** True when the box is on and not confirmed yet. */
  missing: boolean;
  /** What the sign-in sends to the Supabase; undefined while the protection is off. */
  token: RobotToken | undefined;
  /** After each try: the token was used, so the box checks again. */
  done: () => void;
};

/**
 * Etapa 57: the box "Não sou um robô" (Cloudflare Turnstile or hCaptcha). Off and invisible
 * until the owner creates the key (`ROBOT_CHECK` in `src/lib/robots.ts`): then nothing changes
 * on the screen, and nothing more is sent to the Supabase.
 */
export function useRobotCheck(setting: RobotCheckSetting | null = ROBOT_CHECK): RobotCheck {
  // The address is known only in the browser: the box turns on after the screen opens.
  const [hostname, setHostname] = useState<string | null>(null);
  useEffect(() => setHostname(window.location.hostname), []);
  const on = hostname !== null && robotHostOn(setting, hostname);
  const provider = setting?.provider ?? "turnstile";
  const siteKey = setting?.siteKey ?? "";
  const container = useRef<HTMLDivElement | null>(null);
  const widget = useRef<{ api: RobotApi; id: string | number } | null>(null);
  const fresh = useRef<string | null>(null);
  const waiting = useRef<((token: string | undefined) => void)[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  const [notLoaded, setNotLoaded] = useState(false);

  const keep = useCallback((token: string | null) => {
    const waiter = token ? waiting.current.shift() : undefined;
    if (waiter && token) {
      // A try is waiting for this token: it goes straight to the try.
      waiter(token);
      return;
    }
    fresh.current = token;
    setConfirmed(token !== null);
  }, []);

  useEffect(() => {
    if (!on) return;
    let gone = false;
    loadRobotApi(provider).then(
      (api) => {
        const place = container.current;
        if (gone || !place) return;
        const id = api.render(place, {
          sitekey: siteKey,
          theme: "light",
          size: robotBoxSize(provider, place.clientWidth || 320),
          ...(provider === "turnstile" ? { language: "pt-br" } : {}),
          callback: (token: string) => keep(token),
          "expired-callback": () => keep(null),
          "error-callback": () => keep(null),
        });
        widget.current = { api, id };
      },
      () => {
        if (!gone) setNotLoaded(true);
      },
    );
    return () => {
      gone = true;
      const current = widget.current;
      widget.current = null;
      if (current) current.api.remove(current.id);
      waiting.current.splice(0).forEach((waiter) => waiter(undefined));
    };
  }, [on, provider, siteKey, keep]);

  const token = useCallback<RobotToken>(async () => {
    const ready = fresh.current;
    if (ready) {
      fresh.current = null;
      setConfirmed(false);
      return ready;
    }
    // The last token was already used: the box checks again (on most phones without a tap).
    const current = widget.current;
    if (!current) return undefined;
    current.api.reset(current.id);
    return new Promise<string | undefined>((resolve) => {
      const waiter = (value: string | undefined) => {
        clearTimeout(timer);
        resolve(value);
      };
      const timer = setTimeout(() => {
        waiting.current = waiting.current.filter((one) => one !== waiter);
        resolve(undefined);
      }, ROBOT_WAIT_MS);
      waiting.current.push(waiter);
    });
  }, []);

  const done = useCallback(() => {
    fresh.current = null;
    setConfirmed(false);
    const current = widget.current;
    if (current) current.api.reset(current.id);
  }, []);

  return useMemo(
    () =>
      on
        ? {
            box: (
              <div>
                <div ref={container} className="flex min-h-[65px] w-full justify-center" />
                {notLoaded && (
                  <p
                    role="alert"
                    className="mt-1.5 text-sm font-semibold text-secondary-foreground"
                  >
                    {ROBOT_NOT_LOADED}
                  </p>
                )}
              </div>
            ),
            missing: !confirmed,
            token,
            done,
          }
        : { box: null, missing: false, token: undefined, done: () => {} },
    [on, confirmed, notLoaded, token, done],
  );
}
