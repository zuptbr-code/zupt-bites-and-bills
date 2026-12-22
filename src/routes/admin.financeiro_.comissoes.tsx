import { clockNow } from "@/lib/clock";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Wallet } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import {
  AdminGate,
  AdminLayout,
  AdminTable,
  ClosingChip,
  DownloadButton,
  EmptyList,
  FilterChips,
  PanelCard,
  StatCard,
  StoreSelect,
} from "@/components/Admin";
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
import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { formatBRL } from "@/lib/cart";
import { getStore } from "@/lib/catalog";
import { dayKey } from "@/lib/dates";
import { downloadCsv } from "@/lib/download";
import {
  closingFilters,
  closingMonth,
  closingTitle,
  closingNumbers,
  closingsCsv,
  commissionWays,
  csvName,
  filterClosings,
  fullDate,
  type Closing,
  type ClosingFilterId,
  type CommissionWay,
} from "@/lib/finance";
import { pageHead } from "@/lib/head";

const filterIds = closingFilters.map((one) => one.id) as [ClosingFilterId, ...ClosingFilterId[]];

export const Route = createFileRoute("/admin/financeiro_/comissoes")({
  // Starts at "Todas" and every store; Visão geral and Loja open it in the right filter.
  validateSearch: z.object({
    filtro: z.enum(filterIds).optional().catch(undefined),
    loja: z.string().max(80).optional().catch(undefined),
  }),
  head: () =>
    pageHead("Comissões | Painel da Zupt", "Os fechamentos da comissão de cada loja.", true),
  component: AdminCommissionsPage,
});

/** Tela 51 — Comissões, Etapa 20. */
function AdminCommissionsPage() {
  return (
    <AdminGate back="/admin/financeiro/comissoes">
      <AdminCommissions />
    </AdminGate>
  );
}

const count = (value: number, one: string, many: string) =>
  value === 1 ? `1 ${one}` : `${value} ${many}`;

type Choice = { filtro: ClosingFilterId; loja: string };
type Ask = { kind: "receber" | "desfazer"; closing: Closing };

const wayName = Object.fromEntries(commissionWays.map((way) => [way.id, way.name])) as Record<
  CommissionWay,
  string
>;

function AdminCommissions() {
  const search = Route.useSearch();
  const { closings, catalog, receiveCommission, undoCommission, notify } = useApp();
  const navigate = useNavigate();
  const now = clockNow();
  const [ask, setAsk] = useState<Ask | null>(null);
  const [way, setWay] = useState<CommissionWay>("pix");
  const choice: Choice = {
    filtro: search.filtro ?? "todas",
    // A store that is not in the Zupt counts as "Todas".
    loja: search.loja && getStore(search.loja, catalog) ? search.loja : "",
  };
  // The store first; the numbers and the filters count inside it.
  const chosen = choice.loja
    ? closings.filter((closing) => closing.storeSlug === choice.loja)
    : closings;
  const list = filterClosings(chosen, choice.filtro);
  const numbers = closingNumbers(chosen, now);

  const go = (next: Choice) =>
    void navigate({
      to: "/admin/financeiro/comissoes",
      search: {
        ...(next.filtro !== "todas" ? { filtro: next.filtro } : {}),
        ...(next.loja ? { loja: next.loja } : {}),
      },
      replace: true,
    });

  const open = (kind: Ask["kind"], closing: Closing) => {
    setWay("pix");
    setAsk({ kind, closing });
  };

  const action = (closing: Closing, wide = false) => {
    const size = `h-11 items-center justify-center rounded-full px-4 text-[15px] font-bold whitespace-nowrap ${wide ? "flex w-full" : "inline-flex"}`;
    if (closing.status === "a-pagar" || closing.status === "vencida") {
      return (
        <button
          type="button"
          onClick={() => open("receber", closing)}
          className={`${size} bg-primary text-primary-foreground`}
        >
          Marcar como recebida
        </button>
      );
    }
    if (closing.status === "paga") {
      return (
        <button
          type="button"
          onClick={() => open("desfazer", closing)}
          className={`${size} border-2 border-border`}
        >
          Desfazer recebimento
        </button>
      );
    }
    return null;
  };

  const situation = (closing: Closing) => (
    <span className="flex flex-col items-start gap-1">
      <ClosingChip status={closing.status} />
      {closing.informed && closing.status !== "paga" && (
        <span className="text-sm text-muted-foreground">
          Pagamento informado em {fullDate(closing.informed)}
        </span>
      )}
    </span>
  );

  // Etapa 42: "Mensalidade e comissão de …" when the closing has a mensalidade.
  const title = (closing: Closing) => `${closingTitle(closing)} — ${closing.storeName}`;
  const received = (closing: Closing) =>
    closing.monthlyCents > 0 && closing.commissionCents > 0
      ? "Mensalidade e comissão recebidas"
      : closing.monthlyCents > 0
        ? "Mensalidade recebida"
        : "Comissão recebida";

  return (
    <AdminLayout active="comissoes" title="Comissões">
      <main className="space-y-6">
        <PanelCard title="Números">
          <div className="grid gap-3 lg:grid-cols-4">
            <StatCard
              label="A receber"
              value={formatBRL(numbers.toReceiveCents)}
              note="A pagar e vencidas"
              strong
            />
            <StatCard label="Vencido" value={formatBRL(numbers.overdueCents)} />
            <StatCard label="Recebido neste mês" value={formatBRL(numbers.receivedCents)} />
            <StatCard
              label="Em aberto"
              value={formatBRL(numbers.openCents)}
              note="O mês atual, ainda somando"
            />
          </div>
        </PanelCard>

        <PanelCard title="Fechamentos">
          <div className="space-y-3 lg:space-y-4">
            <div className="lg:max-w-[16rem]">
              <StoreSelect
                stores={catalog.stores}
                value={choice.loja}
                onPick={(loja) => go({ ...choice, loja })}
              />
            </div>
            <div className="-mx-5 lg:mx-0">
              <FilterChips
                options={closingFilters.map((one) => ({
                  id: one.id,
                  name: one.name,
                  count: filterClosings(chosen, one.id).length,
                }))}
                value={choice.filtro}
                onPick={(filtro) => go({ ...choice, filtro })}
              />
            </div>
            {list.length > 0 && (
              <DownloadButton
                onClick={() => downloadCsv(csvName("comissoes", now), closingsCsv(list))}
              />
            )}
          </div>

          {list.length === 0 ? (
            <EmptyList
              icon={<Wallet className="size-8" strokeWidth={1.75} />}
              text="Nenhum fechamento aqui."
            />
          ) : (
            <div className="mt-4">
              <AdminTable
                label="Fechamentos"
                rows={list}
                rowKey={(closing) => closing.key}
                columns={[
                  { name: "Mês", cell: (closing) => closingMonth(closing.month) },
                  {
                    name: "Loja",
                    cell: (closing) => <span className="font-bold">{closing.storeName}</span>,
                  },
                  // Etapa 42: the delivered orders go under the items, so Mensalidade and
                  // Total fit in the table at 1366 px.
                  {
                    name: "Vendido em itens",
                    end: true,
                    cell: (c) => (
                      <span className="flex flex-col items-end">
                        {formatBRL(c.itemsCents)}
                        <span className="text-sm whitespace-nowrap text-muted-foreground">
                          {count(c.delivered, "pedido entregue", "pedidos entregues")}
                        </span>
                      </span>
                    ),
                  },
                  { name: "Comissão", end: true, cell: (c) => formatBRL(c.commissionCents) },
                  {
                    name: "Mensalidade",
                    end: true,
                    cell: (c) => (c.monthlyCents > 0 ? formatBRL(c.monthlyCents) : "—"),
                  },
                  {
                    name: "Total",
                    end: true,
                    cell: (c) => <span className="font-bold">{formatBRL(c.totalCents)}</span>,
                  },
                  { name: "Vencimento", cell: (closing) => fullDate(closing.due) },
                  { name: "Situação", cell: situation },
                  { name: "Recebimento", end: true, cell: (closing) => action(closing) },
                ]}
              />
              <ul className="divide-y divide-border lg:hidden">
                {list.map((closing) => (
                  <li key={closing.key} className="space-y-2 py-4">
                    <p className="text-[17px] leading-snug font-bold">
                      {closingMonth(closing.month)} · {closing.storeName}
                    </p>
                    <p className="text-[15px] leading-snug text-muted-foreground">
                      {count(closing.delivered, "pedido entregue", "pedidos entregues")} ·{" "}
                      {formatBRL(closing.itemsCents)} em itens
                    </p>
                    {closing.monthlyCents > 0 && (
                      <p className="text-[15px] leading-snug text-muted-foreground">
                        Comissão {formatBRL(closing.commissionCents)} · Mensalidade{" "}
                        {formatBRL(closing.monthlyCents)}
                      </p>
                    )}
                    <p className="text-[15px] leading-snug">
                      {closing.monthlyCents > 0 ? "Total" : "Comissão"}{" "}
                      <span className="font-bold">{formatBRL(closing.totalCents)}</span>
                      <span className="text-muted-foreground">
                        {" "}
                        · Vencimento {fullDate(closing.due)}
                      </span>
                    </p>
                    {situation(closing)}
                    {action(closing, true)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </PanelCard>
      </main>

      <AlertDialog
        open={ask !== null}
        onOpenChange={(value) => {
          if (!value) setAsk(null);
        }}
      >
        <AlertDialogContent className={appDialogClass}>
          {ask?.kind === "receber" && (
            <>
              <AlertDialogHeader className="space-y-2 text-left">
                <AlertDialogTitle className="text-[22px] font-bold">
                  Marcar como recebida?
                </AlertDialogTitle>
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
                  <dt className="text-muted-foreground">Dia</dt>
                  <dd className="font-bold">Hoje, {fullDate(dayKey(now))}</dd>
                </div>
              </dl>
              <fieldset>
                <legend className="text-[15px] font-bold">Forma</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {commissionWays.map((one) => (
                    <label
                      key={one.id}
                      className={`flex h-11 cursor-pointer items-center rounded-full border px-4 text-[15px] font-semibold has-focus-visible:ring-2 has-focus-visible:ring-ring ${way === one.id ? "border-brand bg-brand text-brand-foreground" : "border-border bg-card"}`}
                    >
                      <input
                        type="radio"
                        name="forma"
                        value={one.id}
                        checked={way === one.id}
                        onChange={() => setWay(one.id)}
                        className="sr-only"
                      />
                      {one.name}
                    </label>
                  ))}
                </div>
              </fieldset>
              <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
                <AlertDialogAction
                  className={appMainButtonClass}
                  onClick={() => {
                    if (receiveCommission(ask.closing.key, way)) {
                      notify(received(ask.closing), `${title(ask.closing)} está em Pagas.`);
                    }
                  }}
                >
                  Confirmar
                </AlertDialogAction>
                <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
              </AlertDialogFooter>
            </>
          )}
          {ask?.kind === "desfazer" && (
            <>
              <AlertDialogHeader className="space-y-2 text-left">
                <AlertDialogTitle className="text-[22px] font-bold">
                  Desfazer o recebimento?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-base text-muted-foreground">
                  {title(ask.closing)}
                  {ask.closing.received &&
                    `, recebida em ${fullDate(ask.closing.received.day)} (${wayName[ask.closing.received.way]})`}
                  . Ela volta a ficar sem pagar e sai dos Lançamentos.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
                <AlertDialogAction
                  className={appMainButtonClass}
                  onClick={() => {
                    if (undoCommission(ask.closing.key)) {
                      notify(
                        "Recebimento desfeito",
                        `${title(ask.closing)} voltou a ficar sem pagar.`,
                      );
                    }
                  }}
                >
                  Desfazer
                </AlertDialogAction>
                <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
