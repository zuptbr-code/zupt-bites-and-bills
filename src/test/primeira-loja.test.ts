import { describe, expect, it } from "vitest";

import { changedRows, catalogOfRows, readingCounts } from "@/lib/catalog-db";
import { emptyCatalog } from "@/lib/exemplos";
import { sampleCatalog } from "@/lib/catalog";

describe("a primeira loja do banco de verdade", () => {
  it("o banco vazio conta no banco de verdade, para a primeira loja ser gravada", () => {
    expect(readingCounts(0, false)).toBe(true);
  });

  it("no banco de teste, o banco vazio não apaga os exemplos", () => {
    expect(readingCounts(0, true)).toBe(false);
    expect(readingCounts(3, true)).toBe(true);
  });

  it("depois da leitura vazia, a loja nova é mandada para o banco", () => {
    const synced = catalogOfRows({ stores: [], items: [] }, emptyCatalog);
    const store = sampleCatalog.stores[0];
    if (!store) throw new Error("sem loja de exemplo");
    const after = { ...synced, stores: [store] };
    expect(changedRows(synced, after).stores.map((row) => row.slug)).toEqual([store.slug]);
  });
});
