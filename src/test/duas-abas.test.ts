// Aviso "Não deu para salvar" com duas abas abertas (fonte da verdade, seção 12 e 7.241): uma aba
// copia o que a outra guardou no aparelho (seção 8), e não pode tomar isso por uma mudança sua.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { savedOwnerEmail } from "@/lib/account";
import { sampleCatalog, type Catalog } from "@/lib/catalog";
import { changedRows, noChanges } from "@/lib/catalog-db";
import { STORE_ACCOUNT_EMAIL } from "@/lib/sample-data";

describe("Duas abas abertas (7.241)", () => {
  it("a conta de loja guardada: vazia continua vazia; sem ela (antes da Etapa 16), a de exemplo", () => {
    expect(savedOwnerEmail("")).toBe("");
    expect(savedOwnerEmail("dona@loja.com")).toBe("dona@loja.com");
    expect(savedOwnerEmail(undefined)).toBe(STORE_ACCOUNT_EMAIL);
    expect(savedOwnerEmail(null)).toBe(STORE_ACCOUNT_EMAIL);
    expect(savedOwnerEmail(42)).toBe(STORE_ACCOUNT_EMAIL);
  });

  it("as lojas lidas de novo do aparelho não parecem mudadas", () => {
    // No aparelho do entregador ou do cliente, o banco não mostra a conta de loja (Etapa 98).
    const fromBanco: Catalog = {
      ...sampleCatalog,
      stores: sampleCatalog.stores.map((store) => ({ ...store, ownerEmail: "" })),
    };
    const readBack = (rule: (value: unknown) => string): Catalog => {
      const kept = JSON.parse(JSON.stringify(fromBanco)) as Catalog;
      return {
        ...kept,
        stores: kept.stores.map((s) => ({ ...s, ownerEmail: rule(s.ownerEmail) })),
      };
    };
    // Antes: a conta vazia voltava como a de exemplo, e todas as lojas pareciam mudadas.
    const before = (value: unknown) =>
      typeof value === "string" && value ? value : STORE_ACCOUNT_EMAIL;
    expect(changedRows(fromBanco, readBack(before)).stores).toHaveLength(
      sampleCatalog.stores.length,
    );
    expect(noChanges(changedRows(fromBanco, readBack(savedOwnerEmail)))).toBe(true);
  });

  it("o que vem da outra aba não é salvo de novo por esta", () => {
    const provider = readFileSync("src/components/AppProvider.tsx", "utf8");
    const start = provider.indexOf("const follow = (event: StorageEvent)");
    const follow = provider.slice(start, provider.indexOf('addEventListener("storage", follow)'));
    expect(start).toBeGreaterThan(0);
    expect(follow).toContain("const next = readState(event.newValue);");
    expect(follow).toContain("if (synced.current) synced.current = next.catalog;");
    expect(follow.indexOf("synced.current = next.catalog")).toBeLessThan(
      follow.indexOf("setState(next);"),
    );
    // The save of the catalog skips what the banco has already (synced).
    expect(provider).toContain(
      "if (!ready || !synced.current || synced.current === savedCatalog) return;",
    );
    expect(provider).toContain("ownerEmail: savedOwnerEmail(raw.ownerEmail),");
  });
});
