import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight, Store as StoreIcon } from "lucide-react";
import { z } from "zod";

import { AdminGate, AdminNav, StatusChip } from "@/components/Admin";
import { useApp } from "@/components/AppProvider";
import { Picture } from "@/components/Picture";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { storeFilters, storesIn } from "@/lib/admin";
import { pageHead } from "@/lib/head";
import { salesOf } from "@/lib/sales";

const filterIds = storeFilters.map((filter) => filter.id) as [
  (typeof storeFilters)[number]["id"],
  ...(typeof storeFilters)[number]["id"][],
];

export const Route = createFileRoute("/admin/lojas")({
  // Starts at "Todas"; Início opens it at "Aguardando aprovação" (tela 40).
  validateSearch: z.object({ filtro: z.enum(filterIds).optional().catch(undefined) }),
  head: () => pageHead("Lojas | Painel da Zupt", "Aprove e acompanhe as lojas da Zupt.", true),
  component: AdminStoresPage,
});

/** Tela 41 — Lojas (lado do dono). */
function AdminStoresPage() {
  return (
    <AdminGate back="/admin/lojas">
      <AdminStores />
    </AdminGate>
  );
}

function AdminStores() {
  const { filtro } = Route.useSearch();
  const filter = filtro ?? "todas";
  const { catalog, orders } = useApp();
  const navigate = useNavigate();
  const stores = storesIn(catalog, filter);

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-28">
      <ScreenHeader title="Lojas" subtitle="Painel da Zupt">
        <Link to="/" aria-label="Voltar às compras" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      <div
        role="group"
        aria-label="Filtros"
        className="flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
      >
        {storeFilters.map((one) => {
          const on = one.id === filter;
          const count = storesIn(catalog, one.id).length;
          return (
            <button
              key={one.id}
              type="button"
              aria-pressed={on}
              onClick={() =>
                void navigate({
                  to: "/admin/lojas",
                  search: one.id === "todas" ? {} : { filtro: one.id },
                  replace: true,
                })
              }
              className={`h-11 shrink-0 rounded-full border px-4 text-[15px] font-semibold whitespace-nowrap ${on ? "border-brand bg-brand text-brand-foreground" : "border-border bg-card"}`}
            >
              {one.name} ({count})
            </button>
          );
        })}
      </div>

      <main className="px-5">
        {stores.length === 0 ? (
          <div className="flex flex-col items-center pt-14 text-center">
            <span className="flex size-[72px] items-center justify-center rounded-full bg-tint-mint text-brand">
              <StoreIcon className="size-8" strokeWidth={1.75} />
            </span>
            <h2 className="mt-5 text-[22px] font-bold">Nenhuma loja aqui.</h2>
          </div>
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {stores.map((store) => {
              const delivered = salesOf(orders, store.slug).orders.length;
              return (
                <li key={store.slug}>
                  <Link
                    to="/admin/lojas/$loja"
                    params={{ loja: store.slug }}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-3.5"
                  >
                    <Picture
                      src={store.photo}
                      alt={store.alt}
                      width={72}
                      height={72}
                      loading="lazy"
                      className="size-[72px] rounded-[20px] object-cover"
                    />
                    <span className="min-w-0 leading-snug">
                      <span className="block truncate text-lg font-bold">{store.name}</span>
                      <span className="block truncate text-[15px] text-muted-foreground">
                        {store.kind}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <StatusChip status={store.status} />
                        <span className="text-sm text-muted-foreground">
                          {delivered === 1 ? "1 pedido entregue" : `${delivered} pedidos entregues`}
                        </span>
                      </span>
                    </span>
                    <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </main>

      <AdminNav active="lojas" />
    </div>
  );
}
