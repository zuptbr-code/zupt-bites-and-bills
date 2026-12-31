// Etapa 111 (docs/plano-cidades.md): as cidades do banco (liberadas e pausadas), lidas uma vez e
// divididas entre as telas da mesma área; lidas de novo quando a tela abre depois de 30 segundos.
// Etapa 112: o app do cliente guarda no aparelho as cidades lidas por último, para o Início abrir
// sem esperar, e lê de novo logo em seguida.
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";

import {
  citiesRuleOn,
  clientCityOf,
  clientNeedsList,
  needsCityList,
  readChosenCity,
  storeCities,
  storeCityNotice,
  storeCityTag,
  storeNeedsList,
  storesInCity,
  type City,
  type CityRow,
  type ClientCity,
} from "@/lib/cidades";
import {
  chosenCityKey,
  cityAsksKey,
  cityNotices,
  cityRowsKey,
  courierCityKey,
  deviceCodeKey,
  isCityNoticeId,
  isDeviceCode,
  newDeviceCode,
  readCityAsks,
  readSavedCityRows,
  withArrivals,
  withAsk,
  withCleared,
  withRead,
  type CityAsk,
} from "@/lib/cidade-aviso";
import { askCityDb, loadCityRowsDb, type CityRowsAnswer } from "@/lib/cidades-db";
import { loadCityList } from "@/lib/cidades-lista";
import { clockNow } from "@/lib/clock";
import { clockTime } from "@/lib/dates";
import type { Notice, Store, StoreAddress } from "@/lib/sample-data";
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

/** The device storage, or null (the server, or a browser that refuses it). */
function deviceStorage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/** Etapa 112: the cities the customer's app read last, kept on the device. */
const savedTried = new Set<SupabaseArea>();
function entryOf(area: SupabaseArea): Entry {
  const entry = entries.get(area);
  if (entry || area !== "cliente" || savedTried.has(area)) return entry ?? EMPTY;
  savedTried.add(area);
  const saved = readSavedCityRows(deviceStorage()?.getItem(cityRowsKey()) ?? null);
  if (saved === null) return EMPTY;
  // At 0: read again at once.
  const fromDevice = { answer: saved, at: 0 };
  entries.set(area, fromDevice);
  return fromDevice;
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
    if (area === "cliente" && answer !== "erro") {
      try {
        deviceStorage()?.setItem(cityRowsKey(), JSON.stringify(answer));
      } catch {
        // Without the storage the Início waits for the banco; nothing breaks.
      }
    }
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
    () => entryOf(area),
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
  return useStoreCityNoticeState(address).notice;
}

/**
 * Etapa 112: the same notice, and `known`, false while the cities (or the list, for a city written
 * by hand) are still read. The "Parabéns!" of the store waits for it, so its text is right.
 */
export function useStoreCityNoticeState(address: StoreAddress | null) {
  const { answer } = useCityRows("loja");
  const rows = Array.isArray(answer) ? answer : null;
  const wantsList = citiesRuleOn(rows) && needsCityList(address);
  const { list } = useCityList(wantsList);
  return {
    notice: storeCityNotice(rows, address, Array.isArray(list) ? list : null),
    known: answer !== null && (!wantsList || list !== null),
  };
}

// ---------------------------------------------------------------------------------------------
// Etapa 112 (docs/plano-cidades.md, seção 4): o app do cliente por cidade.

/** A value kept on the device and shared by every screen, read once. */
function deviceValue<T>(key: () => string, read: (text: string | null) => T, none: T) {
  let read_ = false;
  let value = none;
  const listeners_ = new Set<() => void>();
  return {
    get(): T {
      if (!read_) {
        read_ = true;
        value = read(deviceStorage()?.getItem(key()) ?? null);
      }
      return value;
    },
    set(next: T) {
      read_ = true;
      value = next;
      try {
        deviceStorage()?.setItem(key(), JSON.stringify(next));
      } catch {
        // Without the storage it lasts until the app closes; nothing breaks.
      }
      for (const listener of listeners_) listener();
    },
    subscribe(listener: () => void) {
      listeners_.add(listener);
      return () => {
        listeners_.delete(listener);
      };
    },
    none,
  };
}

const chosenCity = deviceValue<City | null>(chosenCityKey, readChosenCity, null);
const cityAsks = deviceValue<CityAsk[]>(cityAsksKey, readCityAsks, []);

function useDeviceValue<T>(store: ReturnType<typeof deviceValue<T>>) {
  return useSyncExternalStore(store.subscribe, store.get, () => store.none);
}

/** The code this device sends with "Me avise quando chegar" (drawn once and kept). */
function deviceCode(): string {
  const storage = deviceStorage();
  const kept = storage?.getItem(deviceCodeKey());
  if (isDeviceCode(kept)) return kept;
  const code = newDeviceCode();
  try {
    storage?.setItem(deviceCodeKey(), code);
  } catch {
    // Without the storage a new code goes each time; the banco still counts by city.
  }
  return code;
}

/** What the customer's app knows about the cities (AppProvider shares it with the screens). */
export type ClientCities = {
  /** The cities of the banco: null while the first reading is on its way; empty with the rule off. */
  rows: CityRow[] | null;
  /** The list of the cities, when it was read (only when needed). */
  list: City[] | null;
  /** The list was needed and could not be read (no internet). */
  listFailed: boolean;
  client: ClientCity;
  /** "Em qual cidade você está?" (D2). */
  choose: (city: City) => void;
  /** "Me avise quando chegar" (D3): false when it was not saved (no internet). */
  ask: (city: City) => Promise<boolean>;
  asked: (code: number) => boolean;
  /** "O Zupz chegou na sua cidade", in the sininho of whoever is in the account. */
  notices: Notice[];
  /** Marks a notice of the cities as read; false for the other notices. */
  readNotice: (id: string) => boolean;
  /** "Limpar avisos": the notices of the cities leave the sininho. */
  clearNotices: () => void;
  /** Reads the cities again when the last reading is more than 30 seconds old. */
  refresh: () => void;
};

export function useClientCities(input: {
  address: { city: string } | null;
  stores: readonly Pick<Store, "address">[];
  signedIn: boolean;
}): ClientCities {
  const { answer } = useCityRows("cliente");
  const rows = useMemo(
    () => (answer === null ? null : Array.isArray(answer) ? answer : []),
    [answer],
  );
  const chosen = useDeviceValue(chosenCity);
  const asks = useDeviceValue(cityAsks);
  const wanted = clientNeedsList(rows, input.address, input.stores);
  const { list } = useCityList(wanted);
  const loaded = Array.isArray(list) ? list : null;
  const listNow = wanted ? list : null;
  const listFailed = listNow === "erro";
  const client = useMemo(
    () => clientCityOf({ rows, address: input.address, chosen, list: listNow }),
    [rows, input.address, chosen, listNow],
  );

  // D3: the asked cities liberated now get the notice, for whoever is in the account.
  useEffect(() => {
    if (!input.signedIn || !citiesRuleOn(rows)) return;
    const next = withArrivals(asks, rows, clockTime(clockNow()));
    if (next.some((ask, index) => ask.noticed !== asks[index]?.noticed)) cityAsks.set(next);
  }, [input.signedIn, rows, asks]);

  const ask = useCallback(async (city: City) => {
    const saved = await askCityDb(city.code, deviceCode());
    if (saved) cityAsks.set(withAsk(cityAsks.get(), city));
    return saved;
  }, []);
  const readNotice = useCallback((id: string) => {
    if (!isCityNoticeId(id)) return false;
    cityAsks.set(withRead(cityAsks.get(), id));
    return true;
  }, []);
  const clearNotices = useCallback(() => cityAsks.set(withCleared(cityAsks.get())), []);
  const refresh = useCallback(() => {
    const now = entries.get("cliente");
    if (!now || Date.now() - now.at > FRESH_MS) load("cliente");
  }, []);

  const signedIn = input.signedIn;
  return useMemo(
    () => ({
      rows,
      list: loaded,
      listFailed,
      client,
      choose: chosenCity.set,
      ask,
      asked: (code: number) => asks.some((one) => one.code === code),
      notices: signedIn ? cityNotices(asks) : [],
      readNotice,
      clearNotices,
      refresh,
    }),
    [rows, loaded, listFailed, client, ask, asks, signedIn, readNotice, clearNotices, refresh],
  );
}

// ---------------------------------------------------------------------------------------------
// Etapa 113 (docs/plano-cidades.md, seção 4): o entregador e o Painel da Zupt por cidade.

const courierCity = deviceValue<City | null>(courierCityKey, readChosenCity, null);

/**
 * The city where the courier delivers (Procurar loja and Conta). It stays on his phone, not in the
 * banco: the list of what the Zupz keeps about the couriers, in the Política, stays the same.
 */
export function useCourierCity() {
  const city = useDeviceValue(courierCity);
  return { city, choose: (next: City) => courierCity.set(next) };
}

/**
 * The cities of the banco for the area and, when a store was written by hand before Etapa 111,
 * the list: `rows` null while the first reading is on its way (empty with the rule off, or in a
 * banco without the cities); `list` null until read; `listFailed` when it could not be read;
 * `waiting` while the cities, or the list the stores need, load.
 */
export function useStoreCities(area: SupabaseArea, stores: readonly Store[]) {
  const { answer } = useCityRows(area);
  const rows = Array.isArray(answer) ? answer : null;
  const on = citiesRuleOn(rows);
  const wanted = on && stores.some((store) => storeNeedsList(store.address, rows));
  const { list } = useCityList(wanted);
  return {
    rows: answer === null ? null : (rows ?? []),
    on,
    list: Array.isArray(list) ? list : null,
    listFailed: wanted && list === "erro",
    waiting: answer === null || (wanted && list === null),
  };
}

/**
 * Etapa 113: "Cidade" in Lojas, Pedidos and Financeiro (Painel da Zupt), only with the rule of
 * the cities on: the cities of the stores and the stores of the one chosen. A city in the address
 * of the screen without stores counts as "Todas as cidades". `stores` is undefined while the
 * cities (or the list, for a store written by hand) load.
 */
export function useAdminCity(stores: readonly Store[], code: number | undefined) {
  const cities = useStoreCities("dono", stores);
  const rows = cities.rows ?? [];
  const choices = cities.on ? storeCities(stores, rows, cities.list) : [];
  const city = choices.find((one) => one.code === code) ?? null;
  const inCity = city
    ? storesInCity(stores, city.code, rows, cities.list, cities.listFailed)
    : code !== undefined && cities.waiting
      ? undefined
      : [...stores];
  return { on: cities.on, choices, city, stores: inCity };
}
