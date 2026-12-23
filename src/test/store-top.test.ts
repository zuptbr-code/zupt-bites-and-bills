import { describe, expect, it } from "vitest";

import {
  COVER_SLOWER,
  TOP_BAR_FROM,
  coverShift,
  topBarShows,
  tabsScrollTo,
  tabsStuck,
} from "@/lib/store-top";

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

describe("a barra de abas anda sozinha (Polimento 3)", () => {
  it("quando todas as abas cabem, a barra fica parada", () => {
    expect(tabsScrollTo(20, 80, 412, 400)).toBe(0);
    expect(tabsScrollTo(300, 90, 412, 412)).toBe(0);
  });

  it("a aba marcada fica no meio da barra", () => {
    expect(tabsScrollTo(400, 100, 320, 1000)).toBe(290);
    expect(tabsScrollTo(400, 101, 320, 1000)).toBe(291);
  });

  it("nas primeiras abas, a barra fica no começo", () => {
    expect(tabsScrollTo(20, 80, 320, 1000)).toBe(0);
    expect(tabsScrollTo(110, 60, 320, 1000)).toBe(0);
  });

  it("nas últimas abas, a barra para no fim (sem espaço vazio depois da última)", () => {
    expect(tabsScrollTo(900, 80, 320, 1000)).toBe(680);
  });

  it("sem as medidas (aba ainda não desenhada), a barra fica no começo", () => {
    expect(tabsScrollTo(Number.NaN, 80, 320, 1000)).toBe(0);
  });
});

describe("as abas grudadas no topo (Polimento 3)", () => {
  it("grudadas quando chegam na linha onde grudam", () => {
    expect(tabsStuck(56, 56)).toBe(true);
    expect(tabsStuck(56.4, 56)).toBe(true);
  });

  it("soltas enquanto estão mais embaixo, no lugar delas", () => {
    expect(tabsStuck(57, 56)).toBe(false);
    expect(tabsStuck(420, 56)).toBe(false);
  });
});
