// Etapa 112 (docs/plano-cidades.md): o que o aparelho do cliente guarda sobre as cidades.
//
// - "Em qual cidade você está?" (D2): a cidade escolhida por quem ainda não tem endereço.
// - "Me avise quando chegar" (D3): o banco conta um pedido por aparelho (public.city_requests guarda
//   só a cidade e um código sorteado pelo aparelho, sem conta, nome, celular nem e-mail). O aparelho
//   guarda as cidades que pediu; quando uma delas é liberada, o app põe o aviso no sininho de quem
//   estiver na conta, neste aparelho. Nada pessoal sai do aparelho.
// - As cidades do banco lidas por último, para o Início abrir sem esperar.
import { currentBanco } from "./bancos";
import { cityLabel, isCityCode, readCity, type City, type CityRow } from "./cidades";
import type { CityRowsAnswer } from "./cidades-db";
import type { Notice } from "./sample-data";

export function chosenCityKey(banco = currentBanco()) {
  return `${banco.devicePrefix}:cidade-escolhida`;
}
export function deviceCodeKey(banco = currentBanco()) {
  return `${banco.devicePrefix}:aparelho`;
}
export function cityAsksKey(banco = currentBanco()) {
  return `${banco.devicePrefix}:cidades-avisar`;
}
export function cityRowsKey(banco = currentBanco()) {
  return `${banco.devicePrefix}:cidades`;
}
/** Etapa 113: the city where the courier delivers, kept on his phone (not in the banco). */
export function courierCityKey(banco = currentBanco()) {
  return `${banco.devicePrefix}:cidade-entregador`;
}

/** The code the banco accepts (public.ask_city): letters, numbers and "-", 8 to 64. */
export function isDeviceCode(text: unknown): text is string {
  return typeof text === "string" && /^[A-Za-z0-9-]{8,64}$/.test(text);
}

/** A code drawn by the device, kept and sent again each time: it says nothing about the person. */
export function newDeviceCode(): string {
  const id = globalThis.crypto?.randomUUID?.();
  if (isDeviceCode(id)) return id;
  let code = "";
  while (code.length < 32) code += Math.floor(Math.random() * 16).toString(16);
  return code;
}

/** A city this device asked for; `noticed`: when the notice went to the sininho ("10:42"). */
export type CityAsk = City & { noticed: string | null; read: boolean; cleared?: boolean };

/** The asked cities kept on the device (anything odd is left out). */
export function readCityAsks(text: string | null): CityAsk[] {
  try {
    const value: unknown = JSON.parse(text ?? "[]");
    if (!Array.isArray(value)) return [];
    const asks: CityAsk[] = [];
    for (const one of value as (Partial<CityAsk> | null)[]) {
      const city = readCity(one);
      if (!city || asks.some((ask) => ask.code === city.code)) continue;
      asks.push({
        ...city,
        noticed: typeof one?.noticed === "string" ? one.noticed : null,
        read: one?.read === true,
        ...(one?.cleared === true ? { cleared: true } : {}),
      });
    }
    return asks;
  } catch {
    return [];
  }
}

/** "Me avise quando chegar": the city joins the list once. */
export function withAsk(asks: readonly CityAsk[], city: City): CityAsk[] {
  if (asks.some((ask) => ask.code === city.code)) return [...asks];
  return [...asks, { code: city.code, name: city.name, uf: city.uf, noticed: null, read: false }];
}

/** The asked cities that the dono liberated and that did not get the notice yet get it now. */
export function withArrivals(
  asks: readonly CityAsk[],
  rows: readonly CityRow[],
  now: string,
): CityAsk[] {
  return asks.map((ask) =>
    ask.noticed === null && rows.some((row) => row.code === ask.code && row.status === "liberada")
      ? { ...ask, noticed: now }
      : ask,
  );
}

const PREFIX = "cidade-";

export function isCityNoticeId(id: string) {
  return id.startsWith(PREFIX) && isCityCode(Number(id.slice(PREFIX.length)));
}

/** The notices of the sininho: "O Zupz chegou na sua cidade", the newest first. */
export function cityNotices(asks: readonly CityAsk[]): Notice[] {
  return asks
    .filter((ask) => ask.noticed !== null && ask.cleared !== true)
    .reverse()
    .map((ask) => ({
      id: `${PREFIX}${ask.code}`,
      group: "Hoje",
      title: "O Zupz chegou na sua cidade",
      text: `Já dá para pedir em ${cityLabel(ask)}.`,
      when: ask.noticed ?? "",
      icon: "z",
      opens: "inicio",
      orderNumber: "",
      unread: !ask.read,
    }));
}

/** "Limpar avisos": the notices of the cities that arrived leave the sininho. */
export function withCleared(asks: readonly CityAsk[]): CityAsk[] {
  return asks.map((ask) => (ask.noticed !== null ? { ...ask, read: true, cleared: true } : ask));
}

/** Opening the notice marks it as read. */
export function withRead(asks: readonly CityAsk[], id: string): CityAsk[] {
  return asks.map((ask) => (`${PREFIX}${ask.code}` === id ? { ...ask, read: true } : ask));
}

/** The cities read last ("sem-tabela" too), kept so the Início opens without waiting. */
export function readSavedCityRows(text: string | null): CityRowsAnswer | null {
  try {
    const value: unknown = JSON.parse(text ?? "null");
    if (value === "sem-tabela") return value;
    if (!Array.isArray(value)) return null;
    const rows: CityRow[] = [];
    for (const one of value as (Partial<CityRow> | null)[]) {
      const city = readCity(one);
      const status = one?.status;
      if (city && (status === "liberada" || status === "pausada")) {
        rows.push({ ...city, status });
      }
    }
    return rows;
  } catch {
    return null;
  }
}
