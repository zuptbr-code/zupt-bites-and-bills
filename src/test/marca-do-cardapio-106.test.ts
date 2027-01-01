// Etapa 106 do plano final, parte 3: o aparelho pergunta a marca do cardápio e baixa o cardápio
// inteiro só quando ela muda (ou depois de 5 minutos). Num banco sem a função, lê como antes.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => {
  const answers: Record<string, { data: unknown; error: unknown } | "falha"> = {};
  const asked: string[] = [];
  return {
    answers,
    asked,
    supabaseFor: (area: string) => ({
      rpc: async (name: string) => {
        asked.push(`${area}:${name}`);
        const answer = answers[area];
        if (answer === "falha") throw new Error("sem internet");
        return answer ?? { data: null, error: { code: "PGRST202" } };
      },
    }),
  };
});
vi.mock("@/lib/supabase", async (original) => ({
  ...(await original<typeof import("@/lib/supabase")>()),
  supabaseFor: fake.supabaseFor,
}));

import {
  CATALOG_FULL_EVERY_MS,
  ITEM_COLUMNS,
  STORE_LINK_COLUMNS,
  STORE_PUBLIC_COLUMNS,
  catalogUnchanged,
  loadCatalogVersion,
} from "@/lib/catalog-db";

describe("Etapa 106, parte 3: a marca do cardápio", () => {
  it("pergunta a marca com cada área que lê o cardápio", async () => {
    fake.asked.length = 0;
    fake.answers["cliente"] = { data: "aaa", error: null };
    fake.answers["dono"] = { data: "bbb", error: null };
    const stamp = await loadCatalogVersion(["dono", "entregador"]);
    expect(stamp).toEqual({ key: "cliente,dono", version: "aaa|bbb" });
    expect(fake.asked).toEqual(["cliente:catalog_version", "dono:catalog_version"]);
  });

  it("sem a função no banco, ou sem internet, não há marca: o cardápio é lido inteiro", async () => {
    fake.answers["cliente"] = { data: null, error: { code: "PGRST202" } };
    expect(await loadCatalogVersion([])).toBeNull();
    fake.answers["cliente"] = "falha";
    expect(await loadCatalogVersion([])).toBeNull();
    fake.answers["cliente"] = { data: 42, error: null };
    expect(await loadCatalogVersion([])).toBeNull();
  });

  it("só deixa de ler com a mesma marca, as mesmas áreas e menos de 5 minutos", () => {
    const last = { key: "cliente", version: "aaa", at: 1_000 };
    const same = { key: "cliente", version: "aaa" };
    expect(CATALOG_FULL_EVERY_MS).toBe(300_000);
    expect(catalogUnchanged(last, same, 1_000 + 299_999)).toBe(true);
    expect(catalogUnchanged(last, same, 1_000 + 300_000)).toBe(false);
    expect(catalogUnchanged(last, { key: "cliente", version: "ccc" }, 2_000)).toBe(false);
    expect(catalogUnchanged(last, { key: "cliente,loja", version: "aaa" }, 2_000)).toBe(false);
    expect(catalogUnchanged(null, same, 2_000)).toBe(false);
    expect(catalogUnchanged(last, null, 2_000)).toBe(false);
  });

  it("a função do banco cobre as mesmas colunas que o app lê", () => {
    // A última mudança que escreve a função vale (a Etapa 114 pôs uma parte com as colunas da
    // "Loja só pelo link"). Só o texto da função conta: a mesma mudança pode ter outras coisas.
    const create = "create or replace function public.catalog_version()";
    const name = readdirSync("supabase/migrations")
      .filter((file) => file.endsWith(".sql"))
      .sort()
      .filter((file) => readFileSync(`supabase/migrations/${file}`, "utf8").includes(create))
      .at(-1)!;
    const text = readFileSync(`supabase/migrations/${name}`, "utf8");
    const start = text.indexOf(create);
    const sql = text.slice(start, text.indexOf("$$;", text.indexOf("as $$", start) + 5) + 3);
    const cols = (prefix: string) =>
      new RegExp(`row\\((${prefix}\\.[a-z_]+(?:, ${prefix}\\.[a-z_]+)*)\\)`).exec(sql)![1]!;
    const plain = (list: string, prefix: string) => list.replaceAll(`${prefix}.`, "");
    expect(name >= "20270101120000_loja_so_pelo_link.sql").toBe(true);
    expect(plain(cols("s"), "s")).toBe(STORE_PUBLIC_COLUMNS);
    expect(plain(cols("m"), "m")).toBe(ITEM_COLUMNS);
    expect(sql).toContain(
      `row(s.slug, ${STORE_LINK_COLUMNS.split(", ")
        .map((column) => `s.${column}`)
        .join(", ")})`,
    );
    expect(sql).toContain("security invoker");
    expect(sql).toContain("set search_path = ''");
    expect(sql).not.toMatch(/owner_email|status_reason/);
    expect(text).toContain(
      "grant execute on function public.catalog_version() to anon, authenticated;",
    );
  });

  it("o aparelho usa a marca e só a guarda quando o cardápio lido foi para a tela", () => {
    const app = readFileSync("src/components/AppProvider.tsx", "utf8");
    expect(app).toContain("loadCatalogVersion(catalogAreas.current)");
    expect(app).toContain("catalogUnchanged(catalogRead.current, stamp, Date.now())");
    expect(app).toMatch(
      /if \(current\.catalog !== base\) return current;[^]*catalogRead\.current = read;/,
    );
  });
});
