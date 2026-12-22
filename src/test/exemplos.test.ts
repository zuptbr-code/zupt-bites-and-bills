import { describe, expect, it } from "vitest";

import { BANCO_DE_TESTE, type Banco } from "@/lib/bancos";
import { emptyCatalog, examplesOn, noCouriers, noOwnerSettings, noProfile } from "@/lib/exemplos";
import { readCouriers } from "@/lib/courier";

const verdade: Banco = { ...BANCO_DE_TESTE, kind: "verdade", devicePrefix: "zupt:verdade" };

describe("os exemplos só no banco de teste (Etapa F2)", () => {
  it("o banco de teste começa com os exemplos; o de verdade, sem", () => {
    expect(examplesOn(BANCO_DE_TESTE)).toBe(true);
    expect(examplesOn(verdade)).toBe(false);
    expect(examplesOn()).toBe(true);
  });

  it("no banco de verdade não há loja, item, entregador, conta, Pix nem quem recebe de exemplo", () => {
    expect(emptyCatalog).toEqual({ stores: [], items: [], couriers: {} });
    expect(noCouriers).toEqual({
      accounts: [],
      session: null,
      links: [],
      requests: [],
      payments: [],
    });
    expect(noProfile).toEqual({ name: "", phone: "", email: "" });
    expect(noOwnerSettings.pixKey).toBe("");
    expect(noOwnerSettings.receiver).toBe("");
  });

  it("o app do entregador vazio continua vazio depois de guardado no aparelho", () => {
    expect(readCouriers(JSON.parse(JSON.stringify(noCouriers)), emptyCatalog)).toEqual(noCouriers);
  });
});
