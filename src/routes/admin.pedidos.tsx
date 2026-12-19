import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight, ClipboardList } from "lucide-react";
import { z } from "zod";

import { AdminGate, AdminNav, EmptyList, FilterChips } from "@/components/Admin";
import { useApp } from "@/components/AppProvider";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { orderFilters, orderWhen, ordersIn } from "@/lib/admin";
import { formatBRL } from "@/lib/cart";
import { getStore } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { dateLabel, statusName } from "@/lib/orders";

const filterIds = orderFilters.map((filter) => filter.id) as [
  (typeof orderFilters)[number]["id"],
  ...(typeof orderFilters)[number]["id"][],
];

export const Route = createFileRoute("/admin/pedidos")({
  // Starts at "Em andamento" (tela 43).
  validateSearch: z.object({ filtro: z.enum(filterIds).optional().catch(undefined) }),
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

function AdminOrders() {
  const { filtro } = Route.useSearch();
  const filter = filtro ?? "em-andamento";
  const { orders, catalog } = useApp();
  const navigate = useNavigate();
  const list = ordersIn(orders, filter);
  const today = dateLabel(new Date());

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-28">
      <ScreenHeader title="Pedidos" subtitle="Painel da Zupt">
        <Link to="/" aria-label="Voltar às compras" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      <FilterChips
        options={orderFilters.map((one) => ({
          id: one.id,
          name: one.name,
          count: ordersIn(orders, one.id).length,
        }))}
        value={filter}
        onPick={(id) =>
          void navigate({
            to: "/admin/pedidos",
            search: id === "em-andamento" ? {} : { filtro: id },
            replace: true,
          })
        }
      />

      <main className="px-5">
        {list.length === 0 ? (
          <EmptyList
            icon={<ClipboardList className="size-8" strokeWidth={1.75} />}
            text="Nenhum pedido aqui."
          />
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {list.map((order) => (
              <li key={order.number}>
                <Link
                  to="/admin/pedidos/$numero"
                  params={{ numero: order.number }}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-4"
                >
                  <span className="min-w-0 leading-snug">
                    <span className="block truncate text-[17px] font-bold">
                      Pedido {order.number}
                      <span className="font-medium text-muted-foreground">
                        {" "}
                        · {orderWhen(order, today)}
                      </span>
                    </span>
                    <span className="block truncate text-[15px] text-muted-foreground">
                      {getStore(order.storeSlug, catalog)?.name ?? "Loja"} ·{" "}
                      {order.customer?.name ?? "Cliente"}
                    </span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-7 items-center rounded-full bg-tint-mint px-3 text-sm font-semibold text-brand">
                        {statusName[order.status]}
                      </span>
                      <span className="text-[15px] font-bold">{formatBRL(order.totalCents)}</span>
                    </span>
                  </span>
                  <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>

      <AdminNav active="pedidos" />
    </div>
  );
}
