import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { ITEM_PHOTO } from "@/lib/vitrine";

const css = readFileSync(resolve(__dirname, "../styles.css"), "utf8");

describe("a foto do item cresce até a página do item (Polimento 4)", () => {
  it("as duas fotos e a animação usam o mesmo nome", () => {
    expect(ITEM_PHOTO).toBe("foto-do-item");
    expect(css).toContain(`::view-transition-group(${ITEM_PHOTO})`);
    expect(css).toContain(`::view-transition-old(${ITEM_PHOTO})`);
    expect(css).toContain(`::view-transition-new(${ITEM_PHOTO})`);
  });

  it("quem desligou as animações no celular vê a página do item abrir, sem a foto andando", () => {
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{\s*::view-transition-group\(\*\),\s*::view-transition-old\(\*\),\s*::view-transition-new\(\*\) \{\s*animation: none !important;/,
    );
  });
});
