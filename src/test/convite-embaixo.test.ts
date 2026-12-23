import { describe, expect, it } from "vitest";

import { bannerLift } from "@/lib/install-banner";

// Polimento 7 (7.41): the invitation sits at the bottom, right above the bars fixed there.
describe("o convite para baixar o app fica embaixo (Polimento 7)", () => {
  const screen = 860;

  it("sem barra embaixo, fica no pé da tela", () => {
    expect(bannerLift([], screen)).toBe(0);
  });

  it("fica logo acima da barra mais alta (o menu, Ver sacola)", () => {
    expect(bannerLift([{ top: 788, height: 72 }], screen)).toBe(72);
    expect(
      bannerLift(
        [
          { top: 788, height: 72 },
          { top: 700, height: 160 },
        ],
        screen,
      ),
    ).toBe(160);
  });

  it("acompanha a barra da sacola subindo", () => {
    expect(bannerLift([{ top: 860, height: 96 }], screen)).toBe(0);
    expect(bannerLift([{ top: 812, height: 96 }], screen)).toBe(48);
    expect(bannerLift([{ top: 764, height: 96 }], screen)).toBe(96);
  });

  it("barra escondida, menu lateral ou janela não contam", () => {
    expect(bannerLift([{ top: 0, height: 0 }], screen)).toBe(0);
    expect(bannerLift([{ top: 0, height: 860 }], screen)).toBe(0);
    expect(bannerLift([{ top: 900, height: 72 }], screen)).toBe(0);
  });
});
