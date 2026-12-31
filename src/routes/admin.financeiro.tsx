import { clockNow } from "@/lib/clock";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useId } from "react";
import { z } from "zod";

import {
  AdminGate,
  AdminLayout,
  AdminTable,
  CityLoading,
  CitySelect,
  DownloadButton,
  FilterChips,
  PanelCard,
  SalesChart,
  StatCard,
} from "@/components/Admin";
import { useApp } from "@/components/AppProvider";
import { boxClass } from "@/components/Field";
import { Picture } from "@/components/Picture";
import { useAdminCity } from "@/components/useCities";
import { formatBRL } from "@/lib/cart";
import { ordersOfStores } from "@/lib/cidades";
import { downloadCsv } from "@/lib/download";
import { dayKey } from "@/lib/dates";
import {
  checkDates,
  csvName,
  daysIn,
  financeNumbers,
  financePeriods,
  financeRange,
  ordersBetween,
  ordersCsv,
  salesByPayment,
  salesByStore,
  salesSeries,
  type FinancePeriodId,
} from "@/lib/finance";
import { pageHead } from "@/lib/head";
import { byNewest } from "@/lib/orders";

const periodIds = financePeriods.map((period) => period.id) as [
  FinancePeriodId,
  ...FinancePeriodId[],
];
const day = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional()
  .catch(undefined);

export const Route = createFileRoute("/admin/financeiro")({
  // Starts at "Este mês" (tela 50); "Escolher datas" keeps De and Até in the address.
  validateSearch: z.object({
    periodo: z.enum(periodIds).optional().catch(undefined),
    de: day,
    ate: day,
    // Etapa 113: the city of the stores (its number in the list), with the rule of the cities on.
    cidade: z.number().int().positive().optional().catch(undefined),
  }),
  head: () =>
    pageHead("Financeiro | Painel da Zupz", "Comissão, vendas e formas de pagamento.", true),
  component: AdminFinancePage,
});

/** Tela 50 — Financeiro (resumo), Etapa 19. */
function AdminFinancePage() {
  return (
    <AdminGate back="/admin/financeiro">
      <AdminFinance />
    </AdminGate>
  );
}

const count = (value: number, one: string, many: string) =>
  value === 1 ? `1 ${one}` : `${value} ${many}`;

function AdminFinance() {
  const search = Route.useSearch();
  const period = search.periodo ?? "este-mes";
  const dates = { from: search.de ?? "", to: search.ate ?? "" };
  const { orders, catalog } = useApp();
  const navigate = useNavigate();
  const now = clockNow();
  const today = dayKey(now);
  const range = financeRange(period, now, dates);
  const problem = period === "datas" ? checkDates(dates.from, dates.to) : null;
  // Etapa 113: the orders of the stores of the city chosen (none while the cities load).
  const city = useAdminCity(catalog.stores, search.cidade);
  const chosenCity = city.city?.code ?? null;
  const cityOrders =
    city.stores === undefined ? [] : city.city ? ordersOfStores(orders, city.stores) : orders;
  const chosen = range ? ordersBetween(cityOrders, range) : [];
  const numbers = financeNumbers(chosen);
  const fromId = useId();
  const toId = useId();

  const go = (next: {
    periodo: FinancePeriodId;
    de?: string;
    ate?: string;
    cidade?: number | null;
  }) => {
    const cidade = next.cidade === undefined ? chosenCity : next.cidade;
    void navigate({
      to: "/admin/financeiro",
      search: {
        ...(next.periodo !== "este-mes" ? { periodo: next.periodo } : {}),
        ...(next.periodo === "datas" && next.de ? { de: next.de } : {}),
        ...(next.periodo === "datas" && next.ate ? { ate: next.ate } : {}),
        ...(cidade !== null ? { cidade } : {}),
      },
      replace: true,
    });
  };

  const delivered = byNewest(chosen.filter((order) => order.status === "entregue"));

  return (
    <AdminLayout active="financeiro" title="Financeiro">
      <main className="space-y-6">
        <PanelCard>
          {city.on && (
            <div className="mb-4 lg:w-64">
              <CitySelect
                cities={city.choices}
                value={chosenCity}
                onPick={(cidade) => go({ periodo: period, de: dates.from, ate: dates.to, cidade })}
              />
            </div>
          )}
          <p className="mb-2 text-[15px] font-bold">Período</p>
          <div className="-mx-5 lg:mx-0">
            <FilterChips
              label="Período"
              options={financePeriods.map((one) => ({ id: one.id, name: one.name }))}
              value={period}
              onPick={(periodo) => go({ periodo, de: dates.from, ate: dates.to })}
            />
          </div>
          {period === "datas" && (
            <div className="mt-4">
              <div className="grid grid-cols-2 gap-3 lg:max-w-md">
                <div>
                  <label htmlFor={fromId} className="block text-[15px] font-bold">
                    De
                  </label>
                  <input
                    id={fromId}
                    type="date"
                    max={today}
                    value={dates.from}
                    aria-invalid={problem ? true : undefined}
                    onChange={(event) =>
                      go({ periodo: "datas", de: event.target.value, ate: dates.to })
                    }
                    className={`mt-2 h-[58px] w-full min-w-0 px-4 ${boxClass}`}
                  />
                </div>
                <div>
                  <label htmlFor={toId} className="block text-[15px] font-bold">
                    Até
                  </label>
                  <input
                    id={toId}
                    type="date"
                    max={today}
                    value={dates.to}
                    aria-invalid={problem ? true : undefined}
                    onChange={(event) =>
                      go({ periodo: "datas", de: dates.from, ate: event.target.value })
                    }
                    className={`mt-2 h-[58px] w-full min-w-0 px-4 ${boxClass}`}
                  />
                </div>
              </div>
              {problem && (
                <p role="alert" className="mt-2 text-sm font-semibold text-secondary-foreground">
                  {problem}
                </p>
              )}
            </div>
          )}
          {range && delivered.length > 0 && (
            <div className="mt-4">
              <DownloadButton
                onClick={() =>
                  downloadCsv(csvName("pedidos", now, city.city), ordersCsv(delivered, catalog))
                }
              />
            </div>
          )}
        </PanelCard>

        {range && city.stores === undefined && (
          <PanelCard>
            <CityLoading />
          </PanelCard>
        )}
        {range && city.stores !== undefined && (
          <>
            <PanelCard title="Números">
              <div className="grid gap-3 lg:grid-cols-3">
                <StatCard label="Comissão da Zupz" value={formatBRL(numbers.zuptCents)} strong />
                <StatCard label="Vendido em itens" value={formatBRL(numbers.itemsCents)} />
                <StatCard label="Pedidos entregues" value={String(numbers.delivered)} />
                <StatCard
                  label="Ticket médio"
                  value={numbers.ticketCents === null ? "—" : formatBRL(numbers.ticketCents)}
                />
                <StatCard
                  label="Taxas de entrega (das lojas)"
                  value={formatBRL(numbers.deliveryCents)}
                />
                <StatCard
                  label="Cancelados e recusados"
                  value={String(numbers.lost)}
                  note={`${formatBRL(numbers.lostItemsCents)} em itens`}
                />
              </div>
            </PanelCard>

            {delivered.length === 0 ? (
              <PanelCard>
                <p className="text-base text-muted-foreground">
                  Nenhum pedido entregue neste período.
                </p>
              </PanelCard>
            ) : (
              <>
                <PanelCard
                  title={
                    daysIn(range) > 62 ? "Vendido em itens por mês" : "Vendido em itens por dia"
                  }
                >
                  <SalesChart points={salesSeries(cityOrders, range)} />
                </PanelCard>

                <StoresPart rows={salesByStore(chosen, catalog)} />

                <PanelCard title="Por forma de pagamento">
                  <ul className="divide-y divide-border">
                    {salesByPayment(chosen).map((way) => (
                      <li
                        key={way.id}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-3 lg:grid-cols-[minmax(0,1fr)_10rem_10rem]"
                      >
                        <span className="text-base font-bold">{way.name}</span>
                        <span className="row-start-2 text-[15px] text-muted-foreground lg:row-start-auto lg:text-right">
                          {count(way.orders, "pedido", "pedidos")}
                        </span>
                        <span className="row-span-2 text-right text-base font-bold lg:row-span-1">
                          {formatBRL(way.cents)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-sm text-muted-foreground">O valor cobrado na entrega.</p>
                </PanelCard>
              </>
            )}
          </>
        )}
      </main>
    </AdminLayout>
  );
}

/** Por loja: a table on the computer and the cards on the phone; the row opens the Loja. */
function StoresPart({ rows }: { rows: ReturnType<typeof salesByStore> }) {
  const navigate = useNavigate();
  return (
    <PanelCard title="Por loja">
      <AdminTable
        label="Por loja"
        rows={rows}
        rowKey={(one) => one.store.slug}
        open={(one) =>
          void navigate({ to: "/admin/lojas/$loja", params: { loja: one.store.slug } })
        }
        columns={[
          {
            name: "Loja",
            cell: (one) => (
              <Link to="/admin/lojas/$loja" params={{ loja: one.store.slug }} className="font-bold">
                {one.store.name}
              </Link>
            ),
          },
          { name: "Pedidos entregues", end: true, cell: (one) => String(one.delivered) },
          { name: "Vendido em itens", end: true, cell: (one) => formatBRL(one.itemsCents) },
          { name: "Comissão", end: true, cell: (one) => formatBRL(one.zuptCents) },
          {
            name: "Ticket médio",
            end: true,
            cell: (one) => (one.ticketCents === null ? "—" : formatBRL(one.ticketCents)),
          },
          { name: "Parte do total", end: true, cell: (one) => one.share },
        ]}
      />
      <ul className="divide-y divide-border lg:hidden">
        {rows.map((one) => (
          <li key={one.store.slug}>
            <Link
              to="/admin/lojas/$loja"
              params={{ loja: one.store.slug }}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-3"
            >
              <Picture
                src={one.store.photo}
                alt={one.store.alt}
                width={56}
                height={56}
                loading="lazy"
                className="size-14 rounded-2xl object-cover"
              />
              <span className="min-w-0 leading-snug">
                <span className="block truncate text-[17px] font-bold">{one.store.name}</span>
                <span className="block text-[15px] text-muted-foreground">
                  {count(one.delivered, "pedido entregue", "pedidos entregues")} · {one.share}
                </span>
                <span className="block text-[15px] text-muted-foreground">
                  {formatBRL(one.itemsCents)} em itens
                </span>
                <span className="block text-[15px] text-muted-foreground">
                  Comissão {formatBRL(one.zuptCents)}
                </span>
              </span>
              <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
            </Link>
          </li>
        ))}
      </ul>
    </PanelCard>
  );
}
