import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AboutSkeleton } from "@/components/AboutSkeleton";
import { AboutTop } from "@/components/AboutTop";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// The Voltar link of the cover, without the router.
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, ...rest }: { children: ReactNode }) => {
    const { to, params, search, ...attributes } = rest as Record<string, unknown>;
    void to;
    void params;
    void search;
    return <a {...attributes}>{children}</a>;
  },
}));

// What the server read of the store, from a link.
const linkStore = {
  name: "Brasa do Bairro",
  cover: "capa.jpg",
  photo: "logo.jpg",
  alt: "Capa da Brasa do Bairro",
};
const aboutStore = {
  slug: "brasa-do-bairro",
  name: "Brasa do Bairro",
  cover: "capa.jpg",
  alt: "Capa",
};

function show(node: ReactNode) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() => root.render(node));
  return { place, root };
}

// The photos of the test browser never load: this says if one is still on its way.
function photos(loading: boolean) {
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(!loading);
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(loading ? 0 : 1440);
}

const coverOf = (place: Element) =>
  place.querySelector("[data-capa-movel] img") as HTMLImageElement;

beforeEach(() => {
  vi.stubGlobal("requestAnimationFrame", () => 0);
  vi.stubGlobal("cancelAnimationFrame", () => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  document.body.innerHTML = "";
});

// Polimento 17 (7.51): Sobre a loja opens with its drawing, and the photos come in smoothly.
describe("Sobre a loja abre sem espera feia (Polimento 17)", () => {
  it('o desenho da tela no lugar de "Carregando…", sem ser a página', () => {
    const { place, root } = show(<AboutSkeleton store={undefined} preview={false} />);
    const status = place.querySelector('[role="status"]');
    expect(status?.getAttribute("aria-busy")).toBe("true");
    expect(status?.querySelector(".sr-only")?.textContent).toBe("Carregando…");
    expect(place.querySelectorAll(".brilho").length).toBeGreaterThanOrEqual(30);
    // The checks of the page wait for "main h1": the drawing has neither.
    expect(place.querySelector("main")).toBeNull();
    expect(place.querySelector("h1")).toBeNull();
    act(() => root.unmount());
  });

  it("aberta por um link: já vem com a capa, a logo e o nome da loja", () => {
    photos(true);
    const { place, root } = show(<AboutSkeleton store={linkStore} preview={false} />);
    expect(place.querySelector("h1")?.textContent).toBe("Brasa do Bairro");
    const [cover, logo] = [...place.querySelectorAll("img")];
    expect(cover?.getAttribute("src")).toBe("capa.jpg");
    expect(cover?.getAttribute("alt")).toBe("Capa da Brasa do Bairro");
    expect(cover?.getAttribute("fetchpriority")).toBe("high");
    expect(cover?.parentElement?.className).toContain("aspect-video");
    expect(logo?.getAttribute("src")).toBe("logo.jpg");
    expect(logo?.getAttribute("alt")).toBe("Logo da Brasa do Bairro");
    expect(logo?.parentElement?.className).toContain("size-[76px]");
    act(() => root.unmount());
  });

  it("os botões da capa como na página: Voltar, Compartilhar e o coração; na prévia, sem coração", () => {
    const { place, root } = show(<AboutSkeleton store={linkStore} preview={false} />);
    const icons = () => place.querySelector(".absolute.inset-x-5")?.querySelectorAll("svg").length;
    expect(place.querySelector(".absolute.inset-x-5")?.getAttribute("aria-hidden")).toBe("true");
    expect(icons()).toBe(3);
    act(() => root.render(<AboutSkeleton store={linkStore} preview />));
    expect(icons()).toBe(2);
    act(() => root.unmount());
  });

  it('o lugar do "Ver cardápio" embaixo, como na página', () => {
    const { place, root } = show(<AboutSkeleton store={linkStore} preview={false} />);
    const bottom = place.querySelector(".fixed.bottom-0");
    expect(bottom?.getAttribute("aria-hidden")).toBe("true");
    expect(bottom?.querySelector(".brilho")?.className).toContain("h-[58px]");
    act(() => root.unmount());
  });

  it("a capa de Sobre a loja espera com brilho e entra suave", () => {
    vi.useFakeTimers();
    photos(true);
    const { place, root } = show(
      <AboutTop
        store={aboutStore}
        from={null}
        favorite={false}
        onFavorite={() => undefined}
        onShare={() => undefined}
      />,
    );
    const cover = coverOf(place);
    const frame = cover.parentElement as HTMLElement;
    expect(frame.className).toContain("aspect-video");
    // A quarter of a second: still in time to show without the shine.
    expect(frame.className).not.toContain("brilho");
    act(() => vi.advanceTimersByTime(300));
    expect(frame.className).toContain("brilho");
    expect(cover.className).toContain("opacity-0");
    act(() => {
      cover.dispatchEvent(new Event("load"));
    });
    expect(frame.className).not.toContain("brilho");
    expect(cover.className).toContain("opacity-100");
    expect(cover.className).toContain("transition-opacity");
    act(() => root.unmount());
  });

  it("foto que já chegou (a do desenho): aparece na hora, sem brilho nem piscar", () => {
    photos(false);
    const { place, root } = show(
      <AboutTop
        store={aboutStore}
        from={null}
        favorite={false}
        onFavorite={() => undefined}
        onShare={() => undefined}
      />,
    );
    const cover = coverOf(place);
    expect(cover.parentElement?.className).not.toContain("brilho");
    expect(cover.className).not.toContain("opacity-0");
    expect(cover.className).not.toContain("transition-opacity");
    act(() => root.unmount());
  });
});
