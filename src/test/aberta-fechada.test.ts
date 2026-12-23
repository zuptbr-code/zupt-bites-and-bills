import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { getStore, sampleCatalog, storeNextChange } from "@/lib/catalog";
import { opensText, type WeekHours } from "@/lib/hours";
import type { Store } from "@/lib/sample-data";

const css = readFileSync(resolve(__dirname, "../styles.css"), "utf8");

// Polimento 6 (7.40): "Aberta" with a pulsing green dot; a closed store says when it opens.
describe("aberta e fechada mais claras (Polimento 6)", () => {
  const at = (day: number, hours: number, minutes = 0) => new Date(2026, 11, day, hours, minutes);
  // Monday closed; the other days 18:00 às 23:30.
  const brasa: WeekHours = [
    { open: false, from: "", to: "" },
    ...Array.from({ length: 6 }, () => ({ open: true, from: "18:00", to: "23:30" })),
  ];
  const store = (over: Partial<Store> = {}): Store => ({
    ...getStore("brasa-do-bairro", sampleCatalog)!,
    hours: brasa,
    open: false,
    status: "aprovada",
    ...over,
  });

  it("diz hoje, amanhã ou o dia da semana", () => {
    expect(opensText(at(22, 18, 0), at(22, 10, 0))).toBe("Abre hoje às 18:00");
    expect(opensText(at(23, 18, 0), at(22, 23, 45))).toBe("Abre amanhã às 18:00");
    expect(opensText(at(29, 18, 0), at(27, 23, 45))).toBe("Abre terça às 18:00");
  });

  it("a loja fechada pelo horário diz quando abre", () => {
    const opens = storeNextChange(store(), at(22, 10, 0));
    expect(opens && opensText(opens, at(22, 10, 0))).toBe("Abre hoje às 18:00");
    // Sunday after closing: Monday is closed, so Tuesday.
    const later = storeNextChange(store(), at(27, 23, 45));
    expect(later && opensText(later, at(27, 23, 45))).toBe("Abre terça às 18:00");
  });

  it("sem horário, a loja fechada não promete hora", () => {
    expect(storeNextChange(store({ hours: null }), at(22, 10, 0))).toBeNull();
  });

  it("a bolinha pulsa e fica parada com menos movimento", () => {
    expect(css).toMatch(/@keyframes pulsa\s*\{/);
    expect(css).toMatch(
      /@utility pulsa\s*\{\s*animation: pulsa [^;]+infinite;\s*@media \(prefers-reduced-motion: reduce\)\s*\{\s*animation: none;/,
    );
  });
});
