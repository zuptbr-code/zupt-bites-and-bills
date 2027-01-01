import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight, Search, Store as StoreIcon } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import {
  AdminGate,
  AdminLayout,
  AdminTable,
  CityLoading,
  CitySelect,
  CityTagChip,
  EmptyList,
  FilterChips,
  LinkOnlyChip,
  PanelCard,
  StatusChip,
} from "@/components/Admin";
import { useApp } from "@/components/AppProvider";
import { TextField } from "@/components/Field";
import { Picture } from "@/components/Picture";
import { useAdminCity, useStoreCityTag } from "@/components/useCities";
import { storeFilters, storesIn, type StoreFilter } from "@/lib/admin";
import { formatBRL } from "@/lib/cart";
import { isLinkOnly } from "@/lib/catalog";
import { salesTotals, searchStores } from "@/lib/finance";
import { pageHead } from "@/lib/head";

const filterIds = storeFilters.map((filter) => filter.id) as [StoreFilter, ...StoreFilter[]];

export const Route = createFileRoute("/admin/lojas")({
  // Starts at "Todas"; Visão geral opens it at "Aguardando aprovação" (tela 40).
  validateSearch: z.object({
    filtro: z.enum(filterIds).optional().catch(undefined),
    // Etapa 113: the city of the stores (its number in the list), with the rule of the cities on.
    cidade: z.number().int().positive().optional().catch(undefined),
    busca: z.string().max(60).optional().catch(undefined),
  }),
  head: () => pageHead("Lojas | Painel da Zupz", "Aprove e acompanhe as lojas da Zupz.", true),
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
  const { filtro, cidade, busca } = Route.useSearch();
  const filter = filtro ?? "todas";
  const { catalog, orders } = useApp();
  const navigate = useNavigate();
  // The field keeps what is typed; the address keeps it too, for coming back from a store.
  const [text, setText] = useState(busca ?? "");
  // Etapa 113: the stores of the city chosen (undefined while the cities load).
  const city = useAdminCity(catalog.stores, cidade);
  const chosenCity = city.city?.code ?? null;
  const found = { ...catalog, stores: searchStores(city.stores ?? [], text) };
  const stores = storesIn(found, filter);
  const salesOf = (slug: string) => salesTotals(orders.filter((order) => order.storeSlug === slug));
  // Etapa 111: the city of each store, marked when it is not liberated, paused or not in the list.
  const cityTag = useStoreCityTag(catalog.stores.map((store) => store.address));

  const go = (next: { filtro: StoreFilter; cidade: number | null; busca: string }) =>
    void navigate({
      to: "/admin/lojas",
      search: {
        ...(next.filtro !== "todas" ? { filtro: next.filtro } : {}),
        ...(next.cidade !== null ? { cidade: next.cidade } : {}),
        ...(next.busca.trim() ? { busca: next.busca } : {}),
      },
      replace: true,
    });

  return (
    <AdminLayout active="lojas" title="Lojas">
      <PanelCard>
        <div className="space-y-3 lg:space-y-4">
          <div
            className={
              city.on ? "grid gap-3 lg:grid-cols-[minmax(0,28rem)_16rem] lg:gap-4" : "lg:max-w-md"
            }
          >
            <TextField
              label="Buscar"
              icon={Search}
              type="search"
              placeholder="Nome da loja"
              maxLength={60}
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                go({ filtro: filter, cidade: chosenCity, busca: event.target.value });
              }}
            />
            {city.on && (
              <CitySelect
                cities={city.choices}
                value={chosenCity}
                onPick={(next) => go({ filtro: filter, cidade: next, busca: text })}
              />
            )}
          </div>
          <div className="-mx-5 lg:mx-0">
            <FilterChips
              options={storeFilters.map((one) => ({
                id: one.id,
                name: one.name,
                count: storesIn(found, one.id).length,
              }))}
              value={filter}
              onPick={(id) => go({ filtro: id, cidade: chosenCity, busca: text })}
            />
          </div>
        </div>

        {city.stores === undefined ? (
          <CityLoading />
        ) : stores.length === 0 ? (
          <EmptyList
            icon={<StoreIcon className="size-8" strokeWidth={1.75} />}
            text="Nenhuma loja aqui."
          />
        ) : (
          <div className="mt-2 lg:mt-4">
            <AdminTable
              label="Lojas"
              rows={stores}
              rowKey={(store) => store.slug}
              open={(store) =>
                void navigate({ to: "/admin/lojas/$loja", params: { loja: store.slug } })
              }
              columns={[
                {
                  name: "Loja",
                  cell: (store) => (
                    <Link
                      to="/admin/lojas/$loja"
                      params={{ loja: store.slug }}
                      className="flex items-center gap-3 font-bold"
                    >
                      <Picture
                        src={store.photo}
                        alt={store.alt}
                        width={44}
                        height={44}
                        loading="lazy"
                        className="size-11 shrink-0 rounded-xl object-cover"
                      />
                      {store.name}
                    </Link>
                  ),
                },
                { name: "Tipo", cell: (store) => store.kind },
                {
                  name: "Cidade",
                  cell: (store) => {
                    const tag = cityTag(store.address);
                    return (
                      <span className="flex flex-col items-start gap-1">
                        {store.address?.city.trim() || "—"}
                        {tag && <CityTagChip tag={tag} />}
                      </span>
                    );
                  },
                },
                {
                  name: "Situação",
                  // Etapa 114: the mark "Só pelo link" below, when the store turned it on.
                  cell: (store) =>
                    isLinkOnly(store) ? (
                      <span className="flex flex-col items-start gap-1">
                        <StatusChip status={store.status} />
                        <LinkOnlyChip />
                      </span>
                    ) : (
                      <StatusChip status={store.status} />
                    ),
                },
                { name: "Aberta ou fechada", cell: (store) => (store.open ? "Aberta" : "Fechada") },
                {
                  name: "Pedidos entregues",
                  end: true,
                  cell: (store) => String(salesOf(store.slug).delivered),
                },
                {
                  name: "Vendido em itens",
                  end: true,
                  cell: (store) => formatBRL(salesOf(store.slug).itemsCents),
                },
                {
                  name: "Comissão",
                  end: true,
                  cell: (store) => formatBRL(salesOf(store.slug).zuptCents),
                },
              ]}
            />

            <ul className="divide-y divide-border lg:hidden">
              {stores.map((store) => {
                const delivered = salesOf(store.slug).delivered;
                const city = store.address?.city.trim();
                const tag = cityTag(store.address);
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
                          {city ? `${store.kind} · ${city}` : store.kind}
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                          <StatusChip status={store.status} />
                          {tag && <CityTagChip tag={tag} />}
                          {isLinkOnly(store) && <LinkOnlyChip />}
                          <span className="text-sm text-muted-foreground">
                            {delivered === 1
                              ? "1 pedido entregue"
                              : `${delivered} pedidos entregues`}
                          </span>
                        </span>
                      </span>
                      <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </PanelCard>
    </AdminLayout>
  );
}
