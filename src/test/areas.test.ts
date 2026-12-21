import { describe, expect, it } from "vitest";

import { areaHome } from "@/lib/areas";

describe("areaHome (Etapa 44)", () => {
  it("leva para o início da área do endereço", () => {
    expect(areaHome("/painel/nao-existe/qualquer")).toBe("/painel");
    expect(areaHome("/painel")).toBe("/painel");
    expect(areaHome("/admin/xyz")).toBe("/admin");
    expect(areaHome("/entregador/entrega/9999/x")).toBe("/entregador");
  });

  it("o resto é do app do cliente", () => {
    expect(areaHome("/")).toBe("/");
    expect(areaHome("/qualquer-coisa")).toBe("/");
    expect(areaHome("/painelzinho")).toBe("/");
    expect(areaHome("/loja/brasa-do-bairro/x")).toBe("/");
  });
});
