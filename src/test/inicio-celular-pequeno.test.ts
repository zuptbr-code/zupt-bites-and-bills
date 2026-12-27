// Etapa C6 do plano das telas do cliente (docs/plano-cliente.md, 27/12/2026): o Início no celular
// pequeno (320 px). Só abaixo de 360 px muda; de 360 px para cima, igual a antes.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const inicio = readFileSync("src/routes/index.tsx", "utf8");

describe("Etapa C6: o Início em 320 px", () => {
  it("os quadrados das categorias: 74 px como antes, 62 px só abaixo de 360 px", () => {
    expect(inicio).toContain(
      "flex size-[74px] items-center justify-center rounded-[22px] text-brand max-[359px]:size-[62px] max-[359px]:rounded-[20px]",
    );
    expect(inicio).toContain('className="mt-5 grid grid-cols-4 gap-2"');
  });

  it('"Convidar amigos" numa linha só, com as mesmas letras', () => {
    expect(inicio).toContain(
      "px-[18px] text-[15px] font-bold whitespace-nowrap text-secondary-foreground max-[359px]:px-4",
    );
  });
});
