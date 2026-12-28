// Etapa 77 do plano do fechamento final (pedido do dono em 28/12/2026: "Sim, pode começar as
// etapas 73 a 79 no automático"): a loja mais leve. Na página da loja, a foto de cada item só vem
// quando chega perto da tela; até lá, o mesmo fundo claro de uma foto a caminho. A capa chega
// primeiro. A aparência e o tamanho das fotos não mudam.
import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NEAR_SCREEN_MARGIN, Picture } from "@/components/Picture";
import { returnFrom, returningItem, takeReturning } from "@/lib/vitrine";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Watch = { fire: (near: boolean) => void; margin: string | undefined; gone: boolean };
const watches: Watch[] = [];

class FakeObserver {
  watch: Watch;
  constructor(seen: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    this.watch = {
      margin: options?.rootMargin,
      gone: false,
      fire: (near) =>
        seen(
          [{ isIntersecting: near } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        ),
    };
    watches.push(this.watch);
  }
  observe() {}
  unobserve() {}
  disconnect() {
    this.watch.gone = true;
  }
  takeRecords() {
    return [];
  }
}

let place: HTMLDivElement | null = null;
afterEach(() => {
  place?.remove();
  place = null;
  watches.length = 0;
  vi.unstubAllGlobals();
});

function show(node: React.ReactElement) {
  place = document.createElement("div");
  document.body.append(place);
  const root = createRoot(place);
  act(() => root.render(node));
  return place;
}

const photo = (
  <Picture
    src="https://fotos.exemplo/x.jpg"
    alt="Foto do X-Burguer"
    nearScreen
    frame="size-28 rounded-3xl"
    className="object-cover"
    data-foto-do-item=""
  />
);

describe("Etapa 77: a loja mais leve", () => {
  it("longe da tela, a foto não vem: o fundo claro, do mesmo tamanho, com o nome da foto", () => {
    vi.stubGlobal("IntersectionObserver", FakeObserver);
    const box = show(photo);
    expect(box.querySelector("img")).toBeNull();
    const waiting = box.querySelector("[data-foto-longe]");
    expect(waiting?.className).toContain("size-28 rounded-3xl");
    expect(waiting?.className).toContain("bg-muted");
    expect(waiting?.getAttribute("role")).toBe("img");
    expect(waiting?.getAttribute("aria-label")).toBe("Foto do X-Burguer");
    expect(watches[0]?.margin).toBe(NEAR_SCREEN_MARGIN);
  });

  it("perto da tela, a foto vem, e a espera acaba", () => {
    vi.stubGlobal("IntersectionObserver", FakeObserver);
    const box = show(photo);
    act(() => watches[0]!.fire(false));
    expect(box.querySelector("img")).toBeNull();
    act(() => watches[0]!.fire(true));
    const img = box.querySelector("img[data-foto-do-item]");
    expect(img?.getAttribute("src")).toBe("https://fotos.exemplo/x.jpg");
    expect(box.querySelector("[data-foto-longe]")).toBeNull();
    expect(watches[0]!.gone).toBe(true);
  });

  it("no servidor, a página já vem sem a foto do item (a capa chega primeiro)", () => {
    const html = renderToString(photo);
    expect(html).not.toContain("<img");
    expect(html).toContain("data-foto-longe");
  });

  it("onde o navegador não sabe dizer, a foto vem como antes", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const box = show(photo);
    expect(box.querySelector("img")?.getAttribute("src")).toBe("https://fotos.exemplo/x.jpg");
  });

  it("sem nearScreen, nada muda (capa, logo e as outras telas)", () => {
    vi.stubGlobal("IntersectionObserver", FakeObserver);
    const box = show(
      <Picture src="https://fotos.exemplo/capa.jpg" alt="Capa" frame="aspect-video" />,
    );
    expect(box.querySelector("img")?.getAttribute("src")).toBe("https://fotos.exemplo/capa.jpg");
    expect(watches).toHaveLength(0);
    expect(
      renderToString(<Picture src="https://fotos.exemplo/capa.jpg" alt="Capa" frame="x" />),
    ).toContain("<img");
  });

  it("sem foto, o desenho do Z, como antes", () => {
    vi.stubGlobal("IntersectionObserver", FakeObserver);
    const box = show(<Picture src="" alt="Sem foto" nearScreen frame="size-28" />);
    expect(box.querySelector("img")).toBeNull();
    expect(box.querySelector("[data-foto-longe]")).toBeNull();
    expect(box.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe("Sem foto");
  });

  it("a foto sem descrição fica escondida dos leitores de tela enquanto espera", () => {
    vi.stubGlobal("IntersectionObserver", FakeObserver);
    const box = show(
      <Picture src="https://fotos.exemplo/y.jpg" alt="" nearScreen frame="size-28" />,
    );
    const waiting = box.querySelector("[data-foto-longe]");
    expect(waiting?.getAttribute("role")).toBeNull();
    expect(waiting?.getAttribute("aria-hidden")).toBe("true");
  });

  it("voltando de um item, a página sabe qual é sem tirar a vez do Polimento 22", () => {
    returnFrom("x-burguer");
    expect(returningItem()).toBe("x-burguer");
    expect(returningItem()).toBe("x-burguer");
    expect(takeReturning()).toBe("x-burguer");
    expect(returningItem()).toBeNull();
  });

  it("a página da loja usa nearScreen só nas fotos dos itens", () => {
    const page = readFileSync("src/routes/loja.$slug.tsx", "utf8");
    expect(page.match(/nearScreen=/g)).toHaveLength(1);
    expect(page).toContain("nearScreen={item.id !== returningItem()}");
    expect(page).toContain('fetchPriority="high"');
  });
});
