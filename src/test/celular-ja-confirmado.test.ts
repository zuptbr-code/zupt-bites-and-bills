import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { confirmedOf, isConfirmed } from "@/lib/phone-code";

// Polimento 66 (7.108): entrar com o app aberto não pede de novo o código do celular confirmado.
const provider = readFileSync("src/components/AppProvider.tsx", "utf8");

describe("Celular já confirmado ao entrar com o app aberto (Polimento 66)", () => {
  it("ao entrar, o app guarda o celular confirmado da conta", () => {
    const enter = provider.slice(provider.indexOf("const enterWith = useCallback"));
    const body = enter.slice(0, enter.indexOf("}, []);"));
    expect(body).toContain("withAccount(current, area, result.account)");
    expect(body).toContain("[area]: result.account.confirmedPhone");
  });

  it("todas as áreas entram pelo mesmo caminho", () => {
    for (const area of ["cliente", "loja", "dono", "entregador"]) {
      expect(provider).toContain(`enterWith("${area}"`);
    }
  });

  it("o celular confirmado no banco vale para o celular da conta", () => {
    const confirmed = confirmedOf({
      phone: "5514998122017",
      phone_confirmed_at: "2026-12-24T19:16:00Z",
    });
    expect(isConfirmed(confirmed, "(14) 99812-2017")).toBe(true);
    // Conta nova, sem celular confirmado: continua pedindo o código.
    expect(
      isConfirmed(confirmedOf({ phone: "", phone_confirmed_at: null }), "(14) 99812-2017"),
    ).toBe(false);
  });
});
