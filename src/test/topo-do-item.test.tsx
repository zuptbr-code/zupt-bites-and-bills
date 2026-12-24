import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ItemTop } from "@/components/ItemTop";
import { coverShift, TOP_BAR_FROM } from "@/lib/store-top";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// The Voltar links, without the router: an <a> with the address it opens.
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    children,
    ...rest
  }: {
    to: string;
    params: { slug: string };
    children: ReactNode;
  }) => (
    <a href={to.replace("$slug", params.slug)} {...rest}>
      {children}
    </a>
  ),
}));

const lanche = {
  photo: "https://fotos.exemplo/curto-classic.jpg",
  alt: "Curto Classic",
  name: "Curto Classic",
  id: "curto-classic",
};

let frames: FrameRequestCallback[] = [];
const runFrames = () =>
  act(() => {
    const now = frames;
    frames = [];
    for (const frame of now) frame(0);
  });
function scrollPage(y: number) {
  Object.defineProperty(window, "scrollY", { configurable: true, value: y });
  act(() => {
    window.dispatchEvent(new Event("scroll"));
  });
  runFrames();
}

function show(item = lanche) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() => root.render(<ItemTop slug="curto-burguer" item={item} />));
  runFrames();
  const bar = place.querySelector("[data-barra-fina]") as HTMLElement;
  const round = place.querySelector('a[aria-label="Voltar para a loja"]')
    ?.parentElement as HTMLElement;
  const photo = place.querySelector("[data-foto-movel]") as HTMLElement;
  return { place, root, bar, round, photo };
}

beforeEach(() => {
  frames = [];
  vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => frames.push(frame));
  vi.stubGlobal("cancelAnimationFrame", () => undefined);
  Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

// Polimento 20 (7.54): na tela do item, a foto sobe mais devagar e a barra fina aparece em cima.
describe("Topo da tela do item ao rolar (Polimento 20)", () => {
  it("no alto da página: só o Voltar redondo; a barra fina está escondida", () => {
    const { bar, round, root } = show();
    expect(round.getAttribute("aria-hidden")).toBeNull();
    expect(round.hasAttribute("inert")).toBe(false);
    expect(bar.getAttribute("aria-hidden")).toBe("true");
    expect(bar.hasAttribute("inert")).toBe(true);
    expect(bar.className).toContain("opacity-0");
    act(() => root.unmount());
  });

  it("rolando: a barra fina aparece com Voltar e o nome do item, como na loja", () => {
    const { bar, round, root } = show();
    scrollPage(TOP_BAR_FROM - 1);
    expect(bar.hasAttribute("inert")).toBe(true);
    scrollPage(TOP_BAR_FROM);
    expect(bar.getAttribute("aria-hidden")).toBeNull();
    expect(bar.hasAttribute("inert")).toBe(false);
    expect(bar.className).toContain("opacity-100");
    expect(bar.className).toContain("fixed top-0");
    expect(bar.querySelector("a")?.getAttribute("aria-label")).toBe("Voltar para a loja");
    expect(bar.querySelector("a")?.getAttribute("href")).toBe("/loja/curto-burguer");
    expect(bar.querySelector("p")?.textContent).toBe("Curto Classic");
    expect(bar.querySelector("p")?.className).toContain("truncate");
    // While the bar shows, the round Voltar does not work.
    expect(round.getAttribute("aria-hidden")).toBe("true");
    expect(round.hasAttribute("inert")).toBe(true);
    scrollPage(0);
    expect(bar.hasAttribute("inert")).toBe(true);
    expect(round.hasAttribute("inert")).toBe(false);
    act(() => root.unmount());
  });

  it("a foto sobe mais devagar que a página, dentro do mesmo lugar", () => {
    const { photo, root } = show();
    expect(photo.hasAttribute("data-foto-do-topo")).toBe(true);
    expect(photo.parentElement?.className).toContain("overflow-hidden");
    Object.defineProperty(photo.parentElement, "offsetHeight", { configurable: true, value: 440 });
    scrollPage(100);
    expect(photo.style.transform).toBe(`translate3d(0, ${coverShift(100, 440)}px, 0)`);
    scrollPage(1000);
    expect(photo.style.transform).toBe(`translate3d(0, ${coverShift(1000, 440)}px, 0)`);
    scrollPage(0);
    expect(photo.style.transform).toBe("");
    act(() => root.unmount());
  });

  it("com menos movimento no celular, a foto não anda (a barra aparece igual)", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce") }));
    const { photo, bar, root } = show();
    Object.defineProperty(photo.parentElement, "offsetHeight", { configurable: true, value: 440 });
    scrollPage(100);
    expect(photo.style.transform).toBe("");
    expect(bar.hasAttribute("inert")).toBe(false);
    expect(bar.className).toContain("motion-reduce:transition-none");
    act(() => root.unmount());
  });

  it("item sem foto: a faixa com o Z também sobe devagar, e a barra aparece igual", () => {
    const { photo, bar, root } = show({ ...lanche, photo: "" });
    Object.defineProperty(photo.parentElement, "offsetHeight", { configurable: true, value: 232 });
    scrollPage(200);
    expect(photo.style.transform).toBe(`translate3d(0, ${coverShift(200, 232)}px, 0)`);
    expect(bar.querySelector("p")?.textContent).toBe("Curto Classic");
    act(() => root.unmount());
  });
});
