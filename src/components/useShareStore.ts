import { useCallback } from "react";

import { useApp } from "@/components/AppProvider";
import { storeLink } from "@/lib/catalog";
import type { Store } from "@/lib/sample-data";

/**
 * Compartilhar the store link (seção 8, Link da loja): the phone's own share sheet; without
 * it, the link is copied and "Link copiado" shows.
 */
export function useShareStore() {
  const { notify } = useApp();
  return useCallback(
    async (store: Pick<Store, "slug" | "name">) => {
      const link = storeLink(window.location.origin, store.slug);
      if (typeof navigator.share === "function") {
        try {
          await navigator.share({ title: store.name, url: link });
          return;
        } catch (error) {
          // The person closed the share sheet: nothing else to do.
          if (error instanceof DOMException && error.name === "AbortError") return;
        }
      }
      try {
        await navigator.clipboard.writeText(link);
        notify("Link copiado", "Cole o link onde quiser divulgar a sua loja.");
      } catch {
        notify("Não deu para copiar", link);
      }
    },
    [notify],
  );
}
