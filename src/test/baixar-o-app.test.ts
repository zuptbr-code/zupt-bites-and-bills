import { describe, expect, it } from "vitest";

import { INSTALL_BANNER_MS, installSteps, phoneOf, shouldInvite } from "@/lib/install-banner";

describe("o convite para baixar o app", () => {
  it("fica 5 segundos", () => {
    expect(INSTALL_BANNER_MS).toBe(5000);
  });

  it("só no navegador, uma vez por visita", () => {
    expect(shouldInvite(false, false)).toBe(true);
    expect(shouldInvite(true, false)).toBe(false);
    expect(shouldInvite(false, true)).toBe(false);
  });

  it("sem a janela do celular, ensina o caminho de cada celular", () => {
    expect(phoneOf("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)")).toBe("iphone");
    expect(phoneOf("Mozilla/5.0 (Linux; Android 14; SM-S918B)")).toBe("android");
    expect(installSteps("iphone")).toContain("Adicionar à Tela de Início");
    expect(installSteps("android")).toContain("Instalar app");
  });
});
