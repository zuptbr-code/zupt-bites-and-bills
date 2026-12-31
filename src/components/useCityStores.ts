// Etapa 112 (docs/plano-cidades.md, seção 4): as lojas da cidade do cliente, para o Início, a
// Buscar, os Favoritos e o "Repetir"; a página da loja enquanto a cidade dela está liberada (D5);
// a taxa do bairro só dentro da cidade da loja.
import { useMemo } from "react";

import { useApp } from "@/components/AppProvider";
import { getStore } from "@/lib/catalog";
import { feeDistrict, storeCityOpen, storeInClientCity } from "@/lib/cidades";
import type { Store } from "@/lib/sample-data";

/**
 * The stores of the customer's city: `shows` for Início, Buscar and Favoritos, `repeats` for
 * "Repetir". With the rule of the cities off, every store, as before.
 */
export function useCityStores() {
  const { cities, catalog } = useApp();
  const { client, rows, list } = cities;
  return useMemo(() => {
    const shows = (store: Pick<Store, "address">) =>
      storeInClientCity(store.address, client, rows, list);
    return {
      all: client.kind === "todas",
      shows,
      repeats: (storeSlug: string) => {
        if (client.kind === "todas") return true;
        const store = getStore(storeSlug, catalog);
        return store !== undefined && shows(store);
      },
      loading: client.kind === "carregando",
      /** Reads the cities again when the last reading is more than 30 seconds old. */
      refresh: cities.refresh,
    };
  }, [client, rows, list, catalog, cities.refresh]);
}

/** True when CityBlock shows something in place of the stores. */
export function useCityBlocks() {
  const { client } = useApp().cities;
  return (
    client.kind === "carregando" ||
    client.kind === "escolher" ||
    client.kind === "sem-cidade" ||
    (client.kind === "cidade" && client.state !== "liberada")
  );
}

/**
 * The page of a store (its link, WhatsApp, cartaz and QR code) opens for anyone while the store's
 * city is liberated (D5), or with the rule off. `undefined`: still reading the cities.
 */
export function useStoreCityOpen(store: Pick<Store, "address"> | undefined) {
  const { rows, list, listFailed } = useApp().cities;
  if (!store) return true;
  return storeCityOpen(store.address, rows, listFailed ? "erro" : list);
}

/** The bairro for the delivery fee of this store: only an address in the store's city counts. */
export function useFeeDistrict(store: Pick<Store, "address">) {
  const { cities, address } = useApp();
  return feeDistrict(store, address, cities.rows, cities.list);
}
