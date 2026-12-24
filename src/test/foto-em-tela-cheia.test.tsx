import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ItemTop } from "@/components/ItemTop";
import { PhotoViewer } from "@/components/PhotoViewer";
import {
  CLOSE_DISTANCE,
  DOUBLE_TAP_ZOOM,
  ZOOM_MAX,
  backgroundWhileDragging,
  clampPan,
  clampZoom,
  dragCloses,
  fingers,
  fitSize,
  zoomAround,
} from "@/lib/photo-zoom";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to,
    params,
  }: {
    children: ReactNode;
    to: string;
    params: { slug: string };
  }) => <a href={to.replace("$slug", params.slug)}>{children}</a>,
}));

const STORAGE = "https://banco.supabase.co/storage/v1/object/public/fotos/lojas/";

beforeEach(() => {
  vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => {
    frame(0);
    return 0;
  });
  vi.stubGlobal("cancelAnimationFrame", () => undefined);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

// Polimento 23 (7.57): a foto do item em tela cheia.
describe("As contas da tela cheia (Polimento 23)", () => {
  it("o zoom vai de 1 (a foto inteira) a 4", () => {
    expect(clampZoom(0.5)).toBe(1);
    expect(clampZoom(2)).toBe(2);
    expect(clampZoom(9)).toBe(ZOOM_MAX);
    expect(ZOOM_MAX).toBe(4);
    expect(clampZoom(Number.NaN)).toBe(1);
    expect(DOUBLE_TAP_ZOOM).toBe(2.5);
  });

  it("a foto inteira cabe na tela, sem cortar", () => {
    expect(fitSize({ width: 2000, height: 1500 }, { width: 412, height: 860 })).toEqual({
      width: 412,
      height: 309,
    });
    expect(fitSize({ width: 400, height: 600 }, { width: 1280, height: 800 })).toEqual({
      width: 800 * (400 / 600),
      height: 800,
    });
    expect(fitSize({ width: 0, height: 0 }, { width: 412, height: 860 })).toEqual({
      width: 0,
      height: 0,
    });
  });

  it("de perto, a foto anda só até a borda dela encostar na borda da tela", () => {
    const shown = { width: 412, height: 309 };
    const screen = { width: 412, height: 860 };
    // 2 times: 412 more wide (206 each side); 618 tall, still less than the screen.
    expect(clampPan({ x: 500, y: 500 }, 2, shown, screen)).toEqual({ x: 206, y: 0 });
    expect(clampPan({ x: -700, y: -500 }, 4, shown, screen)).toEqual({ x: -618, y: -188 });
    expect(clampPan({ x: 50, y: 50 }, 1, shown, screen)).toEqual({ x: 0, y: 0 });
  });

  it("o ponto debaixo dos dedos fica no lugar enquanto aproxima", () => {
    // From 1 to 2 at 100 px right of the middle: the photo moves 100 px left.
    expect(zoomAround({ x: 0, y: 0 }, 1, 2, { x: 100, y: 0 })).toEqual({ x: -100, y: 0 });
    expect(fingers({ x: 0, y: 0 }, { x: 30, y: 40 })).toEqual({
      distance: 50,
      middle: { x: 15, y: 20 },
    });
  });

  it("arrastar para baixo: fecha a partir de 120 px, ou num gesto rápido", () => {
    expect(CLOSE_DISTANCE).toBe(120);
    expect(dragCloses(120, 0.1)).toBe(true);
    expect(dragCloses(60, 0.1)).toBe(false);
    expect(dragCloses(60, 1)).toBe(true);
    expect(dragCloses(20, 2)).toBe(false);
    expect(backgroundWhileDragging(0)).toBe(1);
    expect(backgroundWhileDragging(200)).toBe(0.5);
    expect(backgroundWhileDragging(2000)).toBe(0.4);
  });
});

function showTop(photo: string) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() =>
    root.render(
      <ItemTop
        slug="curto-burguer"
        item={{ id: "curto-classic", photo, alt: "Hambúrguer no prato", name: "Curto Classic" }}
      />,
    ),
  );
  return { place, root };
}

const viewer = () => document.querySelector("[data-tela-cheia]");

describe("Ver a foto em tela cheia (Polimento 23)", () => {
  it("a foto do topo é um botão do tamanho dela; não sobre o Z", () => {
    const { place, root } = showTop(STORAGE + "abc.jpg");
    const button = place.querySelector("[data-abre-a-foto]") as HTMLButtonElement;
    expect(button.tagName).toBe("BUTTON");
    expect(button.getAttribute("aria-label")).toBe("Ver a foto em tela cheia");
    expect(button.className).toContain(
      "absolute inset-x-0 top-0 aspect-square max-h-[70svh] w-full",
    );
    expect(button.className).toContain("cursor-zoom-in");
    expect(button.className).toContain("group-has-[[role=img]]/topo:hidden");
    // Inside the photo that goes up slower (Polimento 20): it moves with it.
    expect(button.closest("[data-foto-movel]")).not.toBeNull();
    act(() => root.unmount());
  });

  it("item sem foto: nada para abrir", () => {
    const { place, root } = showTop("");
    expect(place.querySelector("[data-abre-a-foto]")).toBeNull();
    act(() => root.unmount());
  });

  it("tocando, abre a tela cheia com a foto, o nome do item e o X", () => {
    const { place, root } = showTop(STORAGE + "abc.jpg");
    act(() => (place.querySelector("[data-abre-a-foto]") as HTMLElement).click());
    const dialog = viewer()!;
    expect(dialog.getAttribute("role")).toBe("dialog");
    expect(dialog.textContent).toContain("Curto Classic");
    expect(dialog.textContent).toContain("Arraste para baixo para fechar.");
    const image = dialog.querySelector("img")!;
    expect(image.getAttribute("src")).toBe(STORAGE + "abc.jpg");
    expect(image.getAttribute("alt")).toBe("Hambúrguer no prato");
    expect(image.className).toContain("object-contain");
    expect(image.className).toContain("motion-reduce:transition-none");
    expect(dialog.querySelector('[aria-label="Fechar a foto"]')).not.toBeNull();
    expect(dialog.querySelector("[data-area-da-foto]")?.className).toContain("touch-none");
    act(() => root.unmount());
  });

  it("com a foto grande guardada (Polimento 21), mostra a grande; se ela não abrir, a pequena", () => {
    const { place, root } = showTop(STORAGE + "abc-pequena.jpg");
    act(() => (place.querySelector("[data-abre-a-foto]") as HTMLElement).click());
    const image = viewer()!.querySelector("img")!;
    expect(image.getAttribute("src")).toBe(STORAGE + "abc-grande.jpg");
    act(() => {
      image.dispatchEvent(new Event("error"));
    });
    expect(viewer()!.querySelector("img")!.getAttribute("src")).toBe(STORAGE + "abc-pequena.jpg");
    act(() => root.unmount());
  });

  it("o X fecha, deslizando, e o foco volta para a foto", () => {
    vi.useFakeTimers();
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => frames.push(frame));
    const { place, root } = showTop(STORAGE + "abc.jpg");
    const button = place.querySelector("[data-abre-a-foto]") as HTMLElement;
    act(() => button.click());
    act(() => (viewer()!.querySelector('[aria-label="Fechar a foto"]') as HTMLElement).click());
    // It slides away first.
    expect(viewer()).not.toBeNull();
    expect(viewer()!.querySelector("img")!.style.opacity).toBe("0");
    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(viewer()).toBeNull();
    act(() => {
      for (const frame of frames.splice(0)) frame(0);
    });
    expect(document.activeElement).toBe(button);
    act(() => root.unmount());
  });

  it("com menos movimento no celular, fecha na hora", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce") }));
    const onClose = vi.fn();
    const place = document.createElement("div");
    document.body.appendChild(place);
    const root = createRoot(place);
    act(() =>
      root.render(
        <PhotoViewer src="a.jpg" fallback="a.jpg" alt="Foto" title="Item" onClose={onClose} />,
      ),
    );
    act(() => (viewer()!.querySelector('[aria-label="Fechar a foto"]') as HTMLElement).click());
    expect(onClose).toHaveBeenCalledTimes(1);
    act(() => root.unmount());
  });
});
