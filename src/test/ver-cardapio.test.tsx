import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AboutOrderBar } from "@/components/AboutOrderBar";
import { aboutBar, type AboutBar } from "@/lib/about-bar";
import { formatBRL } from "@/lib/cart";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// The links, without the router: an <a> with the address each one opens.
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    search,
    children,
    ...rest
  }: {
    to: string;
    params?: { slug: string };
    search?: { previa?: string };
    children: ReactNode;
  }) => (
    <a
      href={
        to.replace("$slug", params?.slug ?? "") + (search?.previa ? `?previa=${search.previa}` : "")
      }
      {...rest}
    >
      {children}
    </a>
  ),
}));

const totals = (count: number, itemsCents: number, minOrderCents = 0) => ({
  count,
  itemsCents,
  minOrderCents,
  missingForMinimumCents: count > 0 ? Math.max(0, minOrderCents - itemsCents) : 0,
});

function show(bar: AboutBar, from: "painel" | null = null) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() => root.render(<AboutOrderBar slug="brasa-do-bairro" from={from} bar={bar} />));
  return { place, root };
}

afterEach(() => {
  document.body.innerHTML = "";
});

// Polimento 16 (7.50): the fixed button at the bottom of Sobre a loja.
describe("Ver cardápio e Ver sacola (Polimento 16)", () => {
  it("sacola vazia ou de outra loja: Ver cardápio", () => {
    expect(aboutBar("brasa", { storeSlug: null }, totals(0, 0), false)).toEqual({
      kind: "cardapio",
    });
    expect(aboutBar("brasa", { storeSlug: "cantina" }, totals(2, 5000), false)).toEqual({
      kind: "cardapio",
    });
  });

  it("sacola com itens desta loja: Ver sacola, com a contagem, o valor e o que falta do mínimo", () => {
    expect(aboutBar("brasa", { storeSlug: "brasa" }, totals(3, 6470), false)).toEqual({
      kind: "sacola",
      count: 3,
      itemsCents: 6470,
      missingCents: 0,
      fill: 1,
    });
    expect(aboutBar("brasa", { storeSlug: "brasa" }, totals(1, 2500, 10000), false)).toEqual({
      kind: "sacola",
      count: 1,
      itemsCents: 2500,
      missingCents: 7500,
      fill: 0.25,
    });
  });

  it("na prévia da loja nada é pedido: sempre Ver cardápio", () => {
    expect(aboutBar("brasa", { storeSlug: "brasa" }, totals(3, 6470), true)).toEqual({
      kind: "cardapio",
    });
  });

  it("na tela: Ver cardápio leva para a loja (na prévia, para a prévia)", () => {
    const { place, root } = show({ kind: "cardapio" });
    const bar = place.querySelector("[data-barra-pedir]");
    expect(bar?.getAttribute("data-barra-pedir")).toBe("cardapio");
    expect(bar?.className).toContain("fixed");
    expect(bar?.className).toContain("bottom-0");
    const link = place.querySelector("a");
    expect(link?.textContent).toBe("Ver cardápio");
    expect(link?.getAttribute("href")).toBe("/loja/brasa-do-bairro");
    act(() =>
      root.render(
        <AboutOrderBar slug="brasa-do-bairro" from="painel" bar={{ kind: "cardapio" }} />,
      ),
    );
    expect(place.querySelector("a")?.getAttribute("href")).toBe(
      "/loja/brasa-do-bairro?previa=painel",
    );
    act(() => root.unmount());
  });

  it("na tela: Ver sacola com a contagem e o valor, que abre a sacola", () => {
    const { place, root } = show({
      kind: "sacola",
      count: 3,
      itemsCents: 6470,
      missingCents: 0,
      fill: 1,
    });
    const link = place.querySelector("a");
    expect(link?.getAttribute("href")).toBe("/sacola");
    expect(place.querySelector("[data-sacola-contador]")?.textContent).toBe("3");
    expect(link?.textContent).toBe(`3Ver sacola${formatBRL(6470)}`);
    expect(place.querySelector("[data-linha-do-minimo]")).toBeNull();
    act(() => root.unmount());
  });

  it("abaixo do mínimo: diz quanto falta, com a linha enchendo", () => {
    const { place, root } = show({
      kind: "sacola",
      count: 1,
      itemsCents: 2500,
      missingCents: 7500,
      fill: 0.25,
    });
    expect(place.querySelector('[role="status"]')?.textContent).toBe(
      `Faltam ${formatBRL(7500)} para o pedido mínimo`,
    );
    expect((place.querySelector("[data-linha-do-minimo]") as HTMLElement).style.width).toBe("25%");
    act(() => root.unmount());
  });
});
