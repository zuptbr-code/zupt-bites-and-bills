import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { Picture } from "@/components/Picture";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

const FRAME = "size-16 shrink-0 rounded-[16px]";

// Polimento 48 (7.86): nos Pedidos anteriores, a foto da loja não quebra.
describe("Fotos que não quebram (Polimento 48)", () => {
  it("a tela Pedidos usa o quadrado da foto, do tamanho de antes", () => {
    const screen = readFileSync("src/routes/pedidos.tsx", "utf8");
    expect(screen).toContain(`frame="${FRAME}"`);
    expect(screen).toContain("width={64}");
  });

  it("a foto que não abre vira o desenho do Z, com o nome da loja para o leitor de tela", () => {
    const place = document.createElement("div");
    document.body.appendChild(place);
    const root = createRoot(place);
    act(() =>
      root.render(
        <Picture
          src="/nao-existe.jpg"
          alt="Prato de massa"
          frame={FRAME}
          className="object-cover"
        />,
      ),
    );
    const img = place.querySelector("img")!;
    expect(img.parentElement?.className).toContain("rounded-[16px]");
    act(() => {
      img.dispatchEvent(new Event("error"));
    });
    expect(place.querySelector("img")).toBeNull();
    const z = place.querySelector('[role="img"]')!;
    expect(z.getAttribute("aria-label")).toBe("Prato de massa");
    expect(z.className).toContain("size-16");
    expect(z.querySelector("svg")).not.toBeNull();
    act(() => root.unmount());
  });
});
