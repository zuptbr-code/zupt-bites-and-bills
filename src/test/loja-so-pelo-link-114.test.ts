// Etapa 114 (docs/plano-so-pelo-link.md): a "Loja só pelo link". O dono libera a loja no Painel
// da Zupt; a loja liga e desliga nas Configurações; ligada, sai do Início, das categorias e da
// Buscar, e o link dela continua abrindo. Num banco sem as duas colunas (o de verdade antes da
// Etapa 116), tudo fica como antes: as lojas vêm, desligadas, e salvar continua dando certo.
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** Um banco de mentira: com ou sem as colunas da Etapa 114, e o que o app mandou para ele. */
const banco = vi.hoisted(() => {
  const state = {
    links: true,
    stores: [] as Record<string, unknown>[],
    sent: [] as { op: string; table: string; rows: unknown }[],
  };
  const missing = { code: "42703", message: "column stores.link_only_allowed does not exist" };
  function query(table: string) {
    let columns: string[] | null = null;
    const builder = {
      select: (list: string) => ((columns = list.split(", ")), builder),
      order: () => builder,
      eq: () => builder,
      in: () => builder,
      range: async (from: number, to: number) => {
        if (table !== "stores") return { data: [], error: null };
        const asked = columns ?? [];
        if (!state.links && asked.some((column) => column.startsWith("link_only"))) {
          return { data: null, error: missing };
        }
        const rows = state.stores.map((row) =>
          Object.fromEntries(asked.filter((c) => c in row).map((c) => [c, row[c]])),
        );
        return { data: rows.slice(from, to + 1), error: null };
      },
      insert: async (rows: unknown) => {
        state.sent.push({ op: "insert", table, rows });
        return { error: null };
      },
      upsert: async (rows: unknown) => {
        state.sent.push({ op: "upsert", table, rows });
        return { error: null };
      },
      update: (rows: unknown) => {
        state.sent.push({ op: "update", table, rows });
        return { eq: async () => ({ error: null }) };
      },
      delete: () => ({ in: async () => ({ error: null }) }),
    };
    return builder;
  }
  return {
    state,
    client: {
      from: query,
      rpc: () => ({ order: () => ({ range: async () => ({ data: [], error: null }) }) }),
    },
  };
});
vi.mock("@/lib/supabase", async (original) => ({
  ...(await original<typeof import("@/lib/supabase")>()),
  supabaseFor: () => banco.client,
}));

import {
  isLinkOnly,
  linkOnlyText,
  listedStores,
  sampleCatalog,
  setCurrentCatalog,
  setStoreLinkAllowed,
  setStoreLinkOnly,
  storeShows,
  visibleStores,
  type Catalog,
} from "@/lib/catalog";
import {
  catalogRows,
  loadCatalogDb,
  readStoreLinks,
  saveCatalogDb,
  STORE_COLUMNS,
  STORE_LINK_COLUMNS,
  STORE_PUBLIC_COLUMNS,
  storeLinksReady,
  storeOfRow,
  storeRow,
  storeSaveArea,
} from "@/lib/catalog-db";
import { searchCatalog } from "@/lib/search";

const read = (path: string) => readFileSync(path, "utf8");
const SLUG = "brasa-do-bairro";
const store = (catalog: Catalog) => catalog.stores.find((s) => s.slug === SLUG)!;

function liberada(on: boolean): Catalog {
  return setStoreLinkOnly(setStoreLinkAllowed(sampleCatalog, SLUG, true), SLUG, on);
}

afterEach(() => setCurrentCatalog(sampleCatalog));

describe("Etapa 114: as regras da loja só pelo link", () => {
  it("começa desligada em toda loja de exemplo", () => {
    for (const s of sampleCatalog.stores) expect(isLinkOnly(s)).toBe(false);
    expect(listedStores(sampleCatalog)).toEqual(visibleStores(sampleCatalog));
  });

  it("sem a liberação do dono, a loja não consegue ligar", () => {
    const tried = setStoreLinkOnly(sampleCatalog, SLUG, true);
    expect(store(tried).linkOnly).toBe(false);
    expect(isLinkOnly(store(tried))).toBe(false);
    expect(listedStores(tried).some((s) => s.slug === SLUG)).toBe(true);
  });

  it("liberada e ligada, sai das listas, mas o link continua abrindo", () => {
    const on = liberada(true);
    expect(isLinkOnly(store(on))).toBe(true);
    expect(listedStores(on).some((s) => s.slug === SLUG)).toBe(false);
    // Favoritos, Repetir, a página da loja e o "Procurar loja" do entregador continuam vendo.
    expect(storeShows(store(on), on)).toBe(true);
    expect(visibleStores(on).some((s) => s.slug === SLUG)).toBe(true);
    // As outras lojas não mudam.
    expect(listedStores(on)).toHaveLength(visibleStores(sampleCatalog).length - 1);
  });

  it("a loja desliga quando quer, e volta para as listas", () => {
    const off = setStoreLinkOnly(liberada(true), SLUG, false);
    expect(store(off).linkOnlyAllowed).toBe(true);
    expect(isLinkOnly(store(off))).toBe(false);
    expect(listedStores(off).some((s) => s.slug === SLUG)).toBe(true);
  });

  it("quando o dono tira a liberação, a chave da loja desliga junto", () => {
    const tirada = setStoreLinkAllowed(liberada(true), SLUG, false);
    expect(store(tirada).linkOnlyAllowed).toBe(false);
    expect(store(tirada).linkOnly).toBe(false);
    expect(listedStores(tirada).some((s) => s.slug === SLUG)).toBe(true);
    // Liberar de novo não religa sozinho: a loja é quem liga.
    expect(isLinkOnly(store(setStoreLinkAllowed(tirada, SLUG, true)))).toBe(false);
  });

  it("liberar não mexe na chave que a loja já tinha ligado", () => {
    const again = setStoreLinkAllowed(liberada(true), SLUG, true);
    expect(isLinkOnly(store(again))).toBe(true);
  });

  it("a Buscar deixa a loja de fora, com ou sem palavra e com categoria", () => {
    const before = searchCatalog({ term: "", filters: [] }).stores.map((s) => s.slug);
    expect(before).toContain(SLUG);
    setCurrentCatalog(liberada(true));
    const after = searchCatalog({ term: "", filters: [] }).stores.map((s) => s.slug);
    expect(after).not.toContain(SLUG);
    expect(after).toHaveLength(before.length - 1);
    const name = store(sampleCatalog).name;
    const byName = searchCatalog({ term: name, filters: [] });
    expect(byName.stores.map((s) => s.slug)).not.toContain(SLUG);
    expect(byName.items.some((item) => item.storeSlug === SLUG)).toBe(false);
    const inCategory = searchCatalog({
      term: "",
      filters: [],
      category: store(sampleCatalog).category,
    });
    expect(inCategory.stores.map((s) => s.slug)).not.toContain(SLUG);
  });
});

describe("Etapa 114: a loja no banco", () => {
  it("as duas chaves vão e voltam do banco", () => {
    const on = store(liberada(true));
    const row = storeRow(on, 0);
    expect(row.link_only_allowed).toBe(true);
    expect(row.link_only).toBe(true);
    const back = storeOfRow(row);
    expect(back.linkOnlyAllowed).toBe(true);
    expect(back.linkOnly).toBe(true);
    const plain = storeRow(store(sampleCatalog), 0);
    expect(plain.link_only_allowed).toBe(false);
    expect(plain.link_only).toBe(false);
    expect(storeOfRow(plain)).not.toHaveProperty("linkOnlyAllowed");
    expect(storeOfRow(plain)).not.toHaveProperty("linkOnly");
  });

  it("as colunas de sempre não mudam (a cópia de segurança e a Etapa 98 dependem delas)", () => {
    expect(STORE_COLUMNS).not.toContain("link_only");
    expect(STORE_PUBLIC_COLUMNS).not.toContain("link_only");
    expect(STORE_LINK_COLUMNS).toBe("link_only_allowed, link_only");
  });

  it("liberar e tirar salvam como o dono; ligar e desligar, como a loja", () => {
    const before = storeRow(store(sampleCatalog), 0);
    const liberadaRow = storeRow(store(setStoreLinkAllowed(sampleCatalog, SLUG, true)), 0);
    expect(storeSaveArea(before, liberadaRow, false, true)).toBe("dono");
    expect(storeSaveArea(before, liberadaRow, true, true)).toBe("dono");
    const ligada = storeRow(store(liberada(true)), 0);
    expect(storeSaveArea(liberadaRow, ligada, true, false)).toBe("loja");
    expect(storeSaveArea(liberadaRow, ligada, true, true)).toBe("loja");
  });
});

describe("Etapa 114: banco com e sem as colunas novas", () => {
  beforeEach(() => {
    banco.state.sent = [];
    banco.state.stores = catalogRows(liberada(true)).stores.map(
      ({ billing: _billing, owner_email: _email, status_reason: _reason, ...row }) => row,
    );
  });

  it("com as colunas, as lojas vêm com as duas chaves", async () => {
    banco.state.links = true;
    const rows = await loadCatalogDb([]);
    expect(rows).not.toBeNull();
    const row = rows!.stores.find((r) => r.slug === SLUG)!;
    expect(row.link_only_allowed).toBe(true);
    expect(row.link_only).toBe(true);
    expect(rows!.stores.filter((r) => r.link_only)).toHaveLength(1);
    expect(storeLinksReady()).toBe(true);
  });

  it("sem as colunas (o banco de verdade antes da Etapa 116), as lojas vêm como antes, desligadas", async () => {
    banco.state.links = false;
    const rows = await loadCatalogDb(["loja", "dono"]);
    expect(rows).not.toBeNull();
    expect(rows!.stores).toHaveLength(sampleCatalog.stores.length);
    expect(rows!.stores.every((r) => !r.link_only_allowed && !r.link_only)).toBe(true);
    expect(storeLinksReady()).toBe(false);
    // E salvar manda a loja sem as duas colunas, para o banco não recusar.
    const ok = await saveCatalogDb(catalogRows(liberada(true)), "loja");
    expect(ok).toBe(true);
    const upsert = banco.state.sent.find((s) => s.op === "upsert" && s.table === "stores")!;
    for (const row of upsert.rows as Record<string, unknown>[]) {
      expect(row).not.toHaveProperty("link_only_allowed");
      expect(row).not.toHaveProperty("link_only");
      expect(row).toHaveProperty("slug");
    }
    const fresh = await saveCatalogDb(
      { stores: catalogRows(liberada(true)).stores.slice(0, 1), items: [] },
      "loja",
      new Set(["outra-loja"]),
    );
    expect(fresh).toBe(true);
    const insert = banco.state.sent.find((s) => s.op === "insert" && s.table === "stores")!;
    expect(insert.rows).not.toHaveProperty("link_only");
    expect(insert.rows).toHaveProperty("name");
    // A cópia de segurança também continua: as chaves vêm vazias.
    expect(await readStoreLinks(banco.client as never)).toEqual([]);
  });

  it("quando o banco ganha as colunas, o app volta a ler e a salvar as chaves sozinho", async () => {
    banco.state.links = false;
    await loadCatalogDb([]);
    expect(storeLinksReady()).toBe(false);
    banco.state.links = true;
    await loadCatalogDb([]);
    expect(storeLinksReady()).toBe(true);
    await saveCatalogDb(catalogRows(liberada(true)), "loja");
    const upsert = banco.state.sent.find((s) => s.op === "upsert" && s.table === "stores")!;
    const row = (upsert.rows as Record<string, unknown>[]).find((r) => r["slug"] === SLUG)!;
    expect(row["link_only_allowed"]).toBe(true);
    expect(row["link_only"]).toBe(true);
    expect(await readStoreLinks(banco.client as never)).toContainEqual({
      slug: SLUG,
      link_only_allowed: true,
      link_only: true,
    });
  });
});

describe("Etapa 114: as telas usam a lista certa", () => {
  it("o Início e a Buscar usam a lista sem a loja só pelo link", () => {
    expect(read("src/routes/index.tsx")).toContain("listedStores(catalog).filter(");
    expect(read("src/routes/index.tsx")).not.toContain("visibleStores");
    expect(read("src/lib/search.ts")).toContain("listedStores().filter(");
    expect(read("src/lib/search.ts")).not.toContain("visibleStores");
  });

  it("a página da loja, Favoritos, Perfil e o entregador continuam vendo a loja", () => {
    for (const path of [
      "src/routes/loja.$slug.tsx",
      "src/routes/loja.$slug_.sobre.tsx",
      "src/routes/loja.$slug_.$itemId.tsx",
      "src/routes/favoritos.tsx",
      "src/routes/perfil.tsx",
    ]) {
      const source = read(path);
      expect(source).toContain("storeShows(");
      expect(source).not.toContain("listedStores");
      expect(source).not.toContain("isLinkOnly");
    }
    expect(read("src/routes/entregador.lojas_.procurar.tsx")).toContain("visibleStores(");
    expect(read("src/routes/entregador.lojas_.procurar.tsx")).not.toContain("listedStores");
  });

  it("Painel da loja: a linha aparece só para a loja liberada, embaixo de Aceito retirada", () => {
    const source = read("src/routes/painel.$slug_.dados.tsx");
    const row = source.indexOf("data-so-pelo-link");
    expect(row).toBeGreaterThan(source.indexOf("data-aceito-retirada"));
    expect(row).toBeLessThan(source.indexOf('to="/painel/$slug/impressora"'));
    expect(source).toContain("{store.linkOnlyAllowed === true && (");
    expect(source).toContain("Loja só pelo link");
    expect(source).toContain("Só entra quem tem o link ou o QR code da loja");
    expect(source).toContain("on={store.linkOnly === true}");
    expect(source).toContain("onChange={(on) => setStoreLinkOnly(slug, on)}");
  });

  it("Painel da Zupt: Liberar e Tirar na loja, só com o banco pronto, e a marca na lista", () => {
    const screen = read("src/routes/admin.lojas_.$loja.tsx");
    expect(screen).toContain("useSyncExternalStore(onStoreLinks, storeLinksReady, () => false)");
    expect(screen).toContain("{linksReady && (");
    expect(screen).toContain("Loja só pelo link");
    expect(screen).toContain('{store.linkOnlyAllowed === true ? "Tirar" : "Liberar"}');
    expect(screen).toContain("setStoreLinkAllowed(slug, store.linkOnlyAllowed !== true)");
    const list = read("src/routes/admin.lojas.tsx");
    expect(list.match(/<LinkOnlyChip \/>/g)).toHaveLength(2);
    expect(list.match(/isLinkOnly\(store\)/g)).toHaveLength(2);
    expect(read("src/components/Admin.tsx")).toContain("Só pelo link");
  });

  it("o texto da situação no Painel da Zupt", () => {
    expect(linkOnlyText(store(sampleCatalog))).toBe("Não liberada");
    expect(linkOnlyText(store(liberada(false)))).toBe("Liberada · desligada");
    expect(linkOnlyText(store(liberada(true)))).toBe(
      "Liberada · ligada (fora do Início e da Buscar)",
    );
  });
});

describe("Etapa 114: a mudança do banco", () => {
  const sql = read("supabase/migrations/20270101120000_loja_so_pelo_link.sql");

  it("cria as duas colunas desligadas e deixa todo mundo ler", () => {
    expect(sql).toContain(
      "add column if not exists link_only_allowed boolean not null default false",
    );
    expect(sql).toContain("add column if not exists link_only boolean not null default false");
    expect(sql).toContain(
      "grant select (link_only_allowed, link_only) on public.stores to anon, authenticated;",
    );
  });

  it("só o dono libera; sem liberação a chave desliga; loja nova não nasce liberada", () => {
    const flat = sql.replace(/\s+/g, " ");
    expect(flat).toContain(
      "if tg_op = 'UPDATE' and not dono then new.link_only_allowed := old.link_only_allowed; end if;",
    );
    expect(flat).toContain("if not new.link_only_allowed then new.link_only := false; end if;");
    expect(flat).toContain("or new.rating not in ('', 'Nova') or new.link_only_allowed or");
    expect(sql).toContain("set search_path = ''");
  });

  it("não apaga nada", () => {
    expect(sql).not.toMatch(/\bdrop\s+(table|column)\b|\bdelete\s+from\b|\btruncate\b/i);
  });
});
