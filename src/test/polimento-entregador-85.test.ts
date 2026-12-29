// Etapa 85 (plano do polimento do entregador): o cliente sobe depois de pegar (P2), os botões
// grandes lado a lado (P3), "O que levar" (P4, decisão D1) e a entrega feita com festa e o total
// do dia (P5).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { CARRY_SHOWN, carryLines, todayText } from "@/lib/courier";
import type { Catalog } from "@/lib/catalog";

const page = readFileSync("src/routes/entregador.entrega.$numero.tsx", "utf8");
const catalog = {
  stores: [],
  items: [
    { id: "x", name: "X-Burguer" },
    { id: "r", name: "Refrigerante lata" },
    { id: "p", name: "Picanha" },
  ],
} as unknown as Catalog;

describe("P4: O que levar", () => {
  it("com as quantidades e sem os preços", () => {
    const lines = carryLines(
      {
        lines: [
          { itemId: "x", qty: 2, unitCents: 2990 },
          { itemId: "r", qty: 1, unitCents: 600 },
          { itemId: "p", qty: 2, grams: 500, unitCents: 2500, kgCents: 9990 },
          { itemId: "sumiu", qty: 1 },
        ],
      },
      catalog,
    );
    expect(lines).toEqual(["2x X-Burguer", "1x Refrigerante lata", "500 g Picanha", "1x Item"]);
    expect(lines.join(" ")).not.toContain("R$");
  });
  it("mostra 5 e Ver todos", () => {
    expect(CARRY_SHOWN).toBe(5);
    expect(page).toContain("Ver todos ({carry.length})");
  });
});

describe("P5: a entrega feita", () => {
  it("o total do dia, no singular e no plural", () => {
    expect(todayText({ deliveries: 5, earnedCents: 2450 })).toBe("Hoje: 5 entregas · R$ 24,50");
    expect(todayText({ deliveries: 1, earnedCents: 490 })).toBe("Hoje: 1 entrega · R$ 4,90");
  });
  it("a festa só na hora de confirmar, e com as contas de Ganhos", () => {
    expect(page).toContain("onDelivered={() => setJustDelivered(order.number)}");
    expect(page).toContain('className={`size-7 text-brand ${party ? "z-festa" : ""}`}');
    expect(page).toContain('"hoje", now)');
  });
});

describe("P2 e P3: a ordem e os botões", () => {
  it("antes de pegar a loja primeiro; depois, o cliente logo embaixo do botão e a loja no fim", () => {
    const flat = page.replace(/\s+/g, " ");
    expect(flat).toContain(
      '{view === "antes" ? ( <> {storeBox} {carryBox} {customerBox} {chargeBox} {earnBox} </> ) : ( <> {customerBox} {chargeBox} {earnBox} {carryBox} {storeBox} </> )}',
    );
  });
  it("lado a lado, do mesmo tamanho, com o nome para o leitor de tela", () => {
    expect(page).toContain('return <div className="mt-3 flex gap-2">{children}</div>;');
    expect(page).toContain("flex h-[72px] min-w-0 flex-1 flex-col");
    for (const label of [
      "Abrir no mapa o endereço da loja",
      "Ligar para a loja",
      "Abrir no mapa o endereço do cliente",
      "Ligar para o cliente",
      "Mandar WhatsApp para o cliente",
    ]) {
      expect(page).toContain(`aria-label="${label}"`);
    }
  });
});
