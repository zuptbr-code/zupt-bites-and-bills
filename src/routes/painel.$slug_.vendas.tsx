import { Link, createFileRoute } from "@tanstack/react-router";
import { ChevronRight, Wallet } from "lucide-react";

import { useApp } from "@/components/AppProvider";
import { PanelNav, StatusBanner, StoreNotFound } from "@/components/Panel";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { formatBRL } from "@/lib/cart";
import { getStore } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { orderTitle } from "@/lib/orders";
import { ZUPT_PERCENT, salesOf } from "@/lib/sales";

export const Route = createFileRoute("/painel/$slug_/vendas")({
  head: () => pageHead("Vendas | Zupt", "Quanto a loja vendeu nos pedidos entregues.", true),
  component: SalesPage,
});

/** Tela 32 — Vendas: only delivered orders count (fonte da verdade, seção 8). */
function SalesPage() {
  const { slug } = Route.useParams();
  const { ready, storeSignedIn, catalog, orders, panelStore } = useApp();
  const store = panelStore(slug);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/vendas`} />;
  if (!store) return <StoreNotFound />;

  const sales = salesOf(orders, slug);
  const count = sales.orders.length;

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-28">
      <ScreenHeader title={store.name} subtitle="Vendas">
        <Link to="/painel" aria-label="Trocar de loja" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      <main className="px-5">
        <StatusBanner store={store} />
        <section aria-label="Resumo" className="rounded-3xl bg-tint-mint p-[18px]">
          <p className="text-[15px] font-semibold text-brand">
            {count === 1 ? "1 pedido entregue" : `${count} pedidos entregues`}
          </p>
          <p className="mt-1 text-[15px] text-muted-foreground">Parte da loja</p>
          <p className="text-[34px] leading-tight font-extrabold">{formatBRL(sales.storeCents)}</p>
          <dl className="mt-3 space-y-1.5 border-t border-border pt-3">
            <div className="flex justify-between text-base">
              <dt>Vendido em itens</dt>
              <dd className="font-semibold">{formatBRL(sales.itemsCents)}</dd>
            </div>
            <div className="flex justify-between text-base">
              <dt>Parte da Zupt ({ZUPT_PERCENT}%)</dt>
              <dd className="font-semibold">− {formatBRL(sales.zuptCents)}</dd>
            </div>
            <div className="flex justify-between text-base">
              <dt>Parte da loja</dt>
              <dd className="font-bold">{formatBRL(sales.storeCents)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-[15px] text-muted-foreground">
            Taxas de entrega: {formatBRL(sales.deliveryCents)}. Ficam com o entregador.
          </p>
        </section>

        {count === 0 ? (
          <div className="flex flex-col items-center pt-10 text-center">
            <span className="flex size-[72px] items-center justify-center rounded-full bg-tint-mint text-brand">
              <Wallet className="size-8" strokeWidth={1.75} />
            </span>
            <h2 className="mt-5 text-[22px] font-bold">Nenhuma venda ainda</h2>
            <p className="mt-1.5 text-base text-muted-foreground">
              Os pedidos entram aqui quando a entrega é confirmada.
            </p>
          </div>
        ) : (
          <section aria-label="Pedidos entregues" className="mt-6">
            <h2 className="text-xl font-bold">Pedidos entregues</h2>
            <ul className="mt-1 divide-y divide-border">
              {sales.orders.map((order) => (
                <li key={order.number}>
                  <Link
                    to="/painel/$slug/pedido/$numero"
                    params={{ slug, numero: order.number }}
                    className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 py-3.5"
                  >
                    <span className="min-w-0 leading-snug">
                      <span className="block text-[17px] font-bold">Pedido {order.number}</span>
                      <span className="block truncate text-[15px] text-muted-foreground">
                        {order.date} · {orderTitle(order)}
                      </span>
                    </span>
                    <span className="text-right leading-snug">
                      <span className="block text-base font-bold">
                        {formatBRL(order.itemsCents)}
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        Entrega{" "}
                        {order.deliveryCents === 0 ? "grátis" : formatBRL(order.deliveryCents)}
                      </span>
                    </span>
                    <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <PanelNav slug={slug} active="vendas" />
    </div>
  );
}
