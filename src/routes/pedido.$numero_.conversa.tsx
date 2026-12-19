import { Link, createFileRoute } from "@tanstack/react-router";

import { useApp } from "@/components/AppProvider";
import { ChatScreen } from "@/components/Chat";
import { BackIcon, backButtonClass } from "@/components/ScreenHeader";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { useMyOrder } from "@/components/useOrder";
import { getStore } from "@/lib/catalog";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/pedido/$numero_/conversa")({
  loader: ({ params }) => ({ numero: params.numero }),
  head: ({ loaderData }) =>
    pageHead(
      loaderData ? `Conversa do pedido ${loaderData.numero} | Zupt` : "Conversa | Zupt",
      "Converse com a loja sobre o seu pedido.",
      true,
    ),
  component: CustomerChatPage,
  errorComponent: ScreenError,
});

/** Tela 23 — Conversa com a loja. */
function CustomerChatPage() {
  const { numero } = Route.useLoaderData();
  const { ready } = useApp();
  const order = useMyOrder(numero);
  if (!ready) return null;
  if (!order) {
    return (
      <ScreenNotFound title="Pedido não encontrado" text="Não achamos um pedido com esse número." />
    );
  }
  return (
    <ChatScreen
      order={order}
      side="cliente"
      title={getStore(order.storeSlug)?.name ?? "A loja"}
      back={
        <Link
          to="/pedido/$numero"
          params={{ numero }}
          aria-label="Voltar"
          className={backButtonClass}
        >
          <BackIcon />
        </Link>
      }
    />
  );
}
