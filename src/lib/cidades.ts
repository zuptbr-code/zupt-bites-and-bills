/**
 * Etapa 111 (docs/plano-cidades.md): as cidades do Brasil e as cidades que o dono liberou.
 *
 * Every city has the IBGE number, which never changes (Londrina - PR is 4113700). The store, the
 * customer, the courier and the dono pick the city from the same list (`src/data/cidades.txt`),
 * so nobody types the name and "Londrina" is always the same city. The banco keeps only the
 * cities the dono liberated or paused (`public.cities`).
 */
import type { Store, StoreAddress, StoreStatus } from "./sample-data";

export type City = { code: number; name: string; uf: string };

/** What the dono chose for a city in the Painel da Zupt. */
export type CityStatus = "liberada" | "pausada";
export type CityRow = City & { status: CityStatus };

/** A city of the list, for the customers: liberated, paused or not liberated yet. */
export type CityState = CityStatus | "nao-liberada";

/** The states, by their letters, with the name (to read "Londrina, Paraná" written by hand). */
export const STATES: Record<string, string> = {
  AC: "Acre",
  AL: "Alagoas",
  AM: "Amazonas",
  AP: "Amapá",
  BA: "Bahia",
  CE: "Ceará",
  DF: "Distrito Federal",
  ES: "Espírito Santo",
  GO: "Goiás",
  MA: "Maranhão",
  MG: "Minas Gerais",
  MS: "Mato Grosso do Sul",
  MT: "Mato Grosso",
  PA: "Pará",
  PB: "Paraíba",
  PE: "Pernambuco",
  PI: "Piauí",
  PR: "Paraná",
  RJ: "Rio de Janeiro",
  RN: "Rio Grande do Norte",
  RO: "Rondônia",
  RR: "Roraima",
  RS: "Rio Grande do Sul",
  SC: "Santa Catarina",
  SE: "Sergipe",
  SP: "São Paulo",
  TO: "Tocantins",
};

/** "Londrina - PR": how a city is written everywhere in the app. */
export function cityLabel(city: Pick<City, "name" | "uf">) {
  return `${city.name} - ${city.uf}`;
}

/** The list of the file: "4113700;Londrina;PR" a line; a line starting with # is a note. */
export function readCityList(text: string): City[] {
  const list: City[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith("#")) continue;
    const [code, name, uf] = line.split(";").map((part) => part.trim());
    const number = Number(code);
    if (!isCityCode(number) || !name || !uf || !(uf in STATES)) continue;
    list.push({ code: number, name, uf });
  }
  return list;
}

/** An IBGE number: 7 digits, starting with the number of a state (11 to 53). */
export function isCityCode(code: unknown): code is number {
  return typeof code === "number" && Number.isInteger(code) && code >= 1100000 && code <= 5399999;
}

let listLoad: Promise<City[]> | null = null;

/**
 * The whole list (5.571 cities, about 50 KB): read only when someone is going to pick a city,
 * never on the customer's first screen. When it fails (no internet), the next call tries again.
 */
export function loadCityList(): Promise<City[]> {
  listLoad ??= import("@/data/cidades.txt?raw").then(
    (file) => readCityList(file.default),
    (error: unknown) => {
      listLoad = null;
      throw error;
    },
  );
  return listLoad;
}

/** Lowercase, without accents and with only letters, numbers and single spaces. */
export function cityKey(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’`´]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

type Index = {
  keys: { city: City; key: string; compact: string }[];
  byKey: Map<string, City[]>;
  byCode: Map<number, City>;
};
const indexes = new WeakMap<readonly City[], Index>();

function indexOf(list: readonly City[]): Index {
  let index = indexes.get(list);
  if (!index) {
    index = { keys: [], byKey: new Map(), byCode: new Map() };
    for (const city of list) {
      const key = cityKey(city.name);
      index.keys.push({ city, key, compact: key.replaceAll(" ", "") });
      index.byKey.set(key, [...(index.byKey.get(key) ?? []), city]);
      index.byCode.set(city.code, city);
    }
    indexes.set(list, index);
  }
  return index;
}

export function cityByCode(list: readonly City[], code: number | null | undefined) {
  return code ? (indexOf(list).byCode.get(code) ?? null) : null;
}

const byName = (a: City, b: City) =>
  a.name.localeCompare(b.name, "pt-BR") || a.uf.localeCompare(b.uf);

/** The cities whose name starts like `key` (or has a word starting like it), in one state or all. */
function citiesLike(list: readonly City[], key: string, uf: string | null): City[] {
  const compact = key.replaceAll(" ", "");
  const tiers: City[][] = [[], [], [], []];
  for (const one of indexOf(list).keys) {
    if (uf && one.city.uf !== uf) continue;
    if (one.key === key) tiers[0]!.push(one.city);
    else if (one.key.startsWith(key)) tiers[1]!.push(one.city);
    else if (` ${one.key}`.includes(` ${key}`)) tiers[2]!.push(one.city);
    else if (one.compact.startsWith(compact)) tiers[3]!.push(one.city);
  }
  return tiers.flatMap((tier) => tier.sort(byName));
}

/**
 * Escolher a cidade: what the person typed ("lond", "Londrina PR", "sao jose do rio pr") → the
 * cities, best first: the same name, the name starting like it, a word of the name starting like
 * it. With the state's letters at the end, that state's cities come first. Nothing below 2 letters.
 */
export function searchCities(list: readonly City[], text: string, limit = 30): City[] {
  const key = cityKey(text);
  if (key.replaceAll(" ", "").length < 2) return [];
  const words = key.split(" ");
  const last = words.at(-1)!.toUpperCase();
  const found: City[] = [];
  if (words.length > 1 && last in STATES) {
    found.push(...citiesLike(list, words.slice(0, -1).join(" "), last));
  }
  for (const city of citiesLike(list, key, null)) {
    if (!found.includes(city)) found.push(city);
  }
  return found.slice(0, limit);
}

const stateKeys = Object.entries(STATES)
  .map(([uf, name]) => ({ uf, key: cityKey(name) }))
  .sort((a, b) => b.key.length - a.key.length);

/**
 * The city of a name written by hand before Etapa 111 ("Londrina PR", "Londrina - PR",
 * "londrina", "Londrina, Paraná"); null when no city or more than one has that name (five
 * cities are called "Bom Jesus": then the person picks it in the list).
 */
export function cityFromText(list: readonly City[], text: string): City | null {
  const key = cityKey(text);
  if (!key) return null;
  const { byKey } = indexOf(list);
  const inState = (name: string, uf: string) => {
    const same = (byKey.get(name) ?? []).filter((city) => city.uf === uf);
    return same.length === 1 ? same[0]! : null;
  };
  const words = key.split(" ");
  const last = words.at(-1)!.toUpperCase();
  if (words.length > 1 && last in STATES) {
    const city = inState(words.slice(0, -1).join(" "), last);
    if (city) return city;
  }
  for (const state of stateKeys) {
    if (!key.endsWith(` ${state.key}`)) continue;
    const city = inState(key.slice(0, -state.key.length - 1).trim(), state.uf);
    if (city) return city;
  }
  const same = byKey.get(key) ?? [];
  return same.length === 1 ? same[0]! : null;
}

/**
 * The city of an address: the number saved with it (Etapa 111) or, for an address written before,
 * the city its name matches (only when the list is loaded). Null: no address or no match.
 */
export function addressCityCode(
  address: Pick<StoreAddress, "city" | "cityCode"> | null,
  list: readonly City[] | null,
): number | null {
  if (!address) return null;
  if (isCityCode(address.cityCode)) return address.cityCode;
  return list ? (cityFromText(list, address.city)?.code ?? null) : null;
}

/** True when an address needs the list to know its city (written before Etapa 111). */
export function needsCityList(address: Pick<StoreAddress, "city" | "cityCode"> | null) {
  return address !== null && !isCityCode(address.cityCode) && address.city.trim() !== "";
}

/**
 * Etapa 111: the rule of the cities counts from the first city the dono liberates, even if it is
 * paused later. Before it (or with a banco without the cities, `null`), everything is as before.
 */
export function citiesRuleOn(rows: readonly CityRow[] | null): rows is readonly CityRow[] {
  return rows !== null && rows.length > 0;
}

export function cityStateOf(rows: readonly CityRow[], code: number | null): CityState {
  return rows.find((row) => row.code === code)?.status ?? "nao-liberada";
}

/**
 * The aviso do Painel da loja: null while the rule of the cities is off or the city is liberated
 * (and for a store with no address yet, which has its own task).
 */
export function storeCityNotice(
  rows: readonly CityRow[] | null,
  address: StoreAddress | null,
  list: readonly City[] | null,
): string | null {
  if (!citiesRuleOn(rows) || !address) return null;
  const code = addressCityCode(address, list);
  if (code === null) {
    // Written by hand and not in the list (or the list not read yet).
    return needsCityList(address) && list === null
      ? null
      : "Escolha a cidade da loja na lista, em Endereço e contato, para os clientes verem a loja.";
  }
  const state = cityStateOf(rows, code);
  if (state === "liberada") return null;
  return state === "pausada"
    ? "O Zupz está pausado na sua cidade. Os clientes não veem a loja por enquanto."
    : "A sua cidade ainda não foi liberada no Zupz. Os clientes vão ver a loja quando a cidade for liberada.";
}

/** The mark of a store's city in the Painel da Zupt; null when there is nothing to warn. */
export function storeCityTag(
  rows: readonly CityRow[] | null,
  address: StoreAddress | null,
  list: readonly City[] | null,
): "Cidade não liberada" | "Cidade pausada" | "Cidade fora da lista" | null {
  if (!citiesRuleOn(rows) || !address) return null;
  const code = addressCityCode(address, list);
  if (code === null) return needsCityList(address) && list === null ? null : "Cidade fora da lista";
  const state = cityStateOf(rows, code);
  if (state === "liberada") return null;
  return state === "pausada" ? "Cidade pausada" : "Cidade não liberada";
}

/** A line of the Cidades screen. */
export type CitySummary = {
  city: City;
  /** null: not liberated yet. */
  status: CityStatus | null;
  /** Aprovadas and Aguardando aprovação (the others do not sell). */
  approved: number;
  waiting: number;
  /** "Me avise quando chegar" (Etapa 112). */
  requests: number;
};

const counted: StoreStatus[] = ["aprovada", "aguardando"];

/**
 * The Cidades screen: `cities`, the liberated (first) and the paused ones; `others`, the cities not
 * liberated yet that already have a store or a request, the most wanted first. `outside`: stores
 * whose city is not in the list.
 */
export function citySummaries(
  rows: readonly CityRow[],
  stores: readonly Store[],
  requests: ReadonlyMap<number, number>,
  list: readonly City[],
): { cities: CitySummary[]; others: CitySummary[]; outside: Store[] } {
  const byCode = new Map<number, CitySummary>();
  const summaryOf = (city: City, status: CityStatus | null) => {
    let summary = byCode.get(city.code);
    if (!summary) {
      summary = { city, status, approved: 0, waiting: 0, requests: 0 };
      byCode.set(city.code, summary);
    }
    return summary;
  };
  for (const row of rows) summaryOf({ code: row.code, name: row.name, uf: row.uf }, row.status);
  const outside: Store[] = [];
  for (const store of stores) {
    if (!counted.includes(store.status) || !store.address) continue;
    const code = addressCityCode(store.address, list);
    const city = byCode.get(code ?? 0)?.city ?? cityByCode(list, code);
    if (!city) {
      outside.push(store);
      continue;
    }
    const summary = summaryOf(city, null);
    if (store.status === "aprovada") summary.approved += 1;
    else summary.waiting += 1;
  }
  for (const [code, total] of requests) {
    const city = byCode.get(code)?.city ?? cityByCode(list, code);
    if (city && total > 0) summaryOf(city, null).requests += total;
  }
  const all = [...byCode.values()];
  const cities = all
    .filter((one) => one.status !== null)
    .sort(
      (a, b) =>
        Number(a.status === "pausada") - Number(b.status === "pausada") || byName(a.city, b.city),
    );
  const others = all
    .filter((one) => one.status === null)
    .sort(
      (a, b) =>
        b.approved + b.waiting + b.requests - (a.approved + a.waiting + a.requests) ||
        byName(a.city, b.city),
    );
  return { cities, others, outside };
}

/** "2 lojas · 1 esperando aprovação · 5 pediram aviso", only with what is there. */
export function citySummaryLine(summary: CitySummary) {
  const parts = [
    summary.approved === 1 ? "1 loja" : `${summary.approved} lojas`,
    ...(summary.waiting > 0
      ? [summary.waiting === 1 ? "1 esperando aprovação" : `${summary.waiting} esperando aprovação`]
      : []),
    ...(summary.requests > 0
      ? [summary.requests === 1 ? "1 pediu aviso" : `${summary.requests} pediram aviso`]
      : []),
  ];
  return parts.join(" · ");
}
