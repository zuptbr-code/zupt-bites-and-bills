import { Link, createFileRoute } from "@tanstack/react-router";
import { ChevronRight, MessageCircle } from "lucide-react";
import { z } from "zod";

import { useApp } from "@/components/AppProvider";
import { OpenSwitch, PanelNav, StatusBanner, StoreNotFound } from "@/components/Panel";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { formatBRL } from "@/lib/cart";
import { pageHead } from "@/lib/head";
import { ordersInTab, panelTabs, statusName, type PanelTabId } from "@/lib/orders";
import { getStore } from "@/lib/catalog";

export const Route = createFileRoute("/painel/$slug")({
  validateSearch: z.object({ aba: z.string().optional() }),
  // The store is looked up on the screen: stores made in this tab only exist there.
  loader: ({ params }) => ({ slug: params.slug, name: getStore(params.slug)?.name }),
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.name ? `Pedidos da ${loaderData.name} | Zupt` : "Pedidos da loja | Zupt",
      "Os pedidos da loja no Zupt: novos, em preparo, na rua e concluídos.",
      true,
    ),
  component: StoreOrdersPage,
  notFoundComponent: () => (
    <ScreenNotFound title="Loja não encontrada" text="Não achamos uma loja com esse endereço." />
  ),
  errorComponent: ScreenError,
});

const emptyText: Record<PanelTabId, string> = {
  novos: "Nenhum pedido novo agora.",
  preparo: "Nenhum pedido em preparo agora.",
  rua: "Nenhum pedido na rua agora.",
  concluidos: "Nenhum pedido concluído ainda.",
};

function StoreOrdersPage() {
  const { slug } = Route.useLoaderData();
  const { aba } = Route.useSearch();
  const { ready, orders, storeSignedIn, catalog, unseenMessages, panelStore } = useApp();
  const store = panelStore(slug);
  const tab: PanelTabId = panelTabs.find((item) => item.id === aba)?.id ?? "novos";
  const list = ready ? ordersInTab(orders, slug, tab) : [];

  if (ready && !storeSignedIn) return <PanelSignIn back={`/painel/${slug}`} />;
  if (ready && !store) return <StoreNotFound />;

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-28">
      <ScreenHeader title={store?.name ?? ""} subtitle="Pedidos da loja">
        <Link to="/painel" aria-label="Trocar de loja" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      {store && (
        <div className="px-5 pb-3">
          <StatusBanner store={store} />
          <OpenSwitch store={store} />
        </div>
      )}

      <nav
        aria-label="Situação dos pedidos"
        className="sticky top-0 z-10 grid grid-cols-4 border-b border-border bg-card px-3"
      >
        {panelTabs.map((item) => {
          const count = ready ? ordersInTab(orders, slug, item.id).length : 0;
          const active = item.id === tab;
          return (
            <Link
              key={item.id}
              to="/painel/$slug"
              params={{ slug }}
              search={{ aba: item.id }}
              replace
              aria-current={active ? "page" : undefined}
              className={`flex h-[66px] min-w-0 flex-col items-center justify-center gap-1 border-b-[3px] text-[14px] whitespace-nowrap ${active ? "border-primary font-bold text-foreground" : "border-transparent font-medium text-muted-foreground"}`}
            >
              <span
                className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-sm font-bold ${active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
              >
                {count}
              </span>
              {item.name}
            </Link>
          );
        })}
      </nav>

      <main className="px-5">
        {ready && list.length === 0 && (
          <p className="mt-6 text-base text-muted-foreground">{emptyText[tab]}</p>
        )}
        <ul className="divide-y divide-border">
          {list.map((order) => (
            <li key={order.number}>
              <Link
                to="/painel/$slug/pedido/$numero"
                params={{ slug, numero: order.number }}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-4"
              >
                <span className="min-w-0 leading-snug">
                  <span className="block truncate text-[17px] font-bold">
                    Pedido {order.number}
                    <span className="font-medium text-muted-foreground">
                      {" "}
                      · {order.times.aguardando ?? order.date}
                    </span>
                  </span>
                  <span className="block truncate text-[15px] text-muted-foreground">
                    {order.itemCount} {order.itemCount === 1 ? "item" : "itens"},{" "}
                    {formatBRL(order.totalCents)}
                  </span>
                  <span className="mt-1.5 flex flex-wrap gap-2">
                    <span className="inline-flex h-7 items-center rounded-full bg-tint-mint px-3 text-sm font-semibold text-brand">
                      {statusName[order.status]}
                    </span>
                    {unseenMessages(order.number, "loja") > 0 && (
                      <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-tint-pink px-3 text-sm font-semibold text-secondary-foreground">
                        <MessageCircle className="size-4" strokeWidth={2.25} />
                        Nova mensagem
                      </span>
                    )}
                  </span>
                </span>
                <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
              </Link>
            </li>
          ))}
        </ul>
      </main>

      <PanelNav slug={slug} active="pedidos" />
    </div>
  );
}
