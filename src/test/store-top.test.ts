import { describe, expect, it } from "vitest";

import { COVER_SLOWER, TOP_BAR_FROM, coverShift, topBarShows } from "@/lib/store-top";

// Polimento 2: o topo da página da loja acompanha a rolagem.
describe("a capa sobe mais devagar que a lista", () => {
  it("parada no topo, a capa fica no lugar", () => {
    expect(coverShift(0, 232)).toBe(0);
  });

  it("puxada para baixo no topo (iPhone), a capa não anda", () => {
    expect(coverShift(-40, 232)).toBe(0);
  });

  it("ao rolar, a foto desce dentro da capa: sobe a 60% da velocidade da lista", () => {
    expect(COVER_SLOWER).toBe(0.4);
    expect(coverShift(100, 232)).toBe(40);
    expect(coverShift(30, 232)).toBe(12);
    expect(coverShift(33, 232)).toBe(13.2);
  });

  it("depois que a capa saiu da tela, a foto não anda mais", () => {
    expect(coverShift(232, 232)).toBe(92.8);
    expect(coverShift(900, 232)).toBe(92.8);
  });

  it("sem a altura da capa (ainda não desenhada), nada anda", () => {
    expect(coverShift(100, 0)).toBe(0);
    expect(coverShift(Number.NaN, 232)).toBe(0);
  });
});

describe("a barra fina do topo", () => {
  it("não aparece no topo da página, com os botões redondos da capa à vista", () => {
    expect(topBarShows(0)).toBe(false);
    expect(topBarShows(TOP_BAR_FROM - 1)).toBe(false);
  });

  it("aparece quando os botões redondos da capa saem da tela", () => {
    expect(TOP_BAR_FROM).toBe(48);
    expect(topBarShows(TOP_BAR_FROM)).toBe(true);
    expect(topBarShows(600)).toBe(true);
  });
});
