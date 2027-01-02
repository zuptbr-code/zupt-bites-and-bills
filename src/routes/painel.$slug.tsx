import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Bike,
  BellRing,
  ChevronRight,
  CircleCheck,
  Clock,
  Hand,
  MessageCircle,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { z } from "zod";
import { linkText } from "@/lib/link-texto";

import { useApp } from "@/components/AppProvider";
import { CourierEmpty } from "@/components/Courier";
import { OpenSwitch, StatusBanner, StoreFrame, StoreNotFound } from "@/components/Panel";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { useSoundState } from "@/components/useNewOrderSound";
import { useNow } from "@/components/useNow";
import { formatBRL, paymentText } from "@/lib/cart";
import { pageHead } from "@/lib/head";
import { getItem, getStore } from "@/lib/catalog";
import {
  acceptedOf,
  arrivedNow,
  ordersInTab,
  readyChipText,
  panelTabs,
  statusName,
  statusNameOf,
  waitingLabel,
  waitingMinutes,
  STALLED_MINUTES,
  type Order,
  type PanelTabId,
  lineAmount,
} from "@/lib/orders";

export const Route = createFileRoute("/painel/$slug")({
  validateSearch: z.object({ aba: linkText }),
  // The store is looked up on the screen: stores made in this tab only exist there.
  loader: ({ params }) => ({ slug: params.slug, name: getStore(params.slug)?.name }),
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.name ? `Pedidos da ${loaderData.name} | Zupz` : "Pedidos da loja | Zupz",
      "Os pedidos da loja no Zupz: novos, em preparo, na rua e concluídos.",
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
  concluidos: "Nenhum pedido concluído hoje.",
};

/**
 * Plano de polimento, Etapa T6 (27/12/2026): on the phone and the tablet, an empty tab shows in the
 * middle, as in the app do entregador, a light green circle with the icon, the line of today and a
 * second line. On the computer (the four columns), the same as before.
 */
const emptyLook: Record<PanelTabId, { icon: LucideIcon; line: string }> = {
  novos: { icon: BellRing, line: "Os pedidos novos aparecem aqui na hora." },
  preparo: { icon: Clock, line: "Os pedidos que você aceitar ficam aqui." },
  rua: { icon: Bike, line: "Os pedidos a caminho do cliente ficam aqui." },
  concluidos: {
    icon: CircleCheck,
    line: "Os pedidos entregues, recusados e cancelados de hoje ficam aqui.",
  },
};

/** "2 Brasa Clássico, 1 Batata rústica": the items of the order, short. */
function itemsSummary(order: Order) {
  if (order.summary) return order.summary;
  return order.lines
    .map((line) => `${lineAmount(line)} ${getItem(line.itemId)?.name ?? "item"}`)
    .join(", ");
}

/**
 * The card of an order (Etapa 22): number, customer, time it arrived, items, total, way of
 * paying and "Nova mensagem"; it opens the Pedido. Etapa 35: the pedido parado has a label.
 */
function OrderCard({
  slug,
  order,
  unseen,
  now,
}: {
  slug: string;
  order: Order;
  unseen: boolean;
  now: Date;
}) {
  const waiting = waitingMinutes(order, now);
  const stalled = waiting !== null && waiting >= STALLED_MINUTES;
  return (
    <Link
      to="/painel/$slug/pedido/$numero"
      params={{ slug, numero: order.number }}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-4 lg:rounded-2xl lg:border lg:border-border lg:bg-card lg:px-4 lg:py-3.5"
    >
      <span className="min-w-0 leading-snug">
        <span className="block truncate text-[17px] font-bold">
          Pedido {order.number}
          <span className="font-medium text-muted-foreground">
            {" "}
            · {order.times.aguardando ?? order.date}
          </span>
        </span>
        <span className="block truncate text-[15px] font-semibold">
          {order.customer?.name ?? "Cliente"}
        </span>
        <span className="block truncate lg:whitespace-normal text-[15px] text-muted-foreground">
          {itemsSummary(order)}
        </span>
        <span className="block truncate lg:whitespace-normal text-[15px] text-muted-foreground">
          {formatBRL(order.totalCents)} · {paymentText(order.payment, order.pickup === true)}
        </span>
        <span className="mt-1.5 flex flex-wrap gap-2">
          <span className="inline-flex h-7 items-center rounded-full bg-tint-mint px-3 text-sm font-semibold text-brand">
            {statusNameOf(order)}
          </span>
          {/* Acerto da Etapa T11 (pedido do dono, 28/12/2026): the pink of the other pink notices, easy
              to read (the red on the pink was too light). */}
          {stalled && (
            <span className="inline-flex h-7 items-center rounded-full bg-tint-pink px-3 text-sm font-semibold text-secondary-foreground">
              {waitingLabel(waiting)}
            </span>
          )}
          {/* Polimento 72: picking up, the customer at the store comes first. */}
          {arrivedNow(order) ? (
            <span
              data-cliente-chegou-na-lista=""
              className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ${order.arrivalSeenAt ? "bg-tint-cream text-brand" : "bg-tint-pink text-secondary-foreground"}`}
            >
              <Hand className="size-4" strokeWidth={2.25} />
              {order.arrivalSeenAt ? "Cliente na loja" : "O cliente chegou"}
            </span>
          ) : (
            order.status === "pronto" && (
              <span
                className={`inline-flex h-7 items-center rounded-full px-3 text-sm font-semibold text-brand ${!order.pickup && acceptedOf(order) ? "bg-tint-mint" : "bg-tint-cream"}`}
              >
                {readyChipText(order)}
              </span>
            )
          )}
          {unseen && (
            <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-tint-pink px-3 text-sm font-semibold text-secondary-foreground">
              <MessageCircle className="size-4" strokeWidth={2.25} />
              Nova mensagem
            </span>
          )}
        </span>
      </span>
      <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
    </Link>
  );
}

function StoreOrdersPage() {
  const { slug } = Route.useLoaderData();
  const { aba } = Route.useSearch();
  const { ready, orders, storeSignedIn, unseenMessages, panelStore } = useApp();
  const store = panelStore(slug);
  const sound = useSoundState(store);
  const now = useNow();
  const tab: PanelTabId = panelTabs.find((item) => item.id === aba)?.id ?? "novos";
  const inTab = (id: PanelTabId) => (ready ? ordersInTab(orders, slug, id) : []);
  const list = inTab(tab);

  if (ready && !storeSignedIn) return <PanelSignIn back={`/painel/${slug}`} />;
  if (ready && !store) return <StoreNotFound />;

  const cards = (items: Order[]) => (
    <ul className="divide-y divide-border lg:space-y-3 lg:divide-y-0">
      {items.map((order) => (
        <li key={order.number}>
          <OrderCard
            slug={slug}
            order={order}
            unseen={unseenMessages(order.number, "loja") > 0}
            now={now}
          />
        </li>
      ))}
    </ul>
  );

  return (
    <StoreFrame store={store} active="pedidos" wide className="pb-28">
      <ScreenHeader title={store?.name ?? ""} subtitle="Pedidos da loja">
        <Link to="/painel" aria-label="Trocar de loja" className={`${backButtonClass} lg:hidden`}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      {store && (
        <div className="space-y-3 px-5 pb-3">
          <StatusBanner store={store} />
          {/* Som de pedido novo (Etapa 22): the browser only plays after a touch. */}
          {sound.banner && (
            <button
              type="button"
              onClick={sound.unlock}
              className="flex w-full items-center gap-3 rounded-3xl bg-tint-cream p-4 text-left text-base font-semibold"
            >
              <Volume2 className="size-6 shrink-0 text-brand" strokeWidth={2} />
              Toque para ativar o som de pedido novo
            </button>
          )}
          {sound.ringing && (
            <button
              type="button"
              onClick={sound.silence}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-secondary text-base font-bold text-secondary-foreground"
            >
              <VolumeX className="size-5" strokeWidth={2} />
              Silenciar
            </button>
          )}
          {/* On the computer the switch is in the menu on the left. */}
          <div className="lg:hidden">
            <OpenSwitch store={store} />
          </div>
        </div>
      )}

      <nav
        aria-label="Situação dos pedidos"
        className="sticky top-[env(safe-area-inset-top)] z-10 grid grid-cols-4 border-b border-border bg-card px-3 lg:hidden"
      >
        {panelTabs.map((item) => {
          const count = inTab(item.id).length;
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

      <main className="px-5 lg:hidden">
        {ready && list.length === 0 && (
          <CourierEmpty icon={emptyLook[tab].icon} text={emptyText[tab]}>
            <p className="mt-1.5 text-base leading-snug text-balance text-muted-foreground">
              {emptyLook[tab].line}
            </p>
          </CourierEmpty>
        )}
        {cards(list)}
      </main>

      {/* Computer (Etapa 22): the 4 tabs side by side, each with its count and cards. */}
      <div className="hidden gap-4 px-5 pb-4 lg:grid lg:grid-cols-4">
        {panelTabs.map((item) => {
          const items = inTab(item.id);
          return (
            <section
              key={item.id}
              aria-labelledby={`coluna-${item.id}`}
              className="min-w-0 rounded-3xl bg-background p-3"
            >
              <h2
                id={`coluna-${item.id}`}
                className="flex items-center gap-2 px-1 pb-3 text-lg font-bold"
              >
                {item.name}
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-1.5 text-sm font-bold text-primary-foreground">
                  {items.length}
                </span>
              </h2>
              {ready && items.length === 0 && (
                <p className="px-1 pb-2 text-[15px] text-muted-foreground">{emptyText[item.id]}</p>
              )}
              {cards(items)}
            </section>
          );
        })}
      </div>
    </StoreFrame>
  );
}
