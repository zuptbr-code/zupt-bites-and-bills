import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ReceiptText } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useApp } from "@/components/AppProvider";
import { BottomNav } from "@/components/BottomNav";
import { SignInPrompt } from "@/components/SignInPrompt";
import { useCityStores } from "@/components/useCityStores";
import { useTitleGone } from "@/components/useTitleGone";
import { ZMark } from "@/components/ZMark";
import { formatBRL } from "@/lib/cart";
import { pageHead } from "@/lib/head";
import { myOrders } from "@/lib/account";
import {
  byNewest,
  isActive,
  repeatEntries,
  statusName,
  statusNameOf,
  type Order,
  lineAmount,
} from "@/lib/orders";
import { getItem, getStore } from "@/lib/catalog";
import { CARD_STEPS, cardStep } from "@/lib/etapas-do-cartao";
import { NEW_STEP_IN } from "@/lib/etapa-nova";
import { LIST_IN, listDelay } from "@/lib/lista-suave";
import { REPEAT_BACK_MS, REPEATING_TEXT, repeatLabel } from "@/lib/repetir";
import { Picture } from "@/components/Picture";
import { OrdersSkeleton } from "@/components/OrdersSkeleton";

export const Route = createFileRoute("/pedidos")({
  head: () =>
    pageHead("Pedidos | Zupz", "Acompanhe o pedido de agora e repita os pedidos anteriores.", true),
  component: OrdersPage,
});

function summaryOf(order: Order) {
  if (order.summary) return order.summary;
  return order.lines
    .map((line) => `${lineAmount(line)} ${getItem(line.itemId)?.name ?? "item"}`)
    .join(", ");
}

/** Big line and small line of an order in progress. */
function progressText(order: Order): [string, string] {
  const courier = order.courier?.name ?? "O entregador";
  switch (order.status) {
    case "aguardando":
      return ["Aguardando a loja", "Pedido enviado"];
    case "chegou":
      return [`${courier} chegou`, "Diga o código de entrega"];
    default:
      // Polimento 68: picking up at the store, the time it is ready (or that it can be fetched).
      if (order.pickup) {
        return order.status === "pronto"
          ? ["Pronto para buscar", "Pode buscar na loja"]
          : [`Fica pronto às ${order.arrival ?? ""}`, statusNameOf(order)];
      }
      return [`Chega às ${order.arrival ?? ""}`, statusNameOf(order)];
  }
}

/**
 * Polimento 51 (pedido do dono, 26/12/2026): when the store changes the step with the screen open,
 * the big line and the small line of the card come in smoothly, as on the order page (Polimento
 * 40). Opening the screen shows them as before.
 */
function ProgressTitle({
  status,
  title,
  text,
  compact = false,
}: {
  status: Order["status"];
  title: string;
  text: string;
  /** Polimento 52: a smaller title in the lower card. */
  compact?: boolean;
}) {
  const [openedWith] = useState(status);
  const changed = status !== openedWith;
  return (
    <div className="min-w-0 leading-tight">
      <h2 className={`font-bold ${compact ? "text-[19px]" : "text-[22px]"}`}>
        {changed ? (
          <span key={status} data-etapa-nova="" className={NEW_STEP_IN}>
            {title}
          </span>
        ) : (
          title
        )}
      </h2>
      <p
        className={`text-brand-foreground/85 ${compact ? "mt-0.5 text-[14px]" : "mt-1 text-[15px]"}`}
      >
        {changed ? (
          <span key={status} className={`${NEW_STEP_IN} delay-100 fill-mode-backwards`}>
            {text}
          </span>
        ) : (
          text
        )}
      </p>
    </div>
  );
}

function OrdersPage() {
  const { ready, orders, add, signedIn } = useApp();
  const navigate = useNavigate();
  // Etapa 112 (docs/plano-cidades.md): "Repetir" only for the stores of the customer's city; the
  // order stays in the list.
  const cityStores = useCityStores();
  // Polimento 55: the thin bar at the top once the big title left the screen.
  const bigTitle = useRef<HTMLHeadingElement>(null);
  const titleGone = useTitleGone(bigTitle);
  // Polimento 54: the order being put in the bag again, until the Sacola opens.
  const [repeating, setRepeating] = useState<string | null>(null);
  useEffect(() => {
    if (!repeating) return;
    const back = setTimeout(() => setRepeating(null), REPEAT_BACK_MS);
    return () => clearTimeout(back);
  }, [repeating]);
  // The orders of a deleted account are gone from here (seção 8, Excluir minha conta).
  const sorted = byNewest(myOrders(orders));
  const active = sorted.filter(isActive);
  const previous = sorted.filter((order) => !isActive(order));
  // Polimento 52: lower cards when there are 2 or more orders in progress.
  const compact = active.length >= 2;

  // Polimento 47: while the banco answers, the drawing of the screen, not an empty list.
  if (!ready) return <OrdersSkeleton />;

  if (!signedIn) {
    return (
      <div className="mx-auto min-h-screen w-full max-w-[480px] bg-background pb-28">
        <h1 className="px-5 pt-6 text-[28px] font-bold">Pedidos</h1>
        <SignInPrompt text="Entre na sua conta para ver seus pedidos." back="/pedidos" />
        <BottomNav active="pedidos" />
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-background px-5 pb-28">
      <h1 ref={bigTitle} className="pt-6 text-[28px] font-bold">
        Pedidos
      </h1>
      {/* Polimento 55: once the big title left the screen, "Pedidos" stays at the top in a thin
          glass bar, as on the bag. Only for the eyes: the big title is the one that is read. */}
      <div
        aria-hidden
        data-barra-fina=""
        className={`fixed top-0 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-b border-border bg-card/90 pt-[env(safe-area-inset-top)] text-foreground backdrop-blur-md transition-[translate,opacity,visibility] duration-200 ease-out motion-reduce:transition-none ${titleGone ? "translate-y-0 opacity-100" : "pointer-events-none invisible -translate-y-full opacity-0"}`}
      >
        <p className="flex h-14 items-center px-5 text-[17px] font-bold">Pedidos</p>
      </div>

      {/* Polimento 52: with 2 or more orders in progress, each card is lower. */}
      {active.map((current) => {
        const currentStore = getStore(current.storeSlug);
        const [title, text] = progressText(current);
        return (
          <section
            key={current.number}
            aria-label={`Pedido ${current.number} em andamento`}
            {...(compact ? { "data-cartao-enxuto": "" } : {})}
            className={`rounded-[28px] bg-brand text-brand-foreground ${compact ? "mt-3 px-5 py-4" : "mt-4 p-5"}`}
          >
            <div className={compact ? "pb-3.5" : "pt-1 pb-5"}>
              <ProgressTitle status={current.status} title={title} text={text} compact={compact} />
              {/* Polimento 50: the steps of the order, the one it is in painted pink. */}
              <ol
                aria-label="Etapas do pedido"
                data-etapas-do-cartao=""
                className={`grid grid-cols-5 gap-1.5 ${compact ? "mt-3" : "mt-4"}`}
              >
                {CARD_STEPS.map((name, index) => {
                  const at = cardStep(current.status);
                  return (
                    <li
                      key={name}
                      {...(index === at ? { "aria-current": "step" as const } : {})}
                      className={`text-center text-[12px] leading-tight ${index === at ? "font-bold text-brand-foreground" : "text-brand-foreground/75"}`}
                    >
                      <span
                        aria-hidden
                        className={`block h-1.5 rounded-full ${compact ? "" : "mb-1.5"} ${index <= at ? "bg-brand-pink" : "bg-brand-mid"}`}
                      />
                      {/* Lower card: the names are read, not shown; the title already says the step. */}
                      <span className={compact ? "sr-only" : undefined}>{name}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
            <div
              className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-brand-mid ${compact ? "pt-3" : "pt-4"}`}
            >
              <div className="min-w-0 leading-snug">
                <p className="truncate text-base font-bold">{currentStore?.name}</p>
                <p className="truncate text-sm text-brand-foreground/85">
                  {current.itemCount} {current.itemCount === 1 ? "item" : "itens"},{" "}
                  {formatBRL(current.totalCents)}
                </p>
              </div>
              <Link
                to="/pedido/$numero"
                params={{ numero: current.number }}
                className={`flex items-center rounded-full bg-card px-[18px] text-[15px] font-bold text-secondary-foreground ${compact ? "h-11" : "h-[46px]"}`}
              >
                Acompanhar
              </Link>
            </div>
          </section>
        );
      })}

      {/* Polimento 49: an account with no order yet sees a friendly screen, not an empty list. */}
      {sorted.length === 0 ? (
        <div
          data-sem-pedidos=""
          className="flex flex-col items-center px-4 pt-20 text-center animate-in fade-in-0 slide-in-from-bottom-2 duration-500 motion-reduce:animate-none"
        >
          <span
            aria-hidden
            className="flex size-20 items-center justify-center rounded-full bg-tint-mint text-brand"
          >
            <ReceiptText size={34} strokeWidth={1.5} />
          </span>
          <h2 className="mt-5 text-[22px] font-bold">Você ainda não fez nenhum pedido</h2>
          <p className="mt-1.5 text-base text-muted-foreground">
            Quando você pedir, o pedido aparece aqui para acompanhar e repetir.
          </p>
          <Link
            to="/"
            className="mt-6 flex h-12 items-center rounded-full bg-primary px-6 text-base font-bold text-primary-foreground"
          >
            Ver lojas
          </Link>
        </div>
      ) : (
        <section className="mt-9">
          <h2 className="text-xl font-bold">Anteriores</h2>
          <ul className="mt-1 divide-y divide-border">
            {previous.map((order, index) => {
              const store = getStore(order.storeSlug);
              return (
                <li
                  key={order.number}
                  data-entra-suave=""
                  className={`py-4 ${LIST_IN}`}
                  style={{ animationDelay: `${listDelay(index)}ms` }}
                >
                  <Link
                    to="/pedido/$numero/resumo"
                    params={{ numero: order.number }}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3.5"
                  >
                    <Picture
                      src={store?.photo}
                      alt={store?.alt ?? ""}
                      width={64}
                      height={64}
                      loading="lazy"
                      // Polimento 48: waits in a light square with a shine and comes in smoothly; a
                      // photo that does not open shows the Z drawing, not its name, broken.
                      frame="size-16 shrink-0 rounded-[16px]"
                      className="object-cover"
                    />
                    <span className="min-w-0 leading-snug">
                      <span className="block truncate text-[17px] font-bold">{store?.name}</span>
                      {order.status === "recusado" || order.status === "cancelado" ? (
                        <span className="flex min-w-0 items-center gap-2 text-[15px] text-muted-foreground">
                          <span className="truncate">{order.date}</span>
                          <span className="flex h-6 shrink-0 items-center rounded-full bg-tint-pink px-2.5 text-[13px] font-semibold text-secondary-foreground">
                            {statusNameOf(order)}
                          </span>
                        </span>
                      ) : (
                        <span className="block truncate text-[15px] text-muted-foreground">
                          {order.date}, {statusNameOf(order).toLowerCase()}
                        </span>
                      )}
                      <span className="mt-0.5 block truncate text-[15px]">{summaryOf(order)}</span>
                    </span>
                    <ZMark className="mt-1 h-4 w-[19px]" />
                  </Link>
                  <div className="mt-1 flex items-center justify-between pl-[78px]">
                    <p className="text-base font-bold">{formatBRL(order.totalCents)}</p>
                    {/* Polimento 54: the button sinks and says "Pondo na sacola…" until the
                        Sacola opens; meanwhile, another touch does nothing. */}
                    {cityStores.repeats(order.storeSlug) && (
                      <button
                        type="button"
                        aria-label={repeatLabel(order.date, repeating === order.number)}
                        aria-disabled={repeating === order.number || undefined}
                        data-repetindo={repeating === order.number ? "" : undefined}
                        onClick={() => {
                          if (repeating) return;
                          add(repeatEntries(order), () => {
                            setRepeating(order.number);
                            void navigate({ to: "/sacola" });
                          });
                        }}
                        className={`h-11 rounded-full bg-secondary px-[18px] text-[15px] font-bold text-secondary-foreground transition-transform duration-100 ease-out active:scale-95 motion-reduce:transition-none ${repeating === order.number ? "scale-95 motion-reduce:scale-100" : "motion-reduce:active:scale-100"}`}
                      >
                        {repeating === order.number ? REPEATING_TEXT : "Repetir"}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <BottomNav active="pedidos" />
    </div>
  );
}
