import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ItemTop } from "@/components/ItemTop";
import { ITEM_PHOTO, RETURN_NAME_MS, returnFrom, takeReturning } from "@/lib/vitrine";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// The Voltar links, without the router: an <a> that keeps what it was given.
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    children,
    viewTransition,
    resetScroll,
    ...rest
  }: {
    to: string;
    params: { slug: string };
    children: ReactNode;
    viewTransition?: boolean;
    resetScroll?: boolean;
  }) => (
    <a
      href={to.replace("$slug", params.slug)}
      data-troca={viewTransition ? "sim" : "não"}
      data-rolagem={String(resetScroll ?? true)}
      {...rest}
      onClick={(event) => {
        event.preventDefault();
        (rest as { onClick?: (e: unknown) => void }).onClick?.(event);
      }}
    >
      {children}
    </a>
  ),
}));

const STORAGE = "https://banco.supabase.co/storage/v1/object/public/fotos/lojas/";
const name = (el: Element) =>
  ((el as HTMLElement).style as unknown as Record<string, string>)["viewTransitionName"] ?? "";

beforeEach(() => {
  takeReturning();
  vi.stubGlobal("requestAnimationFrame", () => 0);
  vi.stubGlobal("cancelAnimationFrame", () => undefined);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

function show(photo: string) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() =>
    root.render(
      <ItemTop
        slug="curto-burguer"
        item={{ id: "curto-classic", photo, alt: "Curto Classic", name: "Curto Classic" }}
      />,
    ),
  );
  return { place, root };
}

// Polimento 22 (7.56): voltando para a loja, a foto faz o caminho de volta e encolhe.
describe("Voltar com a foto encolhendo (Polimento 22)", () => {
  it("o item avisado é entregue uma vez só para a loja", () => {
    expect(takeReturning()).toBeNull();
    returnFrom("curto-classic");
    expect(takeReturning()).toBe("curto-classic");
    expect(takeReturning()).toBeNull();
    expect(RETURN_NAME_MS).toBeGreaterThan(360);
  });

  it("os dois Voltar (redondo e da barra fina) voltam com a troca e avisam o item", () => {
    const { place, root } = show(STORAGE + "abc.jpg");
    const links = [...place.querySelectorAll('a[aria-label="Voltar para a loja"]')];
    expect(links).toHaveLength(2);
    for (const link of links) {
      expect(link.getAttribute("data-troca")).toBe("sim");
      // The way back keeps the place of the page: the store goes to the item itself.
      expect(link.getAttribute("data-rolagem")).toBe("false");
      expect(link.getAttribute("href")).toBe("/loja/curto-burguer");
      act(() => (link as HTMLElement).click());
      expect(takeReturning()).toBe("curto-classic");
    }
    act(() => root.unmount());
  });

  it("com a foto grande já à vista, é ela que encolhe; antes, a pequena", () => {
    vi.useFakeTimers();
    const { place, root } = show(STORAGE + "abc-pequena.jpg");
    const small = place.querySelector("[data-foto-do-topo] > span > img")!;
    const sharp = place.querySelector("img[data-foto-grande]")!;
    expect(name(small)).toBe(ITEM_PHOTO);
    expect(name(sharp)).toBe("none");
    act(() => {
      sharp.dispatchEvent(new Event("load"));
    });
    // While the big one is still coming in, the small one keeps the name.
    expect(name(small)).toBe(ITEM_PHOTO);
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(name(small)).toBe("none");
    expect(name(sharp)).toBe(ITEM_PHOTO);
    act(() => root.unmount());
  });

  it("Adicionar volta para a loja com a troca, avisando o item", () => {
    const source = readFileSync("src/routes/loja.$slug_.$itemId.tsx", "utf8");
    expect(source).toContain("returnFrom(item.id);");
    expect(source).toMatch(
      /returnFrom\(item\.id\);\s+void navigate\(\{\s+to: "\/loja\/\$slug",\s+params: \{ slug: store\.slug \},\s+viewTransition: true,\s+resetScroll: false,\s+\}\);/,
    );
  });

  it("a loja: a foto do item que voltou recebe o nome, a página vai até ele, e o nome sai depois", () => {
    const source = readFileSync("src/routes/loja.$slug.tsx", "utf8");
    expect(source).toContain("useReturningPhoto();");
    expect(source).toContain('photo.style.setProperty("view-transition-name", ITEM_PHOTO);');
    expect(source).toContain("}, RETURN_NAME_MS);");
    // Tapping another item first lets go of the name of the photo that came back.
    expect(source).toContain('document.querySelectorAll<HTMLElement>("[data-foto-que-voltou]")');
  });
});
