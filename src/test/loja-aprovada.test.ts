import { describe, expect, it } from "vitest";

import { sampleCatalog } from "@/lib/catalog";
import { celebrationText, readSeen, storeToCelebrate } from "@/lib/loja-aprovada";

const [first, second] = sampleCatalog.stores;
if (!first || !second) throw new Error("sem lojas de exemplo");

describe("parabéns, sua loja foi aprovada", () => {
  it("aparece para a loja aprovada que ainda não viu", () => {
    const approved = { ...first, status: "aprovada" as const };
    expect(storeToCelebrate([approved], [])?.slug).toBe(first.slug);
  });

  it("não aparece de novo depois de fechar", () => {
    const approved = { ...first, status: "aprovada" as const };
    expect(storeToCelebrate([approved], [first.slug])).toBeUndefined();
  });

  it("não aparece para a loja aguardando", () => {
    const waiting = { ...second, status: "aguardando" as const };
    expect(storeToCelebrate([waiting], [])).toBeUndefined();
  });

  it("sem itens, chama para cadastrar; com itens, deseja boas vendas", () => {
    expect(celebrationText(0)).toContain("cadastrar os itens");
    expect(celebrationText(3)).toContain("Boas vendas");
  });

  it("a lista guardada estranha conta como vazia", () => {
    expect(readSeen(null)).toEqual([]);
    expect(readSeen("{")).toEqual([]);
    expect(readSeen('["a",1]')).toEqual(["a"]);
  });
});
