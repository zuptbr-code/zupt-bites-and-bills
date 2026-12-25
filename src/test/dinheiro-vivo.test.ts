import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Polimento 35 (7.71): "Para onde vai o seu dinheiro" enche suave, parte por parte.
describe('"Para onde vai o seu dinheiro" vivo (Polimento 35)', () => {
  const screen = readFileSync("src/routes/sacola.tsx", "utf8");
  const styles = readFileSync("src/styles.css", "utf8");

  it("cada parte espera vazia e enche na sua vez, quando a caixa aparece na tela", () => {
    expect(screen).toContain('${moneySeen ? "parte-enche" : "parte-espera"}');
    expect(screen).toContain("animationDelay: `${index * PART_DELAY_MS}ms`");
    expect(screen).toContain("const PART_DELAY_MS = 140;");
    expect(screen).toContain("new IntersectionObserver(");
    expect(screen).toContain("const moneySeen = useSeen(moneyBox, ready);");
  });

  it("depois, cada parte cresce ou diminui suave quando os valores mudam", () => {
    expect(screen).toContain("transition-[flex-grow] duration-500 ease-out");
  });

  it("enche da esquerda, e fica parada e cheia para quem desligou as animações", () => {
    const wait = styles.slice(styles.indexOf("@utility parte-espera"));
    expect(wait).toMatch(/transform-origin: left;\s*scale: 0 1;/);
    expect(wait).toMatch(/prefers-reduced-motion: reduce\) \{\s*scale: 1 1;/);
    const fill = styles.slice(styles.indexOf("@utility parte-enche"));
    expect(fill).toMatch(/animation: parte-enche [^;]+ both;/);
    expect(fill).toMatch(/prefers-reduced-motion: reduce\) \{\s*animation: none;/);
    expect(styles).toMatch(/@keyframes parte-enche \{\s*from \{\s*scale: 0 1;/);
  });
});
