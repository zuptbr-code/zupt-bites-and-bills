import { describe, expect, it } from "vitest";

import { BANCO_DE_TESTE, BANCO_DE_VERDADE, bancoUrl, type Banco } from "@/lib/bancos";
import {
  bancoOfHosts,
  hostOnly,
  linkItemOf,
  linkStoreOf,
  readLinkOnServer,
  readLinkStore,
} from "@/lib/link-da-loja";

// Fechamento, Etapa 3: o nome da loja no link (a página montada no servidor).
const publicado = "zupt-bites-and-bills.lovable.app";
const verdade = BANCO_DE_VERDADE as Banco;

const lojaRow = { slug: "curto-burguer", name: "Curto Burguer", kind: "Lanches", minutes: 40 };
const itemRow = {
  id: "curto-burguer-x-salada",
  store_slug: "curto-burguer",
  name: "X-Salada",
  description: "Pão, carne e salada",
};

type Call = { url: string; headers: Record<string, string> };

/** A banco that answers each reading by its table. */
function fakeBanco(answers: { stores?: unknown; items?: unknown; item?: unknown }) {
  const calls: Call[] = [];
  const fetcher = async (url: string, init: RequestInit) => {
    calls.push({ url, headers: init.headers as Record<string, string> });
    const path = url.split("/rest/v1/")[1] ?? "";
    const answer = path.startsWith("stores?")
      ? answers.stores
      : path.startsWith("menu_items?select=id&")
        ? answers.items
        : answers.item;
    if (answer instanceof Error) throw answer;
    if (typeof answer === "number") return new Response("{}", { status: answer });
    return new Response(JSON.stringify(answer ?? []), { status: 200 });
  };
  return { calls, fetcher };
}

describe("o endereço da visita no servidor", () => {
  it("tira a porta, os espaços e as maiúsculas", () => {
    expect(hostOnly("127.0.0.1:8080")).toBe("127.0.0.1");
    expect(hostOnly(" Zupt-Bites-And-Bills.lovable.app:443 ")).toBe(publicado);
    expect(hostOnly("")).toBeNull();
    expect(hostOnly(undefined)).toBeNull();
  });

  it("o banco de verdade quando qualquer endereço é o publicado, como no aparelho", () => {
    expect(bancoOfHosts([publicado])).toBe(BANCO_DE_VERDADE);
    expect(bancoOfHosts([undefined, `${publicado}:443`, "127.0.0.1"])).toBe(BANCO_DE_VERDADE);
    expect(bancoOfHosts([`outro.exemplo, ${publicado}`])).toBe(BANCO_DE_VERDADE);
  });

  it("os outros endereços (prévia, computador, testes) usam o banco de teste", () => {
    expect(bancoOfHosts(["127.0.0.1:8080", "localhost"])).toBe(BANCO_DE_TESTE);
    expect(bancoOfHosts(["id-preview--exemplo.lovable.app"])).toBe(BANCO_DE_TESTE);
    expect(bancoOfHosts([`${publicado}.outro.exemplo`])).toBe(BANCO_DE_TESTE);
    expect(bancoOfHosts([])).toBe(BANCO_DE_TESTE);
  });

  it("sem banco de verdade, até o endereço publicado usa o de teste", () => {
    expect(bancoOfHosts([publicado], null)).toBe(BANCO_DE_TESTE);
  });
});

describe("as linhas lidas do banco", () => {
  it("a loja e o item com tudo o que o título precisa", () => {
    expect(linkStoreOf(lojaRow)).toEqual(lojaRow);
    expect(linkItemOf(itemRow)).toEqual({
      id: itemRow.id,
      storeSlug: "curto-burguer",
      name: "X-Salada",
      description: "Pão, carne e salada",
    });
  });

  it("Polimento 1: a capa, a logo e o texto da capa vêm junto, para o desenho da loja", () => {
    const comFotos = {
      ...lojaRow,
      photo: "https://x/logo.webp",
      cover: "https://x/capa.webp",
      alt: "Capa",
    };
    expect(linkStoreOf(comFotos)).toEqual(comFotos);
    // Sem foto ("") continua sem foto; o que não é texto fica de fora.
    expect(linkStoreOf({ ...lojaRow, photo: "", cover: null, alt: 3 })).toEqual({
      ...lojaRow,
      photo: "",
    });
  });

  it("Polimento 24: a foto do item e o texto dela vêm junto, para o desenho da tela do item", () => {
    expect(linkItemOf({ ...itemRow, photo: "https://x/item.jpg", alt: "Lanche" })).toEqual({
      id: itemRow.id,
      storeSlug: "curto-burguer",
      name: "X-Salada",
      description: "Pão, carne e salada",
      photo: "https://x/item.jpg",
      alt: "Lanche",
    });
    // Sem foto ("" ou nada) fica sem foto.
    expect(linkItemOf({ ...itemRow, photo: "", alt: null })).not.toHaveProperty("photo");
  });

  it("uma linha incompleta não vale", () => {
    expect(linkStoreOf({ ...lojaRow, name: "" })).toBeNull();
    expect(linkStoreOf({ ...lojaRow, minutes: "40" })).toBeNull();
    expect(linkStoreOf(null)).toBeNull();
    expect(linkItemOf({ ...itemRow, store_slug: undefined })).toBeNull();
    expect(linkItemOf("x")).toBeNull();
  });
});

describe("ler a loja do link no banco", () => {
  it("lê só com a chave pública, no banco certo, só lojas aprovadas e itens não apagados", async () => {
    const { calls, fetcher } = fakeBanco({ stores: [lojaRow], items: [{ id: "a" }] });

    const read = await readLinkStore(verdade, "curto-burguer", undefined, fetcher);

    expect(read).toEqual({ done: true, store: lojaRow, item: null });
    expect(calls).toHaveLength(2);
    for (const call of calls) {
      expect(call.url.startsWith(`${bancoUrl(verdade)}/rest/v1/`)).toBe(true);
      expect(call.headers).toEqual({
        apikey: verdade.publishableKey,
        Authorization: `Bearer ${verdade.publishableKey}`,
      });
    }
    expect(calls[0]?.url).toContain("slug=eq.curto-burguer&status=eq.aprovada");
    expect(calls[0]?.url).toContain("select=slug,name,kind,minutes,photo,cover,alt&");
    expect(calls[1]?.url).toContain("store_slug=eq.curto-burguer&removed=eq.false");
  });

  it("loja que não existe, não aprovada ou sem itens: o banco respondeu que não há", async () => {
    const semLoja = fakeBanco({ stores: [], items: [{ id: "a" }] });
    const semItens = fakeBanco({ stores: [lojaRow], items: [] });

    expect(await readLinkStore(verdade, "x", undefined, semLoja.fetcher)).toEqual({
      done: true,
      store: null,
      item: null,
    });
    expect(await readLinkStore(verdade, "curto-burguer", undefined, semItens.fetcher)).toEqual({
      done: true,
      store: null,
      item: null,
    });
  });

  it("o item do link, só da mesma loja", async () => {
    const { calls, fetcher } = fakeBanco({
      stores: [lojaRow],
      items: [{ id: "a" }],
      item: [itemRow],
    });

    const read = await readLinkStore(verdade, "curto-burguer", itemRow.id, fetcher);

    expect(read.done).toBe(true);
    expect(read.item?.name).toBe("X-Salada");
    expect(calls[2]?.url).toContain(
      `id=eq.${itemRow.id}&store_slug=eq.curto-burguer&removed=eq.false`,
    );
  });

  it("item que não está na loja: a loja sim, o item não", async () => {
    const { fetcher } = fakeBanco({ stores: [lojaRow], items: [{ id: "a" }], item: [] });

    expect(await readLinkStore(verdade, "curto-burguer", "outro", fetcher)).toEqual({
      done: true,
      store: lojaRow,
      item: null,
    });
  });

  it("o endereço do link vai codificado na leitura", async () => {
    const { calls, fetcher } = fakeBanco({ stores: [] });

    await readLinkStore(verdade, "a&b=c", "x y", fetcher);

    expect(calls[0]?.url).toContain("slug=eq.a%26b%3Dc&");
    expect(calls[2]?.url).toContain("id=eq.x%20y&");
  });

  it("banco fora do ar, com erro ou resposta estranha: a página sai como antes", async () => {
    const answers = [new Error("sem internet"), 500, { nao: "lista" }];
    for (const answer of answers) {
      const { fetcher } = fakeBanco({ stores: answer, items: [{ id: "a" }] });
      expect(await readLinkStore(verdade, "curto-burguer", undefined, fetcher)).toEqual({
        done: false,
        store: null,
        item: null,
      });
    }
    const itemFalhou = fakeBanco({ stores: [lojaRow], items: [{ id: "a" }], item: 503 });
    expect((await readLinkStore(verdade, "curto-burguer", "a", itemFalhou.fetcher)).done).toBe(
      false,
    );
  });

  it("banco que demora: desiste no tempo e a página sai como antes", async () => {
    const parado = (_url: string, init: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init.signal?.addEventListener("abort", () => reject(new Error("demorou")));
      });
    const started = Date.now();

    const read = await readLinkStore(verdade, "curto-burguer", undefined, parado, 30);

    expect(read.done).toBe(false);
    expect(Date.now() - started).toBeLessThan(1000);
  });

  it("fora de uma visita ao servidor, nunca dá erro e não decide nada", async () => {
    await expect(readLinkOnServer("curto-burguer")).resolves.toEqual({
      done: false,
      store: null,
      item: null,
    });
  });
});
