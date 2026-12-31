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
  /** Etapa 113: the customers with an address in the city (one with two addresses counts once). */
  customers: number;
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
  customers: ReadonlyMap<number, number> = new Map(),
): { cities: CitySummary[]; others: CitySummary[]; outside: Store[] } {
  const byCode = new Map<number, CitySummary>();
  const summaryOf = (city: City, status: CityStatus | null) => {
    let summary = byCode.get(city.code);
    if (!summary) {
      summary = { city, status, approved: 0, waiting: 0, requests: 0, customers: 0 };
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
  // Etapa 113: the customers count in the cities already on the screen (they add no city).
  for (const [code, total] of customers) {
    const summary = byCode.get(code);
    if (summary) summary.customers = total;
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

/** "2 lojas · 1 esperando aprovação · 3 clientes · 5 pediram aviso", only with what is there. */
export function citySummaryLine(summary: CitySummary) {
  const parts = [
    summary.approved === 1 ? "1 loja" : `${summary.approved} lojas`,
    ...(summary.waiting > 0
      ? [summary.waiting === 1 ? "1 esperando aprovação" : `${summary.waiting} esperando aprovação`]
      : []),
    ...(summary.customers > 0
      ? [summary.customers === 1 ? "1 cliente" : `${summary.customers} clientes`]
      : []),
    ...(summary.requests > 0
      ? [summary.requests === 1 ? "1 pediu aviso" : `${summary.requests} pediram aviso`]
      : []),
  ];
  return parts.join(" · ");
}

// ---------------------------------------------------------------------------------------------
// Etapa 112 (docs/plano-cidades.md, seção 4): o app do cliente por cidade.
//
// The customer's address keeps the city in its "city" text, as the list writes it ("Londrina -
// PR"): public.addresses gets no new column, so the app published before Etapa 113 keeps working
// with the banco de verdade. The number comes from the name, the same way in the app and in the
// função do pedido (supabase/functions/pedido), which has the list inside.

/**
 * The city of a name: the customer's delivery address, or a store address without the number. A
 * city of the banco with the same name needs no list; otherwise the list says (a name written by
 * hand before, like "Pouso Alegre", counts when only one city has it). `undefined`: only the list
 * can tell, and it is not read yet.
 */
export function cityOfText(
  text: string,
  rows: readonly CityRow[],
  list: readonly City[] | null,
): City | null | undefined {
  const key = cityKey(text);
  if (!key) return null;
  const row = rows.find((one) => cityKey(cityLabel(one)) === key);
  if (row) return { code: row.code, name: row.name, uf: row.uf };
  return list ? cityFromText(list, text) : undefined;
}

/** The number of a store's city: saved with its address (Etapa 111) or by its name. */
export function storeCityCode(
  address: Pick<StoreAddress, "city" | "cityCode"> | null,
  rows: readonly CityRow[],
  list: readonly City[] | null,
): number | null | undefined {
  if (!address) return null;
  if (isCityCode(address.cityCode)) return address.cityCode;
  const city = cityOfText(address.city, rows, list);
  return city === undefined ? undefined : (city?.code ?? null);
}

/** True when a store address needs the list to know its city (written by hand, no number). */
export function storeNeedsList(
  address: Pick<StoreAddress, "city" | "cityCode"> | null,
  rows: readonly CityRow[],
) {
  return address !== null && storeCityCode(address, rows, null) === undefined;
}

/** Which stores the customer sees (seção 4 do plano). */
export type ClientCity =
  /** The rule is off (no city liberated yet, or a banco without the cities): all, as before. */
  | { kind: "todas" }
  /** Reading the cities of the banco (or the list, to know a city written by hand). */
  | { kind: "carregando" }
  /** No address, two or more cities liberated and none chosen yet (D2). */
  | { kind: "escolher" }
  /** The city of the address is not in the list (written by hand before): pick it once (D6). */
  | { kind: "sem-cidade" }
  /**
   * The city of the chosen address; with no address, the one the customer chose ("escolha") or
   * the only city liberated, used without asking ("unica", D2).
   */
  | { kind: "cidade"; city: City; state: CityState; from: "endereco" | "escolha" | "unica" };

const cityOf = (row: City): City => ({ code: row.code, name: row.name, uf: row.uf });

export function clientCityOf(input: {
  /** Null while the first reading is on its way; empty when the rule is off. */
  rows: readonly CityRow[] | null;
  /** The chosen delivery address, if any. */
  address: { city: string } | null;
  /** With no address: the city the customer chose ("Em qual cidade você está?"). */
  chosen: City | null;
  /** The list of the cities; "erro" when it could not be read (no internet). */
  list: readonly City[] | null | "erro";
}): ClientCity {
  const { rows, address, chosen } = input;
  if (rows === null) return { kind: "carregando" };
  if (!citiesRuleOn(rows)) return { kind: "todas" };
  if (address) {
    const city = cityOfText(address.city, rows, input.list === "erro" ? null : input.list);
    if (city === undefined) {
      return input.list === "erro" ? { kind: "sem-cidade" } : { kind: "carregando" };
    }
    if (city === null) return { kind: "sem-cidade" };
    return { kind: "cidade", city, state: cityStateOf(rows, city.code), from: "endereco" };
  }
  if (chosen) {
    return { kind: "cidade", city: chosen, state: cityStateOf(rows, chosen.code), from: "escolha" };
  }
  const open = rows.filter((row) => row.status === "liberada");
  if (open.length === 1) {
    return { kind: "cidade", city: cityOf(open[0]!), state: "liberada", from: "unica" };
  }
  return { kind: "escolher" };
}

/** True when the list must be read to know the customer's city or the stores' cities. */
export function clientNeedsList(
  rows: readonly CityRow[] | null,
  address: { city: string } | null,
  stores: readonly Pick<Store, "address">[],
) {
  if (!citiesRuleOn(rows)) return false;
  if (address && cityOfText(address.city, rows, null) === undefined) return true;
  return stores.some((store) => storeNeedsList(store.address, rows));
}

/** True when the customer sees this store in Início, Buscar, Favoritos and Repetir. */
export function storeInClientCity(
  address: Pick<StoreAddress, "city" | "cityCode"> | null,
  client: ClientCity,
  rows: readonly CityRow[] | null,
  list: readonly City[] | null,
) {
  if (client.kind === "todas") return true;
  if (client.kind !== "cidade" || client.state !== "liberada" || !rows) return false;
  return storeCityCode(address, rows, list) === client.city.code;
}

/**
 * The page of a store (its link, WhatsApp, cartaz and QR code, D5) opens for anyone while the
 * store's city is liberated, or while the rule is off. `undefined`: still reading.
 */
export function storeCityOpen(
  address: Pick<StoreAddress, "city" | "cityCode"> | null,
  rows: readonly CityRow[] | null,
  list: readonly City[] | null | "erro",
): boolean | undefined {
  if (rows === null) return undefined;
  if (!citiesRuleOn(rows)) return true;
  const code = storeCityCode(address, rows, list === "erro" ? null : list);
  if (code === undefined) return list === "erro" ? false : undefined;
  return code !== null && cityStateOf(rows, code) === "liberada";
}

/** Why the bag cannot make the order, by the cities (D5). */
export type BagCityProblem =
  /** The store's city is not liberated (paused, not liberated yet, or outside the list). */
  | { kind: "loja" }
  /** Delivery to an address in another city: "Esta loja não entrega em (cidade)." */
  | { kind: "outra-cidade"; city: City }
  /** The address's city is not in the list (D6): the customer picks it first. */
  | { kind: "sem-cidade" };

/**
 * Null when the cities allow the order (or while a city is still unknown: the server checks
 * again). Picking up at the store, the customer's city does not matter (D5).
 */
export function bagCityProblem(input: {
  store: Pick<Store, "address">;
  address: { city: string } | null;
  pickup: boolean;
  rows: readonly CityRow[] | null;
  list: readonly City[] | null;
}): BagCityProblem | null {
  const { rows, list } = input;
  if (!citiesRuleOn(rows)) return null;
  const storeCode = storeCityCode(input.store.address, rows, list);
  if (storeCode === undefined) return null;
  if (storeCode === null || cityStateOf(rows, storeCode) !== "liberada") return { kind: "loja" };
  if (input.pickup || !input.address) return null;
  const city = cityOfText(input.address.city, rows, list);
  if (city === undefined) return null;
  if (city === null) return { kind: "sem-cidade" };
  return city.code === storeCode ? null : { kind: "outra-cidade", city };
}

/**
 * "A taxa por bairro só vale dentro da cidade da loja": the bairro of the address counts for the
 * fee only in the store's city (with the rule off, or a city still unknown, as before).
 */
export function feeDistrict(
  store: Pick<Store, "address"> | undefined,
  address: { city: string; district: string } | null | undefined,
  rows: readonly CityRow[] | null,
  list: readonly City[] | null,
): string | undefined {
  if (!address) return undefined;
  if (!store || !citiesRuleOn(rows)) return address.district;
  const storeCode = storeCityCode(store.address, rows, list);
  const city = cityOfText(address.city, rows, list);
  if (storeCode === undefined || city === undefined) return address.district;
  return city !== null && city.code === storeCode ? address.district : undefined;
}

/**
 * The field "Cidade" of the customer's address (Etapa 112): a city of the list, picked there (or
 * an old name that only one city of the list has). Null when it is fine.
 */
export function addressCityError(city: string, code: number | undefined) {
  return isCityCode(code) && city.trim() !== "" ? null : "Escolha a cidade.";
}

/** A city kept on the device; anything odd is null. */
export function readCity(value: unknown): City | null {
  if (typeof value !== "object" || value === null) return null;
  const city = value as Partial<City>;
  return isCityCode(city.code) &&
    typeof city.name === "string" &&
    typeof city.uf === "string" &&
    city.uf in STATES
    ? { code: city.code, name: city.name, uf: city.uf }
    : null;
}

/** "Em qual cidade você está?": the city kept on the device (anything odd counts as none). */
export function readChosenCity(text: string | null): City | null {
  try {
    return readCity(JSON.parse(text ?? "null"));
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------------------------
// Etapa 113 (docs/plano-cidades.md, seção 4): o entregador e o Painel da Zupt por cidade.

/**
 * The city of a store, with its name: the cities of the banco, the list or, for an address saved
 * from the list (Etapa 111), the name written with the number. Undefined: only the list can tell.
 */
function storeCity(
  address: Pick<StoreAddress, "city" | "cityCode"> | null,
  rows: readonly CityRow[],
  list: readonly City[] | null,
): City | null | undefined {
  const code = storeCityCode(address, rows, list);
  if (code === undefined) return undefined;
  if (code === null || !address) return null;
  const row = rows.find((one) => one.code === code);
  if (row) return { code, name: row.name, uf: row.uf };
  const listed = list ? cityByCode(list, code) : null;
  if (listed) return listed;
  const written = /^(.+) - ([A-Z]{2})$/.exec(address.city.trim());
  return written && written[2]! in STATES ? { code, name: written[1]!, uf: written[2]! } : null;
}

/**
 * The stores of the city `code` (null: every store). Undefined while a store written by hand
 * needs the list; with `listFailed` (no internet), such a store stays out.
 */
export function storesInCity<T extends Pick<Store, "address">>(
  stores: readonly T[],
  code: number | null,
  rows: readonly CityRow[],
  list: readonly City[] | null,
  listFailed = false,
): T[] | undefined {
  if (code === null) return [...stores];
  const found: T[] = [];
  for (const store of stores) {
    const city = storeCityCode(store.address, rows, list);
    if (city === undefined && !listFailed) return undefined;
    if (city === code) found.push(store);
  }
  return found;
}

/** The cities of the stores, by name: the choice "Cidade" of Lojas, Pedidos and Financeiro. */
export function storeCities(
  stores: readonly Pick<Store, "address">[],
  rows: readonly CityRow[],
  list: readonly City[] | null,
): City[] {
  const byCode = new Map<number, City>();
  for (const store of stores) {
    const city = storeCity(store.address, rows, list);
    if (city && !byCode.has(city.code)) byCode.set(city.code, city);
  }
  return [...byCode.values()].sort(byName);
}

/** The orders of these stores (the city chosen in Pedidos and Financeiro). */
export function ordersOfStores<T extends { storeSlug: string }>(
  orders: readonly T[],
  stores: readonly Pick<Store, "slug">[],
): T[] {
  const slugs = new Set(stores.map((store) => store.slug));
  return orders.filter((order) => slugs.has(order.storeSlug));
}

/** The city in the name of a downloaded file: "londrina-pr". */
export function citySlug(city: Pick<City, "name" | "uf">) {
  return cityLabel(city)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Procurar loja (tela 63): the stores of the courier's city, chosen on his phone. With the rule
 * off, every store, as before; with the rule on and no city yet, none (the screen asks first).
 * Undefined while the list is needed.
 */
export function courierStores<T extends Pick<Store, "address">>(
  stores: readonly T[],
  city: City | null,
  rows: readonly CityRow[],
  list: readonly City[] | null,
  listFailed = false,
): T[] | undefined {
  if (!citiesRuleOn(rows)) return [...stores];
  if (!city) return [];
  return storesInCity(stores, city.code, rows, list, listFailed);
}

/**
 * The cities written in the customers' addresses (public.city_address_texts), each with the city
 * of the list it is, for public.city_customer_counts. A name that matches no city, or more than
 * one, stays out (the same rule as the customer's app).
 */
export function addressTextCities(
  texts: readonly string[],
  rows: readonly CityRow[],
  list: readonly City[],
): { texts: string[]; codes: number[] } {
  const found = { texts: [] as string[], codes: [] as number[] };
  for (const text of texts) {
    const city = cityOfText(text, rows, list);
    if (!city) continue;
    found.texts.push(text);
    found.codes.push(city.code);
  }
  return found;
}
