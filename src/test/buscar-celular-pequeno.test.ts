// Acerto A1 (docs/plano-cliente.md, seção 9, 27/12/2026): a Buscar no celular pequeno (320 px).
// Os quadrados das categorias ganham espaço como os do Início; de 360 px para cima, iguais.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const buscar = readFileSync("src/routes/buscar.tsx", "utf8");
const inicio = readFileSync("src/routes/index.tsx", "utf8");
const tile =
  "flex size-[74px] items-center justify-center rounded-[22px] text-brand max-[359px]:size-[62px] max-[359px]:rounded-[20px]";

describe("Acerto A1: a Buscar em 320 px", () => {
  it("os quadrados: 74 px como antes, 62 px só abaixo de 360 px, iguais aos do Início", () => {
    expect(buscar).toContain(tile);
    expect(inicio).toContain(tile);
    expect(buscar).toContain('className="mt-4 grid grid-cols-4 gap-2"');
    expect(buscar).toContain("<Icon size={31} strokeWidth={1.5} />");
  });
});
