import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Polimento 33 (7.69): ao rolar a sacola, o Voltar e "Sua sacola" ficam no alto, num fundo de vidro.
describe("O topo que fica na sacola (Polimento 33)", () => {
  const screen = readFileSync("src/routes/sacola.tsx", "utf8");

  it("o topo fica preso no alto, de vidro, acima da lista", () => {
    expect(screen).toMatch(/data-topo-da-sacola=""[\s\S]{0,200}sticky top-0 z-20/);
    expect(screen).toContain("bg-card/90");
    expect(screen).toContain("backdrop-blur-md");
    // The space under the top is now inside it (7 px and the line of 1 px): the places on the
    // page stay the same.
    expect(screen).toContain("pb-[7px] backdrop-blur-md");
    expect(screen).toContain('<ul className="divide-y divide-border border-b border-border">');
  });

  it("a linha de baixo só aparece depois de rolar, sem movimento para quem desligou", () => {
    expect(screen).toContain('scrolled ? "border-border shadow-sm" : "border-transparent"');
    expect(screen).toContain("window.scrollY > 4");
    expect(screen).toContain("motion-reduce:transition-none");
  });
});
