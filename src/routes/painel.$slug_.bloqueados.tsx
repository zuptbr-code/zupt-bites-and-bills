// Polimento 64: Clientes bloqueados (seção 12, item 64): the list of the store, with Desbloquear.
import { Link, createFileRoute } from "@tanstack/react-router";

import { useApp } from "@/components/AppProvider";
import { BlocksList } from "@/components/BlocksList";
import { StoreFrame, StoreNotFound } from "@/components/Panel";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { pageHead } from "@/lib/head";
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

function BlockedList({ store }: { store: Store }) {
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
        <BlocksList scope="loja" slug={store.slug} />
      </main>
    </StoreFrame>
  );
}
