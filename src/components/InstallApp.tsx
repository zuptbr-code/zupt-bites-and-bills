import { useRouterState } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { InstallBanner } from "@/components/InstallBanner";
import { InstallContext, type InstallPrompt } from "@/hooks/use-install-app";

// O Zupt instalável (fonte da verdade, seção 8, Etapa 8).

function openedFromIcon() {
  return ["fullscreen", "standalone", "minimal-ui"].some(
    (mode) => window.matchMedia(`(display-mode: ${mode})`).matches,
  );
}

export function InstallProvider({ children }: { children: ReactNode }) {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  // The courier app installs on its own (Etapa 26): an install offered for one app is never
  // used for the other.
  const courier = useRouterState({
    select: (state) => state.location.pathname.startsWith("/entregador"),
  });
  useEffect(() => setPrompt(null), [courier]);

  useEffect(() => {
    setInstalled(openedFromIcon() || (navigator as { standalone?: boolean }).standalone === true);
    navigator.serviceWorker?.register("/sw.js").catch(() => {
      // Without the service worker the site still works; it just cannot be installed.
    });
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const onInstalled = () => setPrompt(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!prompt) return false;
    await prompt.prompt();
    await prompt.userChoice.catch(() => null);
    setPrompt(null);
    return true;
  }, [prompt]);

  return (
    <InstallContext.Provider value={{ installed, install }}>
      {children}
      <InstallBanner installed={installed} install={install} />
    </InstallContext.Provider>
  );
}
