import { Link, createFileRoute } from "@tanstack/react-router";

import { useApp } from "@/components/AppProvider";
import { ChatScreen } from "@/components/Chat";
import { StoreFrame, StoreNotFound } from "@/components/Panel";
import { BackIcon, backButtonClass } from "@/components/ScreenHeader";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { PanelSignIn } from "@/components/SignInPrompt";
import { useOrder } from "@/components/useOrder";
import { getStore } from "@/lib/catalog";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/painel/$slug_/pedido/$numero_/conversa")({
  loader: ({ params }) => ({ slug: params.slug, numero: params.numero }),
  head: ({ loaderData }) =>
    pageHead(
      loaderData ? `Conversa do pedido ${loaderData.numero} na loja | Zupt` : "Conversa | Zupt",
      "Converse com o cliente sobre o pedido.",
      true,
    ),
  component: StoreChatPage,
  errorComponent: ScreenError,
});

/** Tela 28 — Conversa com o cliente. */
function StoreChatPage() {
  const { slug, numero } = Route.useLoaderData();
  const { ready, storeSignedIn, catalog, panelStore } = useApp();
  const order = useOrder(numero);
  if (!ready) return null;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/pedido/${numero}/conversa`} />;
  if (!panelStore(slug)) return <StoreNotFound />;
  if (!order || order.storeSlug !== slug) {
    return (
      <ScreenNotFound
        title="Pedido não encontrado"
        text="Esta loja não tem um pedido com esse número."
      />
    );
  }
  return (
    <StoreFrame store={panelStore(slug)}>
      <ChatScreen
        order={order}
        side="loja"
        title={order.customer?.name ?? "Cliente"}
        back={
          <Link
            to="/painel/$slug/pedido/$numero"
            params={{ slug, numero }}
            aria-label="Voltar"
            className={backButtonClass}
          >
            <BackIcon />
          </Link>
        }
      />
    </StoreFrame>
  );
}
