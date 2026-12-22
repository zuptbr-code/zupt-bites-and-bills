import { clockNow } from "@/lib/clock";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight, Copy, Wallet } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import {
  ClosingChip,
  EmptyList,
  FilterChips,
  PanelCard,
  SalesChart,
  StatCard,
} from "@/components/Admin";
import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { StatusBanner, StoreFrame, StoreNotFound } from "@/components/Panel";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatBRL } from "@/lib/cart";
import { currentRule, ruleText, trialText } from "@/lib/billing";
import type { Store } from "@/lib/sample-data";
import {
  canPayClosing,
  closingMonth,
  closingTitle,
  fullDate,
  ordersBetween,
  periodRange,
  salesByCourier,
  salesByPayment,
  salesSeries,
  storeNumbers,
  storePeriods,
  type Closing,
  type StorePeriodId,
} from "@/lib/finance";
import { deliveryValue } from "@/lib/courier";
import { pageHead } from "@/lib/head";
import { byNewest, orderTitle } from "@/lib/orders";

const periodIds = storePeriods.map((period) => period.id) as [StorePeriodId, ...StorePeriodId[]];

import { pixKeyToCopy, pixTypeName, pixTypeOf } from "@/lib/pix";
export const Route = createFileRoute("/painel/$slug_/vendas")({
  // Starts at "Este mês" (tela 32); the period stays in the address.
  validateSearch: z.object({ periodo: z.enum(periodIds).optional().catch(undefined) }),
  head: () =>
    pageHead(
      "Financeiro da loja | Zupt",
      "Vendas, formas de pagamento, entregadores e a comissão da Zupt.",
      true,
    ),
  component: StoreFinancePage,
});

const count = (value: number, one: string, many: string) =>
  value === 1 ? `1 ${one}` : `${value} ${many}`;

/** Tela 32 — Financeiro da loja (antes Vendas), Etapa 23. Only delivered orders count. */
function StoreFinancePage() {
  const { slug } = Route.useParams();
  const { periodo } = Route.useSearch();
  const { ready, storeSignedIn, orders, panelStore, closings, catalog } = useApp();
  const navigate = useNavigate();
  const store = panelStore(slug);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/vendas`} />;
  if (!store) return <StoreNotFound />;

  const period = periodo ?? "este-mes";
  const now = clockNow();
  const range = periodRange(period, now)!;
  const mine = orders.filter((order) => order.storeSlug === slug);
  const chosen = ordersBetween(mine, range);
  const numbers = storeNumbers(chosen);
  const delivered = byNewest(chosen.filter((order) => order.status === "entregue"));
  // Etapa 29: what each courier earned (the fee, or the value per delivery with free delivery).
  const couriers = salesByCourier(chosen, (order) => deliveryValue(order, catalog));
  const payLink = (
    <Link
      to="/painel/$slug/entregadores"
      params={{ slug }}
      className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-secondary text-base font-bold text-secondary-foreground"
    >
      <Wallet className="size-5" strokeWidth={2.25} />
      Pagar entregadores
    </Link>
  );

  return (
    <StoreFrame store={store} active="vendas" cards className="pb-28">
      <div className="lg:-mx-5">
        <ScreenHeader title={store.name} subtitle="Financeiro da loja">
          <Link to="/painel" aria-label="Trocar de loja" className={`${backButtonClass} lg:hidden`}>
            <BackIcon />
          </Link>
        </ScreenHeader>
      </div>

      <main className="space-y-6">
        {store.status !== "aprovada" && (
          <div className="px-5 lg:px-0">
            <StatusBanner store={store} />
          </div>
        )}

        <PanelCard>
          <p className="mb-2 text-[15px] font-bold">Período</p>
          <div className="-mx-5 lg:mx-0">
            <FilterChips
              label="Período"
              options={storePeriods.map((one) => ({ id: one.id, name: one.name }))}
              value={period}
              onPick={(next) =>
                void navigate({
                  to: "/painel/$slug/vendas",
                  params: { slug },
                  search: next === "este-mes" ? {} : { periodo: next },
                  replace: true,
                })
              }
            />
          </div>
        </PanelCard>

        <PanelCard title="Números">
          <div className="grid gap-3 lg:grid-cols-3">
            <StatCard label="Vendido em itens" value={formatBRL(numbers.itemsCents)} />
            <StatCard label="Comissão da Zupt" value={formatBRL(numbers.zuptCents)} />
            <StatCard label="Fica com a loja" value={formatBRL(numbers.storeCents)} strong />
            <StatCard
              label="Taxas de entrega (do entregador)"
              value={formatBRL(numbers.deliveryCents)}
            />
            <StatCard label="Pedidos entregues" value={String(numbers.delivered)} />
            <StatCard
              label="Ticket médio"
              value={numbers.ticketCents === null ? "—" : formatBRL(numbers.ticketCents)}
            />
          </div>
        </PanelCard>

        {delivered.length === 0 ? (
          <PanelCard>
            <p className="text-base text-muted-foreground">Nenhum pedido entregue neste período.</p>
            {payLink}
          </PanelCard>
        ) : (
          <>
            <PanelCard title="Vendido em itens por dia">
              <SalesChart points={salesSeries(mine, range)} />
            </PanelCard>

            <div className="space-y-6 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0">
              <PanelCard title="Recebido por forma de pagamento">
                <ul className="divide-y divide-border">
                  {salesByPayment(chosen).map((way) => (
                    <li
                      key={way.id}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-3"
                    >
                      <span className="text-base font-bold">{way.name}</span>
                      <span className="row-span-2 text-right text-base font-bold">
                        {formatBRL(way.cents)}
                      </span>
                      <span className="text-[15px] text-muted-foreground">
                        {count(way.orders, "pedido", "pedidos")}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-sm text-muted-foreground">O valor cobrado na entrega.</p>
              </PanelCard>

              <PanelCard title="Por entregador">
                <ul className="divide-y divide-border">
                  {couriers.map((one) => (
                    <li
                      key={one.name}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-3"
                    >
                      <span className="text-base font-bold">{one.name}</span>
                      <span className="row-span-2 text-right text-base font-bold">
                        {formatBRL(one.feesCents)}
                      </span>
                      <span className="text-[15px] text-muted-foreground">
                        {count(one.deliveries, "entrega", "entregas")}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-sm text-muted-foreground">
                  As taxas de entrega ficam com o entregador.
                </p>
                {payLink}
              </PanelCard>
            </div>

            <PanelCard title="Pedidos entregues">
              <ul className="divide-y divide-border">
                {delivered.map((order) => (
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
            </PanelCard>
          </>
        )}

        <CommissionPart store={store} closings={closings.filter((one) => one.storeSlug === slug)} />
      </main>
    </StoreFrame>
  );
}

/**
 * Comissão da Zupt: the store's plan (Etapa 42) and closings (month, value, due date and
 * situation). In A pagar or Vencida: Pagar com Pix (the Zupt's key) and Avisar que paguei
 * (once).
 */
function CommissionPart({ store, closings }: { store: Store; closings: Closing[] }) {
  const { ownerSettings, informCommission, notify, billing } = useApp();
  const [ask, setAsk] = useState<{ kind: "pix" | "avisar"; closing: Closing } | null>(null);
  const [copied, setCopied] = useState(false);
  const title = (closing: Closing) => closingTitle(closing);
  const trial = trialText(store, billing, clockNow());

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(
        pixKeyToCopy(pixTypeOf(ownerSettings), ownerSettings.pixKey),
      );
      setCopied(true);
    } catch {
      setCopied(false);
      notify("Não deu para copiar", ownerSettings.pixKey);
    }
  };

  return (
    <PanelCard title="Comissão da Zupt">
      <p className="mb-3 rounded-2xl bg-background px-4 py-3 text-base">
        Seu plano: <b>{ruleText(currentRule(store, billing), formatBRL)}</b>
        {trial && <span className="block text-[15px] text-muted-foreground">{trial}</span>}
      </p>
      {closings.length === 0 ? (
        <EmptyList
          icon={<Wallet className="size-8" strokeWidth={1.75} />}
          text="Nenhum fechamento aqui."
        />
      ) : (
        <ul className="divide-y divide-border">
          {closings.map((closing) => (
            <li
              key={closing.key}
              className="space-y-2 py-4 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-x-6 lg:space-y-0"
            >
              <div className="space-y-1.5">
                <p className="text-[17px] leading-snug font-bold">
                  {closingMonth(closing.month)} · {formatBRL(closing.totalCents)}
                </p>
                {closing.monthlyCents > 0 && (
                  <p className="text-[15px] leading-snug text-muted-foreground">
                    Comissão {formatBRL(closing.commissionCents)} · Mensalidade{" "}
                    {formatBRL(closing.monthlyCents)}
                  </p>
                )}
                <p className="text-[15px] leading-snug text-muted-foreground">
                  Vencimento {fullDate(closing.due)}
                </p>
                <span className="flex flex-wrap items-center gap-2">
                  <ClosingChip status={closing.status} />
                  {closing.informed && closing.status !== "paga" && (
                    <span className="text-sm text-muted-foreground">
                      Pagamento informado em {fullDate(closing.informed)}
                    </span>
                  )}
                </span>
              </div>
              {canPayClosing(closing) && (
                <div className="grid gap-2 sm:grid-cols-2 lg:flex">
                  <button
                    type="button"
                    onClick={() => {
                      setCopied(false);
                      setAsk({ kind: "pix", closing });
                    }}
                    className="flex h-11 items-center justify-center rounded-full bg-primary px-5 text-[15px] font-bold text-primary-foreground"
                  >
                    Pagar com Pix
                  </button>
                  {!closing.informed && (
                    <button
                      type="button"
                      onClick={() => setAsk({ kind: "avisar", closing })}
                      className="flex h-11 items-center justify-center rounded-full border border-border bg-card px-5 text-[15px] font-bold"
                    >
                      Avisar que paguei
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={ask !== null} onOpenChange={(open) => !open && setAsk(null)}>
        <AlertDialogContent className={appDialogClass}>
          {ask?.kind === "pix" && (
            <>
              <AlertDialogHeader className="space-y-2 text-left">
                <AlertDialogTitle className="text-[22px] font-bold">Pagar com Pix</AlertDialogTitle>
                <AlertDialogDescription className="text-base text-muted-foreground">
                  {title(ask.closing)}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <dl className="space-y-1 rounded-3xl bg-background px-[18px] py-3 text-base">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Valor</dt>
                  <dd className="font-bold">{formatBRL(ask.closing.totalCents)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="shrink-0 text-muted-foreground">
                    Chave Pix ({pixTypeName(pixTypeOf(ownerSettings))})
                  </dt>
                  <dd className="min-w-0 text-right font-bold break-all">{ownerSettings.pixKey}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="shrink-0 text-muted-foreground">Nome</dt>
                  <dd className="min-w-0 text-right font-bold break-words">
                    {ownerSettings.receiver}
                  </dd>
                </div>
              </dl>
              <p role="status" className="min-h-6 text-center text-[15px] font-semibold text-brand">
                {copied ? "Chave copiada" : ""}
              </p>
              <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
                <button
                  type="button"
                  onClick={() => void copyKey()}
                  className={`${appMainButtonClass} flex items-center justify-center gap-2`}
                >
                  <Copy className="size-5" strokeWidth={2} />
                  Copiar chave
                </button>
                <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
              </AlertDialogFooter>
            </>
          )}
          {ask?.kind === "avisar" && (
            <>
              <AlertDialogHeader className="space-y-2 text-left">
                <AlertDialogTitle className="text-[22px] font-bold">
                  Avisar a Zupt que você pagou?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-base text-muted-foreground">
                  {title(ask.closing)}: {formatBRL(ask.closing.totalCents)}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
                <AlertDialogAction
                  className={appMainButtonClass}
                  onClick={() => informCommission(ask.closing.key)}
                >
                  Avisar
                </AlertDialogAction>
                <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </PanelCard>
  );
}
