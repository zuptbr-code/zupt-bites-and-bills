import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { BUZZ_MS, flightTo, minimumFill } from "@/lib/por-na-sacola";

const css = readFileSync(resolve(__dirname, "../styles.css"), "utf8");

describe("a linha do pedido mínimo (Polimento 5)", () => {
  it("enche conforme o pedido chega perto do mínimo", () => {
    expect(minimumFill(0, 2000)).toBe(0);
    expect(minimumFill(650, 2000)).toBe(0.325);
    expect(minimumFill(1300, 2000)).toBe(0.65);
    expect(minimumFill(2000, 2000)).toBe(1);
  });

  it("nunca passa de cheia nem fica abaixo de vazia", () => {
    expect(minimumFill(2900, 2000)).toBe(1);
    expect(minimumFill(-100, 2000)).toBe(0);
  });

  it("loja sem pedido mínimo, ou valor que não veio: a linha está cheia", () => {
    expect(minimumFill(650, 0)).toBe(1);
    expect(minimumFill(Number.NaN, 2000)).toBe(1);
    expect(minimumFill(650, Number.POSITIVE_INFINITY)).toBe(1);
  });
});

describe("a foto que voa até a barra da sacola (Polimento 5)", () => {
  const photo = { left: 280, top: 400, width: 112, height: 112 };
  const count = { left: 30, top: 790, width: 40, height: 40 };

  it("fica do tamanho da bolinha da sacola, com o meio no meio dela", () => {
    const path = flightTo(photo, count);
    expect(path).not.toBeNull();
    const { x, y, scale } = path!;
    expect(scale).toBeCloseTo(40 / 112);
    expect(photo.left + x + (photo.width * scale) / 2).toBeCloseTo(count.left + count.width / 2, 0);
    expect(photo.top + y + (photo.height * scale) / 2).toBeCloseTo(count.top + count.height / 2, 0);
  });

  it("anda para baixo e para a esquerda quando a barra está embaixo, à esquerda", () => {
    expect(flightTo(photo, count)).toEqual({ x: -250, y: 390, scale: 40 / 112 });
  });

  it("sem medida (a foto ou a barra não estão na tela), a foto não voa", () => {
    expect(flightTo({ ...photo, width: 0 }, count)).toBeNull();
    expect(flightTo(photo, { ...count, top: Number.NaN })).toBeNull();
  });
});

describe("o toque, a barra e a linha (Polimento 5)", () => {
  it("o celular vibra de leve: um toque curto", () => {
    expect(BUZZ_MS).toBeGreaterThan(0);
    expect(BUZZ_MS).toBeLessThanOrEqual(20);
  });

  it("a barra sobe deslizando e a linha enche, sem movimento para quem desligou as animações", () => {
    for (const name of ["sobe", "enche"]) {
      expect(css).toContain(`@keyframes ${name} {`);
      expect(css).toMatch(
        new RegExp(
          `@utility ${name} \\{\\s*animation: ${name} [^;]+;\\s*@media \\(prefers-reduced-motion: reduce\\) \\{\\s*animation: none;`,
        ),
      );
    }
  });
});
