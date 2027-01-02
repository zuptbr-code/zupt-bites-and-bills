// Ajuste do teste no celular (a), pedido do dono em 02/01/2027 (docs/plano-so-pelo-link.md): in the
// store mode, the Início and the Buscar wait with the drawing of the store page, and not with the
// drawing of the Zupz Início (the categories), until the banco answers and they open the store.
import { ScriptOnce } from "@tanstack/react-router";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";

import { StoreSkeleton } from "@/components/StoreSkeleton";
import {
  STORE_MODE_KEY,
  STORE_MODE_SKETCH,
  readStoreMode,
  storeModeSketchScript,
} from "@/lib/modo-da-loja";

// While the screens wait, the store of the mode does not change (only the store page changes it).
const noChanges = () => () => {};

function savedNow(): string | null {
  try {
    return readStoreMode(localStorage.getItem(STORE_MODE_KEY));
  } catch {
    return null;
  }
}

/**
 * `normal` is the drawing of the Zupz normal. On the phone, the store mode saved there picks the
 * drawing. The server does not know it (undefined): its page brings both drawings and the small
 * script that picks one before the page shows (styles.css); once the app runs, only one stays.
 */
export function StoreModeSketch({ normal }: { normal: ReactNode }) {
  const mode = useSyncExternalStore<string | null | undefined>(
    noChanges,
    savedNow,
    () => undefined,
  );
  useEffect(() => {
    if (mode !== undefined) document.documentElement.removeAttribute(STORE_MODE_SKETCH);
  }, [mode]);
  const store = <StoreSkeleton store={undefined} storeMode />;
  if (mode === null) return normal;
  if (mode !== undefined) return store;
  return (
    <>
      <ScriptOnce>{storeModeSketchScript()}</ScriptOnce>
      <div data-esboco-zupz="">{normal}</div>
      <div data-esboco-modo-da-loja="">{store}</div>
    </>
  );
}
