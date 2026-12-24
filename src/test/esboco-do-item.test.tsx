import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { ItemSkeleton } from "@/components/ItemSkeleton";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

function show(item?: { name?: string; photo?: string; alt?: string }) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() => root.render(<ItemSkeleton item={item} />));
  return { place, root };
}

// Polimento 24 (7.58): a tela do item aberta por um link, enquanto o banco responde.
describe("O desenho da tela do item (Polimento 24)", () => {
  it('no lugar de "Carregando…": as formas com brilho, e o leitor de tela ouve Carregando…', () => {
    const { place, root } = show(undefined);
    const box = place.querySelector("[data-esboco-item]")!;
    expect(box.getAttribute("role")).toBe("status");
    expect(box.getAttribute("aria-busy")).toBe("true");
    expect(box.querySelector(".sr-only")?.textContent).toBe("Carregando…");
    expect(box.querySelectorAll(".brilho").length).toBeGreaterThanOrEqual(15);
    // Without what the server read: a shape in place of the photo and of the name.
    expect(box.querySelector("img")).toBeNull();
    expect(box.querySelector("h1")).toBeNull();
    expect(box.querySelector(".brilho.aspect-square")).not.toBeNull();
    act(() => root.unmount());
  });

  it("com o que o servidor leu: a foto e o nome do item, nos lugares da página", () => {
    const { place, root } = show({
      name: "Curto Bacon",
      photo: "https://x/bacon.jpg",
      alt: "Lanche",
    });
    const box = place.querySelector("[data-esboco-item]")!;
    expect(box.querySelector("h1")?.textContent).toBe("Curto Bacon");
    expect(box.querySelector("h1")?.className).toBe("text-[28px] leading-tight font-bold");
    const image = box.querySelector("img")!;
    expect(image.getAttribute("src")).toBe("https://x/bacon.jpg");
    expect(image.getAttribute("alt")).toBe("Lanche");
    expect(image.className).toContain("object-contain");
    expect(image.parentElement?.className).toContain("aspect-square max-h-[70svh] w-full");
    // The text starts over the 28 px under the photo, with the rounded corners, as on the page.
    expect(box.querySelector(".-mt-7.rounded-t-\\[28px\\]")).not.toBeNull();
    act(() => root.unmount());
  });

  it("aparece na primeira leitura do banco e na própria tela do item", () => {
    const provider = readFileSync("src/components/AppProvider.tsx", "utf8");
    expect(provider).toContain('useMatch({ from: "/loja/$slug_/$itemId", shouldThrow: false })');
    expect(provider).toContain("<ItemSkeleton item={itemPage.loaderData?.item} />");
    const route = readFileSync("src/routes/loja.$slug_.$itemId.tsx", "utf8");
    expect(route).toContain("<ItemSkeleton item={link?.item} />");
    const link = readFileSync("src/lib/link-da-loja.ts", "utf8");
    expect(link).toContain("menu_items?select=id,store_slug,name,description,photo,alt&id=");
  });
});
