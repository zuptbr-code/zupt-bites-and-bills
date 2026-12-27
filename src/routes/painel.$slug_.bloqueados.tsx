// Polimento 64: Clientes bloqueados (seção 12, item 64): the list of the store, with Desbloquear.
import { Link, createFileRoute } from "@tanstack/react-router";
import { Ban } from "lucide-react";
import { useEffect, useState } from "react";

import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { StoreFrame, StoreNotFound } from "@/components/Panel";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { blockReasonText } from "@/lib/bloqueio";
import { storeBlocksDb, unblockCustomerDb, type CustomerBlock } from "@/lib/bloqueio-db";
import { pageHead } from "@/lib/head";
import { formatPhone } from "@/lib/validation";
import type { Store } from "@/lib/sample-data";

export const Route = createFileRoute("/painel/$slug_/bloqueados")({
  head: () =>
    pageHead(
      "Clientes bloqueados | Zupt",
      "Os clientes que a loja bloqueou, com o motivo, e o botão para desbloquear.",
      true,
    ),
  component: BlockedPage,
});

function BlockedPage() {
  const { slug } = Route.useParams();
  const { ready, storeSignedIn, panelStore } = useApp();
  const store = panelStore(slug);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/bloqueados`} />;
  if (!store) return <StoreNotFound />;
  return <BlockedList key={slug} store={store} />;
}

/** "26/12/2026" */
const dayOf = (iso: string) => {
  const day = new Date(iso);
  return Number.isNaN(day.getTime()) ? "" : day.toLocaleDateString("pt-BR");
};

function BlockedList({ store }: { store: Store }) {
  const { notify } = useApp();
  const [blocks, setBlocks] = useState<CustomerBlock[] | null | "erro">(null);
  const [unblocking, setUnblocking] = useState<CustomerBlock | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    void storeBlocksDb(store.slug).then((list) => live && setBlocks(list ?? "erro"));
    return () => {
      live = false;
    };
  }, [store.slug]);

  return (
    <StoreFrame store={store} className="pb-32">
      <ScreenHeader title="Clientes bloqueados" subtitle={store.name}>
        <Link
          to="/painel/$slug/dados"
          params={{ slug: store.slug }}
          aria-label="Voltar"
          className={backButtonClass}
        >
          <BackIcon />
        </Link>
      </ScreenHeader>
      <main className="px-5">
        <p className="text-[15px] text-muted-foreground">
          Quem está aqui não consegue pedir na sua loja. Nas outras lojas, continua pedindo.
        </p>
        {blocks === null && (
          <p role="status" className="mt-5 text-base text-muted-foreground">
            Carregando…
          </p>
        )}
        {blocks === "erro" && (
          <p role="alert" className="mt-5 text-base font-semibold text-secondary-foreground">
            Não deu para abrir a lista agora. Confira a internet e tente de novo.
          </p>
        )}
        {Array.isArray(blocks) && blocks.length === 0 && (
          <div className="mt-8 flex flex-col items-center gap-3 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-tint-mint text-brand">
              <Ban className="size-7" strokeWidth={1.75} />
            </span>
            <p className="text-base text-muted-foreground">Nenhum cliente bloqueado.</p>
          </div>
        )}
        {Array.isArray(blocks) && blocks.length > 0 && (
          <ul aria-label="Clientes bloqueados" className="mt-4 space-y-3">
            {blocks.map((one) => (
              <li key={one.id} data-bloqueado="" className="rounded-3xl bg-background p-4">
                <p className="text-[17px] font-bold">{one.customerName || "Cliente"}</p>
                <p className="text-[15px] text-muted-foreground">{formatPhone(one.phone)}</p>
                <p className="mt-1 text-[15px]">
                  <span className="font-semibold">Motivo:</span>{" "}
                  {blockReasonText(one.reason, one.note)}
                </p>
                <p className="text-sm text-muted-foreground">Bloqueado em {dayOf(one.blockedAt)}</p>
                <button
                  type="button"
                  onClick={() => setUnblocking(one)}
                  className="mt-3 h-11 rounded-full border-2 border-brand px-5 text-base font-bold text-brand"
                >
                  Desbloquear
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
      <AlertDialog open={unblocking !== null} onOpenChange={(open) => !open && setUnblocking(null)}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">
              Desbloquear {unblocking?.customerName || "o cliente"}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              Volta a conseguir pedir na sua loja.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                if (!unblocking) return;
                setBusy(true);
                const done = await unblockCustomerDb(unblocking.id);
                setBusy(false);
                if (!done) {
                  notify("Não deu para desbloquear", "Confira a internet e tente de novo.");
                  return;
                }
                setBlocks((list) =>
                  Array.isArray(list) ? list.filter((one) => one.id !== unblocking.id) : list,
                );
                setUnblocking(null);
                notify("Cliente desbloqueado", "Já consegue pedir na sua loja de novo.");
              }}
              className={appMainButtonClass}
            >
              {busy ? "Desbloqueando…" : "Desbloquear"}
            </button>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </StoreFrame>
  );
}
