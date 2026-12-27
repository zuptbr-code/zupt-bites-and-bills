import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  autoAcceptText,
  ordersToAccept,
  printsAlone,
  readAutoAccept,
  withAutoAccept,
} from "@/lib/auto-accept";
import { defaultPrinter } from "@/lib/print";

// Polimento 82 (aprovado pelo dono em 27/12/2026: "Pode fazer o aceitar pedidos automático no
// automático"): o interruptor "Aceitar pedidos automático" em Configurações da loja.
describe("Polimento 82: Aceitar pedidos automático", () => {
  it("o interruptor fica no aparelho e começa desligado", () => {
    expect(readAutoAccept(null)).toEqual([]);
    expect(readAutoAccept("não é JSON")).toEqual([]);
    expect(readAutoAccept('{"a":1}')).toEqual([]);
    expect(readAutoAccept('["curto-burguer", 3, "curto-burguer"]')).toEqual(["curto-burguer"]);
    expect(withAutoAccept([], "curto-burguer", true)).toEqual(["curto-burguer"]);
    expect(withAutoAccept(["curto-burguer"], "curto-burguer", true)).toEqual(["curto-burguer"]);
    expect(withAutoAccept(["a", "curto-burguer"], "curto-burguer", false)).toEqual(["a"]);
  });

  it("aceita só os pedidos da loja que esperam por ela, uma vez cada", () => {
    const orders = [
      { number: "1", storeSlug: "curto-burguer", status: "aguardando" as const },
      { number: "2", storeSlug: "curto-burguer", status: "aceito" as const },
      { number: "3", storeSlug: "outra", status: "aguardando" as const },
      { number: "4", storeSlug: "curto-burguer", status: "aguardando" as const },
    ];
    expect(ordersToAccept(orders, "curto-burguer", new Set())).toEqual(["1", "4"]);
    expect(ordersToAccept(orders, "curto-burguer", new Set(["1"]))).toEqual(["4"]);
  });

  it("imprime sozinho só com Imprimir ao aceitar e a impressora ligada direto", () => {
    expect(printsAlone(null)).toBe(false);
    expect(printsAlone({ ...defaultPrinter, printOnAccept: true, mode: "janela" })).toBe(false);
    expect(printsAlone({ ...defaultPrinter, printOnAccept: false, mode: "direto" })).toBe(false);
    expect(printsAlone({ ...defaultPrinter, printOnAccept: true, mode: "direto" })).toBe(true);
    expect(autoAcceptText(false, null)).toBe("Neste aparelho, com o Painel aberto");
    expect(autoAcceptText(true, { ...defaultPrinter, printOnAccept: true, mode: "direto" })).toBe(
      "Neste aparelho, com o Painel aberto. Já sai impresso",
    );
  });

  it("o interruptor está em Configurações da loja e o Painel aceita sozinho em toda tela", () => {
    const dados = readFileSync("src/routes/painel.$slug_.dados.tsx", "utf8");
    expect(dados).toContain('label="Aceitar pedidos automático"');
    expect(dados).toContain("setAutoAccept(slug, on)");
    const panel = readFileSync("src/components/Panel.tsx", "utf8");
    expect(panel).toContain("useAutoAccept(store);");
    const hook = readFileSync("src/components/useAutoAccept.ts", "utf8");
    expect(hook).toContain('moveOrder(number, "aceito")');
    expect(hook).toContain("printsAlone(store.printer)");
    expect(hook).toContain("tried.add(number)");
  });
});
