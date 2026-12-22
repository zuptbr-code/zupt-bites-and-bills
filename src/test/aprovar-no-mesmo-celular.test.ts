import { describe, expect, it } from "vitest";

import { catalogRows, storeSaveArea } from "@/lib/catalog-db";
import { sampleCatalog } from "@/lib/catalog";

const row = catalogRows(sampleCatalog).stores[0];
if (!row) throw new Error("sem loja de exemplo");

describe("quem grava a mudança da loja", () => {
  it("aprovar vai como o dono, mesmo com a conta da loja no mesmo celular", () => {
    const before = { ...row, status: "aguardando" };
    const after = { ...row, status: "aprovada" };
    expect(storeSaveArea(before, after, true, true)).toBe("dono");
  });

  it("a cobrança da loja também vai como o dono", () => {
    const after = { ...row, billing: { trialMonths: 1 } as unknown as typeof row.billing };
    expect(storeSaveArea(row, after, true, true)).toBe("dono");
  });

  it("o resto da loja vai como a própria loja", () => {
    const after = { ...row, name: "Outro nome" };
    expect(storeSaveArea(row, after, true, true)).toBe("loja");
    expect(storeSaveArea(row, after, true, false)).toBe("loja");
  });

  it("loja nova vai como a loja; sem a loja no celular, vai como o dono", () => {
    expect(storeSaveArea(undefined, row, true, true)).toBe("loja");
    expect(storeSaveArea(row, { ...row, name: "X" }, false, true)).toBe("dono");
  });

  it("sem o dono, a loja pede de novo a aprovação como loja", () => {
    const before = { ...row, status: "nao-aprovada" };
    const after = { ...row, status: "aguardando" };
    expect(storeSaveArea(before, after, true, false)).toBe("loja");
  });
});
