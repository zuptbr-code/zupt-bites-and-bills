// Polimento 64: whether the store of the bag refuses orders from this account (it blocked it).
import { useEffect, useState } from "react";

import { storeRefusesMeDb } from "@/lib/bloqueio-db";

export function useStoreRefuses(slug: string | null, signedIn: boolean) {
  const [refuses, setRefuses] = useState<{ slug: string; refuses: boolean } | null>(null);
  useEffect(() => {
    if (!slug || !signedIn) return;
    let live = true;
    void storeRefusesMeDb(slug).then((answer) => live && setRefuses({ slug, refuses: answer }));
    return () => {
      live = false;
    };
  }, [slug, signedIn]);
  return Boolean(slug && signedIn && refuses?.slug === slug && refuses.refuses);
}
