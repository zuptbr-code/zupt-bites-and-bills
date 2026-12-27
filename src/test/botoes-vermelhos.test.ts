// Plano de polimento, Etapa F4 (docs/plano-polimento.md, 27/12/2026): os botões de letra vermelha
// sobre o cinza claro ganham o fundo branco e a borda, como o "Cancelar pedido", para ficarem
// fáceis de ler. A cor das letras não muda.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const pill = "rounded-full border-2 border-border bg-card px-4";
const options = readFileSync("src/components/OptionsEditor.tsx", "utf8");
const delivery = readFileSync("src/routes/painel.$slug_.entrega.tsx", "utf8");

describe("Etapa F4: os botões de letra vermelha", () => {
  it('"Apagar" e "Tirar" das opções do item, com o fundo branco e a borda', () => {
    expect(options).toContain(`className="h-11 ${pill} text-base font-semibold text-destructive"`);
    expect(options).toContain(
      `className="flex h-11 items-center gap-2 ${pill} text-base font-semibold text-destructive"`,
    );
  });

  it('"Tirar" de cada bairro, em Entrega, do mesmo jeito', () => {
    expect(delivery).toContain(
      `className="flex h-11 items-center gap-2 ${pill} text-base font-semibold text-destructive"`,
    );
  });
});
