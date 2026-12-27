import { clockNow } from "@/lib/clock";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ClipboardList, Search } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import {
  AdminGate,
  AdminLayout,
  AdminTable,
  DownloadButton,
  EmptyList,
  FilterChips,
  OrderCards,
  OrderStatusChip,
  PanelCard,
  StoreSelect,
  ShowMore,
} from "@/components/Admin";
import { useListPage } from "@/components/useListPage";
import { useApp } from "@/components/AppProvider";
import { TextField } from "@/components/Field";
import { orderFilters, ordersIn, type OrderFilter } from "@/lib/admin";
import { formatBRL, paymentLabelOf } from "@/lib/cart";
import { getStore } from "@/lib/catalog";
import { downloadCsv } from "@/lib/download";
import {
  csvName,
  orderDateTime,
  ordersCsv,
  ordersInPeriod,
  periods,
  searchOrders,
  type PeriodId,
} from "@/lib/finance";
import { pageHead } from "@/lib/head";

const filterIds = orderFilters.map((filter) => filter.id) as [OrderFilter, ...OrderFilter[]];
const periodIds = periods.map((period) => period.id) as [PeriodId, ...PeriodId[]];

export const Route = createFileRoute("/admin/pedidos")({
  // Starts at "Em andamento", every store and "Tudo" (tela 43).
  validateSearch: z.object({
    filtro: z.enum(filterIds).optional().catch(undefined),
    loja: z.string().max(80).optional().catch(undefined),
    periodo: z.enum(periodIds).optional().catch(undefined),
    busca: z.string().max(60).optional().catch(undefined),
  }),
  head: () => pageHead("Pedidos | Painel da Zupt", "Todos os pedidos da Zupt.", true),
  component: AdminOrdersPage,
});

/** Tela 43 — Pedidos (lado do dono). The owner sees every order but moves none. */
function AdminOrdersPage() {
  return (
    <AdminGate back="/admin/pedidos">
      <AdminOrders />
    </AdminGate>
  );
}

type Choice = { filtro: OrderFilter; loja: string; periodo: PeriodId; busca: string };

function AdminOrders() {
  const search = Route.useSearch();
  const { orders, catalog } = useApp();
  const navigate = useNavigate();
  const [text, setText] = useState(search.busca ?? "");
  const choice: Choice = {
    filtro: search.filtro ?? "em-andamento",
    // A store that is not in the Zupt counts as "Todas".
    loja: search.loja && getStore(search.loja, catalog) ? search.loja : "",
    // Etapa 54: it starts in Hoje (the list of every day is long with the banco).
    periodo: search.periodo ?? "hoje",
    busca: text,
  };
  // Search, store and period first; the filters count inside them.
  const chosen = searchOrders(
    ordersInPeriod(
      choice.loja ? orders.filter((order) => order.storeSlug === choice.loja) : orders,
      choice.periodo,
      clockNow(),
    ),
    text,
    catalog,
  );
  const list = ordersIn(chosen, choice.filtro);
  // Etapa 54: a long list shows a part at a time.
  const page = useListPage(list, `${choice.filtro}|${choice.loja}|${choice.periodo}|${text}`);
  const storeName = (slug: string) => getStore(slug, catalog)?.name ?? "Loja";

  const go = (next: Choice) =>
    void navigate({
      to: "/admin/pedidos",
      search: {
        ...(next.filtro !== "em-andamento" ? { filtro: next.filtro } : {}),
        ...(next.loja ? { loja: next.loja } : {}),
        ...(next.periodo !== "hoje" ? { periodo: next.periodo } : {}),
        ...(next.busca.trim() ? { busca: next.busca } : {}),
      },
      replace: true,
    });

  return (
    <AdminLayout active="pedidos" title="Pedidos">
      <PanelCard>
        <div className="space-y-3 lg:space-y-4">
          <div className="grid gap-3 lg:grid-cols-[minmax(0,28rem)_16rem] lg:gap-4">
            <TextField
              label="Buscar"
              icon={Search}
              type="search"
              placeholder="Número, loja ou cliente"
              maxLength={60}
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                go({ ...choice, busca: event.target.value });
              }}
            />
            <StoreSelect
              stores={catalog.stores}
              value={choice.loja}
              onPick={(loja) => go({ ...choice, loja })}
            />
          </div>
          <div>
            <p className="mb-2 text-[15px] font-bold">Período</p>
            <div className="-mx-5 lg:mx-0">
              <FilterChips
                label="Período"
                options={periods.map((one) => ({ id: one.id, name: one.name }))}
                value={choice.periodo}
                onPick={(periodo) => go({ ...choice, periodo })}
              />
            </div>
          </div>
          <div className="-mx-5 lg:mx-0">
            <FilterChips
              options={orderFilters.map((one) => ({
                id: one.id,
                name: one.name,
                count: ordersIn(chosen, one.id).length,
              }))}
              value={choice.filtro}
              onPick={(filtro) => go({ ...choice, filtro })}
            />
          </div>
          {/* Etapa 19: the orders of the table, with the search and the filters. */}
          {list.length > 0 && (
            <DownloadButton
              onClick={() => downloadCsv(csvName("pedidos", clockNow()), ordersCsv(list, catalog))}
            />
          )}
        </div>

        {list.length === 0 ? (
          <EmptyList
            icon={<ClipboardList className="size-8" strokeWidth={1.75} />}
            text="Nenhum pedido aqui."
          />
        ) : (
          <div className="mt-2 lg:mt-4">
            <AdminTable
              label="Pedidos"
              rows={page.rows}
              rowKey={(order) => order.number}
              open={(order) =>
                void navigate({ to: "/admin/pedidos/$numero", params: { numero: order.number } })
              }
              columns={[
                {
                  name: "Pedido",
                  cell: (order) => (
                    <Link
                      to="/admin/pedidos/$numero"
                      params={{ numero: order.number }}
                      className="font-bold"
                    >
                      {order.number}
                    </Link>
                  ),
                },
                {
                  name: "Dia e hora",
                  cell: (order) => (
                    <span className="whitespace-nowrap">{orderDateTime(order)}</span>
                  ),
                },
                { name: "Loja", cell: (order) => storeName(order.storeSlug) },
                { name: "Cliente", cell: (order) => order.customer?.name ?? "Cliente" },
                {
                  name: "Pagamento",
                  cell: (order) => (
                    <span className="whitespace-nowrap">
                      {paymentLabelOf(order.payment.method, order.pickup === true)}
                    </span>
                  ),
                },
                { name: "Total", end: true, cell: (order) => formatBRL(order.totalCents) },
                { name: "Etapa", cell: (order) => <OrderStatusChip status={order.status} /> },
              ]}
            />
            <OrderCards orders={page.rows} />
            <ShowMore page={page} />
          </div>
        )}
      </PanelCard>
    </AdminLayout>
  );
}
