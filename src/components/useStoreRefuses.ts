// Polimento 64: whether the store of the bag refuses orders from this account (it blocked it);
// from Polimento 65, also who: "loja" (only this store) or "zupt" (every store). Null: free.
import { useEffect, useState } from "react";

import type { BlockScope } from "@/lib/bloqueio";
import { storeRefusesMeDb } from "@/lib/bloqueio-db";

export function useStoreRefuses(slug: string | null, signedIn: boolean) {
  const [refuses, setRefuses] = useState<{ slug: string; refuses: BlockScope | null } | null>(null);
  useEffect(() => {
    if (!slug || !signedIn) return;
    let live = true;
    void storeRefusesMeDb(slug).then((answer) => live && setRefuses({ slug, refuses: answer }));
    return () => {
      live = false;
    };
  }, [slug, signedIn]);
  return slug && signedIn && refuses?.slug === slug ? refuses.refuses : null;
}
