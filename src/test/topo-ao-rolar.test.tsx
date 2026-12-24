import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AboutTop } from "@/components/AboutTop";
import { coverShift, TOP_BAR_FROM } from "@/lib/store-top";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// The Voltar link, without the router: an <a> with the address it opens.
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    search,
    children,
    ...rest
  }: {
    to: string;
    params: { slug: string };
    search: { previa?: string };
    children: ReactNode;
  }) => (
    <a
      href={to.replace("$slug", params.slug) + (search.previa ? `?previa=${search.previa}` : "")}
      {...rest}
    >
      {children}
    </a>
  ),
}));

const store = { slug: "brasa-do-bairro", name: "Brasa do Bairro", cover: "capa.jpg", alt: "Capa" };

// The frames of the page: the test runs them when it wants.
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

function show(props: Partial<Parameters<typeof AboutTop>[0]> = {}) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  const onFavorite = vi.fn();
  const onShare = vi.fn();
  act(() =>
    root.render(
      <AboutTop
        store={store}
        from={null}
        favorite={false}
        onFavorite={onFavorite}
        onShare={onShare}
        {...props}
      />,
    ),
  );
  runFrames();
  const bar = place.querySelector("[data-barra-fina]") as HTMLElement;
  const coverButtons = bar.previousElementSibling?.querySelector(".absolute") as HTMLElement;
  const photo = place.querySelector("[data-capa-movel]") as HTMLElement;
  return { place, root, bar, coverButtons, photo, onFavorite, onShare };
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

const names = (box: Element) =>
  [...box.querySelectorAll("a, button")].map((el) => el.getAttribute("aria-label"));

// Polimento 15 (7.49): the top of Sobre a loja follows the scroll, as on the store page.
describe("topo ao rolar (Polimento 15)", () => {
  it("no alto: a capa com Voltar, Compartilhar e o coração; a barra fina escondida", () => {
    const { bar, coverButtons, root } = show();
    expect(names(coverButtons)).toEqual(["Voltar", "Compartilhar a loja", "Favoritar loja"]);
    expect(coverButtons.getAttribute("aria-hidden")).toBeNull();
    expect(coverButtons.hasAttribute("inert")).toBe(false);
    expect(bar.getAttribute("aria-hidden")).toBe("true");
    expect(bar.hasAttribute("inert")).toBe(true);
    expect(bar.className).toContain("opacity-0");
    act(() => root.unmount());
  });

  it("rolando: a barra fina aparece com Voltar, o nome, Compartilhar e o coração", () => {
    const { bar, coverButtons, root } = show();
    scrollPage(TOP_BAR_FROM - 1);
    expect(bar.hasAttribute("inert")).toBe(true);
    scrollPage(TOP_BAR_FROM);
    expect(bar.getAttribute("aria-hidden")).toBeNull();
    expect(bar.hasAttribute("inert")).toBe(false);
    expect(bar.className).toContain("opacity-100");
    expect(names(bar)).toEqual(["Voltar", "Compartilhar a loja", "Favoritar loja"]);
    expect(bar.querySelector("p")?.textContent).toBe("Brasa do Bairro");
    expect(bar.querySelector("a")?.getAttribute("href")).toBe("/loja/brasa-do-bairro");
    // While the bar shows, the round buttons of the cover do not work.
    expect(coverButtons.getAttribute("aria-hidden")).toBe("true");
    expect(coverButtons.hasAttribute("inert")).toBe(true);
    scrollPage(0);
    expect(bar.hasAttribute("inert")).toBe(true);
    expect(coverButtons.hasAttribute("inert")).toBe(false);
    act(() => root.unmount());
  });

  it("o coração e o compartilhar da barra fazem o mesmo que os da capa", () => {
    const { bar, coverButtons, onFavorite, onShare, root } = show({ favorite: true });
    scrollPage(300);
    const heart = bar.querySelector('[aria-label="Favoritar loja"]') as HTMLButtonElement;
    expect(heart.getAttribute("aria-pressed")).toBe("true");
    expect(
      coverButtons.querySelector('[aria-label="Favoritar loja"]')?.getAttribute("aria-pressed"),
    ).toBe("true");
    act(() => heart.click());
    act(() => (bar.querySelector('[aria-label="Compartilhar a loja"]') as HTMLElement).click());
    expect(onFavorite).toHaveBeenCalledTimes(1);
    expect(onShare).toHaveBeenCalledTimes(1);
    act(() => root.unmount());
  });

  it("na prévia: sem coração, e o Voltar volta para a prévia da loja", () => {
    const { bar, coverButtons, root } = show({ favorite: null, from: "painel" });
    expect(names(coverButtons)).toEqual(["Voltar", "Compartilhar a loja"]);
    expect(names(bar)).toEqual(["Voltar", "Compartilhar a loja"]);
    expect(bar.querySelector("a")?.getAttribute("href")).toBe(
      "/loja/brasa-do-bairro?previa=painel",
    );
    act(() => root.unmount());
  });

  it("a capa sobe mais devagar que a página (como na página da loja)", () => {
    const { photo, root } = show();
    Object.defineProperty(photo.parentElement, "offsetHeight", { configurable: true, value: 232 });
    scrollPage(100);
    expect(photo.style.transform).toBe(`translate3d(0, ${coverShift(100, 232)}px, 0)`);
    scrollPage(1000);
    expect(photo.style.transform).toBe(`translate3d(0, ${coverShift(1000, 232)}px, 0)`);
    scrollPage(0);
    expect(photo.style.transform).toBe("");
    act(() => root.unmount());
  });

  it("com menos movimento no celular, a capa não anda (a barra aparece igual)", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce") }));
    const { photo, bar, root } = show();
    Object.defineProperty(photo.parentElement, "offsetHeight", { configurable: true, value: 232 });
    scrollPage(100);
    expect(photo.style.transform).toBe("");
    expect(bar.hasAttribute("inert")).toBe(false);
    expect(bar.className).toContain("motion-reduce:transition-none");
    act(() => root.unmount());
  });
});
