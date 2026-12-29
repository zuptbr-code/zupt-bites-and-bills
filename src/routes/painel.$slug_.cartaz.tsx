import { Link, createFileRoute } from "@tanstack/react-router";

import { useApp } from "@/components/AppProvider";
import { StoreFrame, StoreNotFound } from "@/components/Panel";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { StorePosterScreen } from "@/components/StorePoster";
import { storeLink } from "@/lib/catalog";
import { pageHead } from "@/lib/head";

// Etapa 75 do plano do fechamento final: o cartaz com o QR code, aberto em Dados da loja.

export const Route = createFileRoute("/painel/$slug_/cartaz")({
  head: () =>
    pageHead("Cartaz com QR code | Zupz", "O cartaz da loja para imprimir, com o QR code.", true),
  component: StorePosterPage,
});

function StorePosterPage() {
  const { slug } = Route.useParams();
  const { ready, storeSignedIn, panelStore } = useApp();
  const store = panelStore(slug);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/cartaz`} />;
  if (!store) return <StoreNotFound />;

  return (
    <StoreFrame store={store} active="dados" className="pb-10">
      <ScreenHeader title="Cartaz com QR code" subtitle={store.name}>
        <Link
          to="/painel/$slug/dados"
          params={{ slug }}
          aria-label="Voltar"
          className={backButtonClass}
        >
          <BackIcon />
        </Link>
      </ScreenHeader>
      <main className="px-5 pt-2">
        <StorePosterScreen store={store} link={storeLink(window.location.origin, store.slug)} />
      </main>
    </StoreFrame>
  );
}
