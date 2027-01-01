// Etapa 115 (docs/plano-so-pelo-link.md): o modo da loja on this device. The rules are in
// `src/lib/modo-da-loja.ts`; the screens only ask `useStoreMode()` for the store of the mode.
import { Navigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useSyncExternalStore } from "react";

import { useApp } from "@/components/AppProvider";
import { useStoreCityOpen } from "@/components/useCityStores";
import { getStore } from "@/lib/catalog";
import {
  STORE_MODE_KEY,
  activeStoreMode,
  modeAfterOpening,
  onFirstPage,
  pagePath,
  readStoreMode,
  storeModeEnds,
  storeModeStore,
} from "@/lib/modo-da-loja";
import type { Store } from "@/lib/sample-data";

let saved: string | null | undefined;
const listeners = new Set<() => void>();

function current(): string | null {
  if (saved !== undefined) return saved;
  try {
    saved = readStoreMode(localStorage.getItem(STORE_MODE_KEY));
  } catch {
    saved = null;
  }
  return saved;
}

function keep(next: string | null) {
  if (next === current()) return;
  saved = next;
  try {
    if (next === null) localStorage.removeItem(STORE_MODE_KEY);
    else localStorage.setItem(STORE_MODE_KEY, next);
  } catch {
    // Without the storage the mode lasts until the page is reloaded.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

if (typeof window !== "undefined") {
  // Another tab of the app started or ended the mode.
  window.addEventListener("storage", (event) => {
    if (event.key !== STORE_MODE_KEY) return;
    saved = undefined;
    for (const listener of listeners) listener();
  });
}

/** The store saved on this device, whether it still counts or not. */
function useSavedMode() {
  return useSyncExternalStore(subscribe, current, () => null);
}

// The first page of this visit: a store page here means its link (or its QR code) was opened.
const firstPage = typeof window === "undefined" ? null : window.location.pathname;
let leftFirstPage = false;

/** The store of the store mode while it counts; null in the Zupz normal. */
export function useStoreMode(): string | null {
  const mode = useSavedMode();
  const { catalog } = useApp();
  const cityOpen = useStoreCityOpen(mode === null ? undefined : getStore(mode, catalog));
  return activeStoreMode(mode, catalog, cityOpen);
}

/**
 * Used once, in the frame of the app: notes when the person leaves the first page of the visit,
 * and ends the mode when its store turns the switch off (the catalog is read again every 30 s).
 */
export function StoreModeKeeper() {
  const mode = useSavedMode();
  const { catalog } = useApp();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  useEffect(() => {
    if (firstPage === null || pagePath(pathname) !== pagePath(firstPage)) leftFirstPage = true;
  }, [pathname]);
  useEffect(() => {
    if (storeModeEnds(mode, catalog)) keep(null);
  }, [mode, catalog]);
  return null;
}

/** On the store page (never the preview): opening a store starts, keeps or ends the mode. */
export function useStoreOpened(store: Store, preview: boolean) {
  const { catalog } = useApp();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const makesMode = storeModeStore(store, catalog);
  // Read when the page opens (or its address changes), not when the list of stores changes later:
  // the mode begins only by opening the page of a store that already has the button on (plan,
  // section 4). A store turning it on while its page is open does not begin it (phone test, Q3).
  const makesModeNow = useRef(makesMode);
  useEffect(() => {
    makesModeNow.current = makesMode;
  });
  useEffect(() => {
    if (preview) return;
    const byLink = onFirstPage(firstPage, pathname, leftFirstPage);
    keep(modeAfterOpening(current(), store.slug, byLink && makesModeNow.current));
  }, [store.slug, preview, pathname]);
}

/** The Início and the Buscar in the store mode: straight to the store page, blank meanwhile. */
export function ToStoreModeStore({ slug }: { slug: string }) {
  return (
    <>
      <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />
      <Navigate to="/loja/$slug" params={{ slug }} replace />
    </>
  );
}
