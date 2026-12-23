import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MenuPhotos } from "@/components/MenuPhotos";
import { menuPrice } from "@/lib/cart";
import { sampleCatalog, type Catalog } from "@/lib/catalog";
import { MENU_PHOTOS_MAX, menuPhotos } from "@/lib/menu-photos";
import type { MenuItem, Store } from "@/lib/sample-data";
import { ITEM_PHOTO } from "@/lib/vitrine";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// The item's link, without the router: an <a> with the address it opens.
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    children,
    viewTransition,
    ...rest
  }: {
    to: string;
    params: { slug: string; itemId: string };
    children: ReactNode;
    viewTransition?: boolean;
  }) => (
    <a
      href={to.replace("$slug", params.slug).replace("$itemId", params.itemId)}
      data-transicao={viewTransition ? "sim" : "não"}
      {...rest}
    >
      {children}
    </a>
  ),
}));

const store: Store = {
  ...(sampleCatalog.stores[0] as Store),
  slug: "loja-das-fotos",
  sections: ["Lanches", "Bebidas"],
};

function item(id: string, section: string, extra: Partial<MenuItem> = {}): MenuItem {
  return {
    id,
    storeSlug: store.slug,
    section,
    name: `Item ${id}`,
    description: "",
    priceCents: 2500,
    photo: `https://fotos.exemplo/${id}.jpg`,
    alt: `Foto do item ${id}`,
    available: true,
    ...extra,
  };
}

function catalogWith(items: MenuItem[]): Catalog {
  return { ...sampleCatalog, stores: [...sampleCatalog.stores, store], items };
}

function show(element: React.ReactElement) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() => root.render(element));
  return { place, root };
}

afterEach(() => {
  document.body.innerHTML = "";
});

// Polimento 14 (7.48): a strip of the menu's photos on Sobre a loja; a touch opens the item.
describe("fotos do cardápio (Polimento 14)", () => {
  it("na ordem do cardápio, só com foto e sem os pausados nem os apagados", () => {
    const catalog = catalogWith([
      item("b1", "Bebidas"),
      item("l1", "Lanches"),
      item("l2", "Lanches", { photo: "" }),
      item("l3", "Lanches", { available: false }),
      item("l4", "Lanches", { removed: true }),
      item("o1", "Outra seção"),
      item("l5", "Lanches"),
    ]);
    expect(menuPhotos(store.slug, catalog).map((one) => one.id)).toEqual(["l1", "l5", "b1", "o1"]);
  });

  it("no máximo 12 fotos; sem nenhuma foto, a lista vazia", () => {
    const many = Array.from({ length: 20 }, (_, index) => item(`i${index}`, "Lanches"));
    expect(MENU_PHOTOS_MAX).toBe(12);
    expect(menuPhotos(store.slug, catalogWith(many)).map((one) => one.id)).toEqual(
      many.slice(0, 12).map((one) => one.id),
    );
    expect(menuPhotos(store.slug, catalogWith([item("x", "Lanches", { photo: "" })]))).toEqual([]);
  });

  it("na tela: o título, a foto, o nome e o preço de cada item, que abre o item", () => {
    const items = [
      item("l1", "Lanches"),
      item("l2", "Lanches", {
        priceCents: 3000,
        options: [
          {
            id: "tamanho",
            name: "Tamanho",
            kind: "um",
            max: 1,
            choices: [
              { id: "p", name: "Pequeno", priceCents: 0 },
              { id: "g", name: "Grande", priceCents: 800 },
            ],
          },
        ],
      }),
    ];
    const { place, root } = show(<MenuPhotos items={items} preview={false} />);
    expect(place.querySelector("h2")?.textContent).toBe("Fotos do cardápio");
    expect(place.querySelector("section")?.getAttribute("aria-labelledby")).toBe(
      place.querySelector("h2")?.id,
    );
    const cards = [...place.querySelectorAll("li[data-foto-cardapio]")];
    expect(cards).toHaveLength(2);
    const links = cards.map((card) => card.querySelector("a"));
    expect(links.map((link) => link?.getAttribute("href"))).toEqual([
      "/loja/loja-das-fotos/l1",
      "/loja/loja-das-fotos/l2",
    ]);
    expect(links.every((link) => link?.getAttribute("data-transicao") === "sim")).toBe(true);
    const [first, second] = cards as [Element, Element];
    const [plain, varies] = items as [MenuItem, MenuItem];
    expect(first.querySelector("img")?.getAttribute("src")).toBe("https://fotos.exemplo/l1.jpg");
    expect(first.querySelector("img")?.getAttribute("alt")).toBe("Foto do item l1");
    expect(first.querySelector("img")?.getAttribute("loading")).toBe("lazy");
    expect(first.textContent).toBe(`Item l1${menuPrice(plain)}`);
    expect(second.textContent).toContain(menuPrice(varies));
    expect(menuPrice(varies)).toMatch(/^A partir de/);
    act(() => root.unmount());
  });

  it("tocando, a foto tocada (só ela) ganha o nome que faz ela crescer na página do item", () => {
    // The test browser keeps no "view-transition-name": the test sees the app setting it.
    const named = vi.spyOn(CSSStyleDeclaration.prototype, "setProperty");
    const { place, root } = show(
      <MenuPhotos items={[item("l1", "Lanches"), item("l2", "Lanches")]} preview={false} />,
    );
    const tapped = place.querySelectorAll("a")[1] as HTMLAnchorElement;
    tapped.addEventListener("click", (event) => event.preventDefault());
    act(() => tapped.click());
    const frames = [...place.querySelectorAll("img[data-foto-do-item]")].map(
      (img) => (img.parentElement as HTMLElement).style,
    );
    const calls = named.mock.calls.filter(([name]) => name === "view-transition-name");
    expect(calls).toEqual([["view-transition-name", ITEM_PHOTO]]);
    const index = named.mock.calls.findIndex(([name]) => name === "view-transition-name");
    expect(named.mock.contexts[index]).toBe(frames[1]);
    named.mockRestore();
    act(() => root.unmount());
  });

  it("na prévia da loja, as fotos aparecem mas não abrem", () => {
    const { place, root } = show(<MenuPhotos items={[item("l1", "Lanches")]} preview />);
    expect(place.querySelectorAll("li[data-foto-cardapio]")).toHaveLength(1);
    expect(place.querySelector("a")).toBeNull();
    act(() => root.unmount());
  });

  it("sem fotos, a parte não aparece", () => {
    const { place, root } = show(<MenuPhotos items={[]} preview={false} />);
    expect(place.innerHTML).toBe("");
    act(() => root.unmount());
  });
});
