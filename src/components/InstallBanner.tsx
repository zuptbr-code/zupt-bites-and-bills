import { useRouterState } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect, useState } from "react";

import {
  INSTALL_BANNER_DELAY_MS,
  INSTALL_BANNER_MS,
  INSTALL_BANNER_SEEN,
  installSteps,
  phoneOf,
  shouldInvite,
} from "@/lib/install-banner";

/**
 * The invitation to download the app (pedido do dono, 22/12/2026): in the browser, for 5
 * seconds, the app icon with "Baixar". Tapping it opens the phone's install window; a phone
 * without one gets the steps, and then the invitation waits for the person to close it.
 */
export function InstallBanner({
  installed,
  install,
}: {
  installed: boolean;
  install: () => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  const [steps, setSteps] = useState<string | null>(null);
  const courier = useRouterState({
    select: (state) => state.location.pathname.startsWith("/entregador"),
  });

  useEffect(() => {
    let seen = true;
    try {
      seen = sessionStorage.getItem(INSTALL_BANNER_SEEN) === "1";
    } catch {
      seen = true;
    }
    if (!shouldInvite(installed, seen)) return;
    const show = window.setTimeout(() => {
      try {
        sessionStorage.setItem(INSTALL_BANNER_SEEN, "1");
      } catch {
        // Without the storage the invitation may come back on the next screen; nothing breaks.
      }
      setOpen(true);
    }, INSTALL_BANNER_DELAY_MS);
    return () => window.clearTimeout(show);
  }, [installed]);

  // Five seconds on the screen, unless the person is reading the steps.
  useEffect(() => {
    if (!open || steps) return;
    const hide = window.setTimeout(() => setOpen(false), INSTALL_BANNER_MS);
    return () => window.clearTimeout(hide);
  }, [open, steps]);

  if (!open || installed) return null;
  return (
    <div
      role="dialog"
      aria-label="Baixar o app"
      className="fixed top-[calc(env(safe-area-inset-top)+0.75rem)] left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-[456px] -translate-x-1/2 animate-in rounded-3xl bg-card p-3 shadow-lg duration-200 fade-in slide-in-from-top"
    >
      <div className="flex items-center gap-3">
        <img src="/icon-192.png" alt="" className="size-12 shrink-0 rounded-2xl" />
        <div className="min-w-0 flex-1">
          <p className="text-[15px] leading-tight font-bold">
            {courier ? "Baixe o app do entregador" : "Baixe o app do Zupt"}
          </p>
          <p className="text-sm leading-snug text-muted-foreground">
            {steps ?? "Abre mais rápido, em tela cheia."}
          </p>
        </div>
        {!steps && (
          <button
            type="button"
            onClick={async () => {
              if (await install()) setOpen(false);
              else setSteps(installSteps(phoneOf(navigator.userAgent)));
            }}
            className="h-10 shrink-0 rounded-full bg-primary px-4 text-[15px] font-bold text-primary-foreground"
          >
            Baixar
          </button>
        )}
        <button
          type="button"
          aria-label="Fechar"
          onClick={() => setOpen(false)}
          className="-mr-1 flex size-10 shrink-0 items-center justify-center text-muted-foreground"
        >
          <X className="size-5" />
        </button>
      </div>
    </div>
  );
}
