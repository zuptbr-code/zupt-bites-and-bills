// Etapa 111 (docs/plano-cidades.md): as cidades do banco (liberadas e pausadas), lidas uma vez e
// divididas entre as telas da mesma área; lidas de novo quando a tela abre depois de 30 segundos.
import { useEffect, useState, useSyncExternalStore } from "react";

import {
  citiesRuleOn,
  loadCityList,
  needsCityList,
  storeCityNotice,
  storeCityTag,
  type City,
  type CityRow,
} from "@/lib/cidades";
import { loadCityRowsDb, type CityRowsAnswer } from "@/lib/cidades-db";
import type { StoreAddress } from "@/lib/sample-data";
import type { SupabaseArea } from "@/lib/supabase";

type Entry = { answer: CityRowsAnswer | null; at: number };

const EMPTY: Entry = { answer: null, at: 0 };
const FRESH_MS = 30_000;
const entries = new Map<SupabaseArea, Entry>();
const loading = new Set<SupabaseArea>();
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function load(area: SupabaseArea) {
  if (loading.has(area)) return;
  loading.add(area);
  void loadCityRowsDb(area).then((answer) => {
    loading.delete(area);
    const before = entries.get(area)?.answer;
    // Without internet, the cities read before stay.
    entries.set(area, {
      answer: answer === "erro" && Array.isArray(before) ? before : answer,
      at: Date.now(),
    });
    emit();
  });
}

/** After the dono saves a city: the screens of the area show it at once. */
export function putCityRows(area: SupabaseArea, rows: CityRow[]) {
  entries.set(area, { answer: rows, at: Date.now() });
  emit();
}

/**
 * The cities of the banco for this area: null while the first reading is on its way; "sem-tabela"
 * in a banco without the cities (the banco de verdade until Etapa 113); "erro" without internet.
 */
export function useCityRows(area: SupabaseArea) {
  const entry = useSyncExternalStore(
    subscribe,
    () => entries.get(area) ?? EMPTY,
    () => EMPTY,
  );
  useEffect(() => {
    const now = entries.get(area);
    if (!now || Date.now() - now.at > FRESH_MS) load(area);
  }, [area]);
  return { answer: entry.answer, reload: () => load(area) };
}

/**
 * The list of the cities of Brazil (about 50 KB), read only when `wanted` (the window to pick a
 * city is open, or a store address was written by hand before Etapa 111): null while it loads,
 * "erro" when it could not.
 */
export function useCityList(wanted: boolean) {
  const [list, setList] = useState<City[] | null | "erro">(null);
  const [attempt, setAttempt] = useState(0);
  const loaded = Array.isArray(list);
  useEffect(() => {
    if (!wanted || loaded) return;
    let alive = true;
    loadCityList().then(
      (cities) => {
        if (alive) setList(cities);
      },
      () => {
        if (alive) setList("erro");
      },
    );
    return () => {
      alive = false;
    };
  }, [wanted, attempt, loaded]);
  return {
    list,
    retry: () => {
      setList(null);
      setAttempt((now) => now + 1);
    },
  };
}

/**
 * The mark of each store's city in the Painel da Zupt (Lojas and Loja): only when the rule of the
 * cities is on. The list of the cities is read only when a store's city was written by hand.
 */
export function useStoreCityTag(addresses: readonly (StoreAddress | null)[]) {
  const { answer } = useCityRows("dono");
  const rows = Array.isArray(answer) ? answer : null;
  const { list } = useCityList(citiesRuleOn(rows) && addresses.some(needsCityList));
  const cities = Array.isArray(list) ? list : null;
  return (address: StoreAddress | null) => storeCityTag(rows, address, cities);
}

/**
 * The notice of the Painel da loja when the store's city is not liberated or is paused; null when
 * the rule of the cities is off (a banco without cities, or no city liberated yet).
 */
export function useStoreCityNotice(address: StoreAddress | null) {
  const { answer } = useCityRows("loja");
  const rows = Array.isArray(answer) ? answer : null;
  const { list } = useCityList(citiesRuleOn(rows) && needsCityList(address));
  return storeCityNotice(rows, address, Array.isArray(list) ? list : null);
}
