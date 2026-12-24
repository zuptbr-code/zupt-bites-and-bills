import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { pickedCount, type OptionGroup } from "@/lib/options";

const group = (kind: OptionGroup["kind"], max: number): OptionGroup => ({
  id: "g",
  name: "Grupo",
  kind,
  max,
  choices: [],
});

// Polimento 25 (7.59): as opções da tela do item mais claras.
describe("Opções mais claras (Polimento 25)", () => {
  it('nos adicionais, quanto já foi escolhido: "1 de 3" (nada antes da primeira escolha)', () => {
    expect(pickedCount(group("varios", 3), 0)).toBeNull();
    expect(pickedCount(group("varios", 3), 1)).toBe("1 de 3");
    expect(pickedCount(group("varios", 3), 3)).toBe("3 de 3");
    // Never more than the limit.
    expect(pickedCount(group("varios", 3), 4)).toBe("3 de 3");
  });

  it('nos sabores também; no "Escolha 1" e no grupo de uma só, sem número', () => {
    expect(pickedCount(group("sabores", 2), 1)).toBe("1 de 2");
    expect(pickedCount(group("um", 1), 1)).toBeNull();
    expect(pickedCount(group("varios", 1), 1)).toBeNull();
    expect(pickedCount(group("sabores", 1), 1)).toBeNull();
  });

  it('a tela: o ✓ verde no lugar de "Obrigatório", a contagem e o fundo da opção escolhida', () => {
    const screen = readFileSync("src/routes/loja.$slug_.$itemId.tsx", "utf8");
    expect(screen).toContain("const done = required && chosen.length > 0;");
    expect(screen).toContain("const count = pickedCount(group, chosen.length);");
    expect(screen).toMatch(/data-escolhido=""[\s\S]*bg-success[\s\S]*motion-reduce:animate-none/);
    expect(screen).toContain('<span className="sr-only">Escolhido</span>');
    expect(screen).toMatch(/data-contagem=""[\s\S]*bg-tint-mint/);
    expect(screen).toContain('${on ? "before:opacity-100" : "before:opacity-0"}');
    expect(screen).toContain('${on ? "font-semibold" : ""}');
  });
});
