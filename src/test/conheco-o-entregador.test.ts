import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  KNOWS_COURIER_ERROR,
  KNOWS_COURIER_LABEL,
  checkCourier,
  checkCourierInvite,
} from "@/lib/catalog";

// Polimento 61 (7.103): para convidar um entregador, a loja marca que o conhece e responde por ele.
describe('Caixinha "Conheço este entregador" ao convidar (Polimento 61)', () => {
  const good = { name: "Rafa", phone: "(35) 91234-5678" };

  it("a frase é a do plano, palavra por palavra", () => {
    expect(KNOWS_COURIER_LABEL).toBe("Conheço este entregador e me responsabilizo por ele.");
  });

  it("sem marcar, o convite não sai", () => {
    expect(checkCourierInvite(good, false)).toEqual({ knows: KNOWS_COURIER_ERROR });
  });

  it("marcada, com nome e celular certos, o convite sai", () => {
    expect(checkCourierInvite(good, true)).toEqual({});
  });

  it("o nome e o celular continuam conferidos como antes", () => {
    const empty = { name: "", phone: "" };
    expect(checkCourierInvite(empty, true)).toEqual(checkCourier(empty));
  });

  it("na tela, Adicionar confere a caixinha e ela volta desmarcada", () => {
    const screen = readFileSync("src/routes/painel.$slug_.entrega.tsx", "utf8");
    expect(screen).toContain('id="conheco-o-entregador"');
    expect(screen).toContain("{KNOWS_COURIER_LABEL}");
    const add = screen.slice(screen.indexOf("const addCourier = () => {"));
    expect(add.slice(0, add.indexOf("};"))).toContain(
      "if (Object.keys(checkCourierInvite(courier, knowsCourier)).length > 0) return;",
    );
    expect(add.slice(0, add.indexOf("};"))).toContain("setKnowsCourier(false);");
  });
});
