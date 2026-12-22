import { useNavigate, useRouterState } from "@tanstack/react-router";
import { PartyPopper } from "lucide-react";
import { useEffect, useState } from "react";

import { appDialogClass, appMainButtonClass, useApp } from "@/components/AppProvider";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { storesOfAccount } from "@/lib/account";
import { itemsOfStore } from "@/lib/catalog";
import { celebratedKey, celebrationText, readSeen, storeToCelebrate } from "@/lib/loja-aprovada";

/**
 * "Parabéns, sua loja foi aprovada!" (pedido do dono, 22/12/2026): in the Painel da loja, once
 * per store on each device, right after the dono approves it.
 */
export function StoreApproved() {
  const { ready, storeSignedIn, storeProfile, catalog } = useApp();
  const navigate = useNavigate();
  const inPanel = useRouterState({
    select: (state) => state.location.pathname.startsWith("/painel"),
  });
  const [seen, setSeen] = useState<string[] | null>(null);
  useEffect(() => {
    try {
      setSeen(readSeen(localStorage.getItem(celebratedKey())));
    } catch {
      setSeen([]);
    }
  }, []);

  const store =
    ready && storeSignedIn && inPanel && seen
      ? storeToCelebrate(storesOfAccount(catalog, storeProfile.email), seen)
      : undefined;
  if (!store || !seen) return null;
  const itemCount = itemsOfStore(store.slug, catalog).length;

  const close = () => {
    const next = [...seen, store.slug];
    setSeen(next);
    try {
      localStorage.setItem(celebratedKey(), JSON.stringify(next));
    } catch {
      // Without the storage the congratulations may show again; nothing breaks.
    }
  };

  return (
    <AlertDialog open onOpenChange={(open) => !open && close()}>
      <AlertDialogContent className={`${appDialogClass} overflow-hidden text-center`}>
        <div className="mx-auto flex size-24 animate-in items-center justify-center rounded-full bg-tint-mint duration-500 zoom-in-50">
          <PartyPopper className="size-12 text-brand" strokeWidth={1.75} />
        </div>
        <AlertDialogHeader className="space-y-2 text-center sm:text-center">
          <AlertDialogTitle className="text-[26px] font-bold">Parabéns! 🎉</AlertDialogTitle>
          <AlertDialogDescription className="text-[17px] leading-snug text-foreground">
            A <span className="font-bold">{store.name}</span> foi aprovada e agora faz parte do
            Zupt.
          </AlertDialogDescription>
          <p className="text-base leading-snug text-muted-foreground">
            {celebrationText(itemCount)}
          </p>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
          <AlertDialogAction
            className={appMainButtonClass}
            onClick={() => {
              close();
              if (itemCount === 0) {
                void navigate({ to: "/painel/$slug/itens", params: { slug: store.slug } });
              }
            }}
          >
            {itemCount === 0 ? "Cadastrar os itens" : "Vamos lá"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
