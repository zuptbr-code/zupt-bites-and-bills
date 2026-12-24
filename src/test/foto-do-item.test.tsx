import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactNode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ItemTop } from "@/components/ItemTop";
import { ITEM_PHOTO } from "@/lib/vitrine";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// The Voltar link, without the router: an <a> with the address it opens.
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
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(loading ? 0 : 600);
}

const topOf = (place: Element) => place.querySelector("[data-foto-do-topo]") as HTMLElement;
const photoOf = (place: Element) =>
  topOf(place).querySelector("img:not([data-foto-desfocada])") as HTMLImageElement;

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.body.innerHTML = "";
});

// Polimento 19 (7.53): a foto do topo da tela do item, mais moderna.
describe("Foto do topo da tela do item (Polimento 19)", () => {
  it("a foto fica inteira num quadrado, com a mesma foto desfocada em volta", () => {
    photos(false);
    const { place, root } = show(<ItemTop slug="curto-burguer" item={lanche} />);
    const top = topOf(place);
    // The square, as wide as the page; at most 70% of the screen's height.
    const frame = photoOf(place).parentElement as HTMLElement;
    for (const name of ["aspect-square", "max-h-[70svh]", "w-full"]) {
      expect(frame.className).toContain(name);
    }
    // 28 px more at the bottom: the text of the page goes over them, not over the photo.
    expect(top.className).toContain("pb-7");
    expect(top.className).toContain("overflow-hidden");
    // The photo is whole ("contain"), not cut to fill the square.
    const photo = photoOf(place);
    expect(photo.getAttribute("src")).toBe(lanche.photo);
    expect(photo.getAttribute("alt")).toBe("Curto Classic");
    expect(photo.getAttribute("fetchpriority")).toBe("high");
    expect(photo.className).toContain("object-contain");
    expect(photo.className).not.toContain("object-cover");
    // The same photo, blurred, behind it; only for the eyes.
    const blurred = top.querySelector("img[data-foto-desfocada]") as HTMLImageElement;
    expect(blurred.getAttribute("src")).toBe(lanche.photo);
    expect(blurred.getAttribute("alt")).toBe("");
    expect(blurred.getAttribute("aria-hidden")).toBe("true");
    expect(blurred.className).toContain("blur-2xl");
    expect(blurred.className).toContain("-z-10");
    expect(blurred.className).toContain("object-cover");
    expect(top.className).toContain("isolate");
    // Polimento 4: the photo of the item tapped in the store grows into this one.
    expect((photo.style as unknown as Record<string, string>)["viewTransitionName"]).toBe(
      ITEM_PHOTO,
    );
    expect(blurred.style.getPropertyValue("view-transition-name")).toBe("");
    act(() => root.unmount());
  });

  it("o Voltar é redondo e de vidro, como na página da loja, e volta para a loja", () => {
    photos(false);
    const { place, root } = show(<ItemTop slug="curto-burguer" item={lanche} />);
    const back = place.querySelector('a[aria-label="Voltar para a loja"]') as HTMLAnchorElement;
    expect(back.getAttribute("href")).toBe("/loja/curto-burguer");
    for (const name of ["size-11", "rounded-full", "bg-card/75", "backdrop-blur-md", "shadow-sm"]) {
      expect(back.className).toContain(name);
    }
    expect(back.parentElement?.className).toContain("absolute top-5 left-5");
    act(() => root.unmount());
  });

  it("uma sombra leve no alto da foto, que não fica em cima do Z", () => {
    photos(false);
    const { place, root } = show(<ItemTop slug="curto-burguer" item={lanche} />);
    const shade = place.querySelector("[data-sombra-do-topo]") as HTMLElement;
    expect(shade.getAttribute("aria-hidden")).toBe("true");
    for (const name of [
      "pointer-events-none",
      "bg-linear-to-b",
      "from-black/25",
      "to-transparent",
      "group-has-[[role=img]]/topo:hidden",
    ]) {
      expect(shade.className).toContain(name);
    }
    expect((place.firstElementChild as HTMLElement).className).toContain("group/topo");
    // Nothing else in the top is a picture for the screen reader: only the Z drawing hides it.
    expect(place.querySelector("[role=img]")).toBeNull();
    act(() => root.unmount());
  });

  it("a foto espera com brilho e entra suave", () => {
    vi.useFakeTimers();
    photos(true);
    const { place, root } = show(<ItemTop slug="curto-burguer" item={lanche} />);
    const photo = photoOf(place);
    const frame = photo.parentElement as HTMLElement;
    // A quarter of a second: still in time to show without the shine.
    expect(frame.className).not.toContain("brilho");
    act(() => vi.advanceTimersByTime(300));
    expect(frame.className).toContain("brilho");
    expect(photo.className).toContain("opacity-0");
    act(() => {
      photo.dispatchEvent(new Event("load"));
    });
    expect(frame.className).not.toContain("brilho");
    expect(photo.className).toContain("opacity-100");
    expect(photo.className).toContain("transition-opacity");
    act(() => root.unmount());
  });

  it("foto que não abre: o Z, no mesmo quadrado", () => {
    photos(true);
    const { place, root } = show(<ItemTop slug="curto-burguer" item={lanche} />);
    act(() => {
      photoOf(place).dispatchEvent(new Event("error"));
    });
    const top = topOf(place);
    const z = top.firstElementChild as HTMLElement;
    expect(z.getAttribute("role")).toBe("img");
    expect(z.getAttribute("aria-label")).toBe("Curto Classic");
    expect(z.className).toContain("bg-tint-mint");
    expect(z.className).toContain("aspect-square");
    act(() => root.unmount());
  });

  it("item sem foto: o Z numa faixa mais baixa, como a loja sem capa, sem sombra", () => {
    const { place, root } = show(
      <ItemTop
        slug="curto-burguer"
        item={{ photo: "", alt: "Curto Classic", name: "Curto Classic", id: "curto-classic" }}
      />,
    );
    const top = topOf(place);
    expect(top.className).not.toContain("pb-7");
    const z = top.firstElementChild as HTMLElement;
    expect(z.className).toContain("aspect-video");
    expect(z.className).not.toContain("aspect-square");
    expect(z.getAttribute("role")).toBe("img");
    expect(z.getAttribute("aria-label")).toBe("Curto Classic");
    expect(place.querySelector("img")).toBeNull();
    expect(place.querySelector("[data-sombra-do-topo]")).toBeNull();
    expect(place.querySelector('a[aria-label="Voltar para a loja"]')).not.toBeNull();
    act(() => root.unmount());
  });

  it("aberta por um link, as duas fotos ficam com a foto guardada", () => {
    photos(false);
    const place = document.createElement("div");
    place.innerHTML = renderToString(
      <ItemTop
        slug="curto-burguer"
        item={{
          photo: "antiga.jpg",
          alt: "Curto Classic",
          name: "Curto Classic",
          id: "curto-classic",
        }}
      />,
    );
    document.body.appendChild(place);
    let root: ReturnType<typeof hydrateRoot> | undefined;
    act(() => {
      root = hydrateRoot(place, <ItemTop slug="curto-burguer" item={lanche} />, {
        onRecoverableError: () => undefined,
      });
    });
    expect(photoOf(place).getAttribute("src")).toBe(lanche.photo);
    expect(place.querySelector("img[data-foto-desfocada]")?.getAttribute("src")).toBe(lanche.photo);
    act(() => root?.unmount());
  });

  it("a tela do item usa o topo novo; o texto continua com os cantos redondos de antes", () => {
    const page = readFileSync(resolve(__dirname, "../routes/loja.$slug_.$itemId.tsx"), "utf8");
    expect(page).toContain("<ItemTop slug={store.slug} item={item} />");
    expect(page).toContain(
      '<main className="relative -mt-7 flex-1 rounded-t-[28px] bg-card px-5 pt-6">',
    );
    expect(page).not.toContain("h-[344px]");
  });
});
