// Fechamento, Etapa 3 (23/12/2026): o nome da loja no link. Quem abre o link de uma loja (ou de
// um item, ou de "Sobre a loja") direto, ou o WhatsApp e o Google que leem a página, recebem a
// página montada no servidor. O servidor não tem o cardápio do aparelho: ele lê o nome da loja
// (e do item) no banco do endereço aberto, só com a chave pública e só do que o cliente já vê.
// Se o banco demorar ou falhar, a página sai como antes.
import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestUrl } from "@tanstack/react-start/server";

import { BANCO_DE_TESTE, BANCO_DE_VERDADE, bancoFor, bancoUrl, type Banco } from "./bancos";
import { ownPhoto } from "./photos";

/**
 * What the title and the preview of a store link need, and (Polimento 1) the cover, the logo and
 * the cover's text, for the drawing of the store while it loads.
 */
export type LinkStore = {
  slug: string;
  name: string;
  kind: string;
  minutes: number;
  photo?: string;
  cover?: string;
  alt?: string;
};
/**
 * What the title and the preview of an item link need; Polimento 24: and the photo, for the
 * drawing of the item page while the banco answers on the phone.
 */
export type LinkItem = {
  id: string;
  storeSlug: string;
  name: string;
  description: string;
  photo?: string;
  alt?: string;
};
/**
 * `done`: the server read the banco, and what it found is the answer (the app's examples are
 * not used). False on the device, or when the banco failed or took too long: then the screen
 * uses the catalog it already has, as before.
 */
export type LinkRead = { done: boolean; store: LinkStore | null; item: LinkItem | null };

/** How long the server waits for the banco before the page goes out as before. */
export const LINK_WAIT_MS = 2000;

/** The banco answered: no store customers can see at this link. */
const NOTHING: LinkRead = { done: true, store: null, item: null };
/** Not read here (on the device), or the banco failed: the screen decides, as before. */
const NOT_READ: LinkRead = { done: false, store: null, item: null };

/** The address without the port ("127.0.0.1:8080" → "127.0.0.1"). */
export function hostOnly(host: string | null | undefined) {
  return (host ?? "").trim().toLowerCase().replace(/:\d+$/, "") || null;
}

/**
 * The banco of a visit, from the addresses the server sees (the forwarded one, the Host and the
 * address of the request; each may hold several, separated by commas): the banco de verdade
 * when any of them is the published address, as on the device (`bancoFor`).
 */
export function bancoOfHosts(
  hosts: readonly (string | null | undefined)[],
  real: Banco | null = BANCO_DE_VERDADE,
): Banco {
  for (const value of hosts) {
    for (const name of (value ?? "").split(",")) {
      const banco = bancoFor(hostOnly(name), real);
      if (banco.kind === "verdade") return banco;
    }
  }
  return BANCO_DE_TESTE;
}

function text(value: unknown) {
  return typeof value === "string" ? value : null;
}

/** A store row from the banco, or null when anything is missing. */
export function linkStoreOf(row: unknown): LinkStore | null {
  if (!row || typeof row !== "object") return null;
  const value = row as Record<string, unknown>;
  const slug = text(value["slug"]);
  const name = text(value["name"]);
  const kind = text(value["kind"]);
  const minutes = value["minutes"];
  if (!slug || !name || kind === null || typeof minutes !== "number") return null;
  const found: LinkStore = { slug, name, kind, minutes };
  for (const key of ["photo", "cover", "alt"] as const) {
    const extra = text(value[key]);
    // Etapa 86: an old example photo (Lovable address) opens from the project's own copy.
    if (extra !== null) found[key] = key === "alt" ? extra : ownPhoto(extra);
  }
  return found;
}

/** An item row from the banco, or null when anything is missing. */
export function linkItemOf(row: unknown): LinkItem | null {
  if (!row || typeof row !== "object") return null;
  const value = row as Record<string, unknown>;
  const id = text(value["id"]);
  const storeSlug = text(value["store_slug"]);
  const name = text(value["name"]);
  const description = text(value["description"]);
  if (!id || !storeSlug || !name || description === null) return null;
  const found: LinkItem = { id, storeSlug, name, description };
  for (const key of ["photo", "alt"] as const) {
    const extra = text(value[key]);
    if (extra) found[key] = key === "alt" ? extra : ownPhoto(extra);
  }
  return found;
}

type Fetcher = (url: string, init: RequestInit) => Promise<Response>;

/** Reads rows with the public key; null when the banco fails or takes too long. */
async function readRows(banco: Banco, path: string, fetcher: Fetcher, waitMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), waitMs);
  try {
    const response = await fetcher(`${bancoUrl(banco)}/rest/v1/${path}`, {
      headers: { apikey: banco.publishableKey, Authorization: `Bearer ${banco.publishableKey}` },
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const rows: unknown = await response.json();
    return Array.isArray(rows) ? rows : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * The store of a link as the customers see it (approved by the Zupt and with at least one item,
 * seção 8) and, for an item link, the item (not deleted, of that store). When any reading fails,
 * nothing is decided here (`done` false).
 */
export async function readLinkStore(
  banco: Banco,
  slug: string,
  itemId?: string,
  fetcher: Fetcher = fetch,
  waitMs = LINK_WAIT_MS,
): Promise<LinkRead> {
  const store = encodeURIComponent(slug);
  const [stores, items, picked] = await Promise.all([
    readRows(
      banco,
      `stores?select=slug,name,kind,minutes,photo,cover,alt&slug=eq.${store}&status=eq.aprovada&limit=1`,
      fetcher,
      waitMs,
    ),
    readRows(
      banco,
      `menu_items?select=id&store_slug=eq.${store}&removed=eq.false&limit=1`,
      fetcher,
      waitMs,
    ),
    itemId
      ? readRows(
          banco,
          `menu_items?select=id,store_slug,name,description,photo,alt&id=eq.${encodeURIComponent(itemId)}&store_slug=eq.${store}&removed=eq.false&limit=1`,
          fetcher,
          waitMs,
        )
      : Promise.resolve(null),
  ]);
  if (!stores || !items || (itemId && !picked)) return NOT_READ;
  const found = linkStoreOf(stores[0]);
  if (!found || !items.length) return NOTHING;
  return { done: true, store: found, item: itemId ? linkItemOf(picked?.[0]) : null };
}

/**
 * On the server: reads the store of the link in the banco of the address opened (the published
 * address uses the banco de verdade). On the device: nothing (`done` false). Never throws.
 */
export const readLinkOnServer = createIsomorphicFn()
  .server(async (slug: string, itemId?: string): Promise<LinkRead> => {
    try {
      const hosts = [
        getRequestHeader("x-forwarded-host"),
        getRequestHeader("host"),
        getRequestUrl().host,
      ];
      return await readLinkStore(bancoOfHosts(hosts), slug, itemId);
    } catch {
      return NOT_READ;
    }
  })
  .client(async (): Promise<LinkRead> => NOT_READ);
