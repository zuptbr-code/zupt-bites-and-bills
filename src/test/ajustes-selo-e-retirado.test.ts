import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { lastStepTime, readyChipText } from "@/lib/orders";

const mark = { name: "Rafael", phone: "(35) 99812-3401", at: "12:35" };

describe("o selo da lista de pedidos do Painel da loja (7.302)", () => {
  it("says the courier is on the way once he accepted", () => {
    expect(readyChipText({ accepted: null })).toBe("Esperando o entregador");
    expect(readyChipText({ accepted: mark })).toBe("Entregador a caminho");
  });

  it("keeps the old text for pickup and for damaged data", () => {
    expect(readyChipText({ pickup: true, accepted: null })).toBe("Esperando o cliente");
    expect(readyChipText({})).toBe("Esperando o entregador");
    expect(readyChipText({ accepted: { name: 1 } as unknown as typeof mark })).toBe(
      "Esperando o entregador",
    );
  });

  it("the list uses the rule", () => {
    const screen = readFileSync(resolve(__dirname, "../routes/painel.$slug.tsx"), "utf8");
    expect(screen).toContain("{readyChipText(order)}");
    expect(screen).not.toContain('"Esperando o entregador"');
  });
});

describe("a hora embaixo de Retirado (7.302)", () => {
  it("picking up, the expected ready hour goes away once the order is ready", () => {
    expect(lastStepTime({ pickup: true, arrival: "11:06", times: { aceito: "10:05" } })).toBe(
      "11:06",
    );
    expect(
      lastStepTime({ pickup: true, arrival: "11:06", times: { aceito: "10:05", pronto: "10:21" } }),
    ).toBe("");
    expect(
      lastStepTime({
        pickup: true,
        arrival: "11:06",
        times: { pronto: "10:21", entregue: "10:40" },
      }),
    ).toBe("10:40");
  });

  it("with delivery, the expected hour stays until it arrives", () => {
    expect(lastStepTime({ arrival: "12:50", times: { pronto: "12:30" } })).toBe("12:50");
    expect(lastStepTime({ arrival: "12:50", times: { saiu: "12:38" } })).toBe("12:50");
    expect(lastStepTime({ arrival: "12:50", times: { entregue: "12:55" } })).toBe("12:55");
    expect(lastStepTime({ arrival: "", times: {} })).toBe("");
  });

  it("the order screen uses the rule", () => {
    const screen = readFileSync(resolve(__dirname, "../routes/pedido.$numero.tsx"), "utf8");
    expect(screen).toContain("lastStepTime(order)");
  });
});
