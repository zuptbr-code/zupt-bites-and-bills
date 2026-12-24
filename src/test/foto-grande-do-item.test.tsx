import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ItemTop } from "@/components/ItemTop";
import { uploadItemPhotos } from "@/lib/catalog-db";
import {
  BIG_ITEM_PHOTO,
  ITEM_BIG_SIDE,
  ITEM_SIDE,
  SMALL_ITEM_PHOTO,
  bigItemCut,
  bigPhotoOf,
  photoCut,
} from "@/lib/upload";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// What is sent to the Supabase (the photo storage), without the internet.
const sent: { name: string; type: string }[] = [];
let refuse: (name: string) => boolean = () => false;
vi.mock("@/lib/supabase", () => ({
  supabaseFor: () => ({
    storage: {
      from: (bucket: string) => ({
        upload: async (name: string, _bytes: Uint8Array, options: { contentType: string }) => {
          if (refuse(name)) return { error: { message: "não deu" } };
          sent.push({ name: `${bucket}/${name}`, type: options.contentType });
          return { error: null };
        },
        getPublicUrl: (name: string) => ({
          data: {
            publicUrl: `https://banco.supabase.co/storage/v1/object/public/${bucket}/${name}`,
          },
        }),
      }),
    },
  }),
}));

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

const PHOTO = "data:image/jpeg;base64,/9j/AA==";
const BIG = "data:image/jpeg;base64,/9j/AAAA";
const STORAGE = "https://banco.supabase.co/storage/v1/object/public/fotos/lojas/";

beforeEach(() => {
  sent.length = 0;
  refuse = () => false;
  vi.stubGlobal("requestAnimationFrame", () => 0);
  vi.stubGlobal("cancelAnimationFrame", () => undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

// Polimento 21 (7.55): a foto do item guardada também grande, só para a tela do item.
describe("Foto mais nítida na tela do item (Polimento 21)", () => {
  it("a foto grande tem até 1440 no lado maior; a pequena continua em 600", () => {
    expect(ITEM_SIDE).toBe(600);
    expect(ITEM_BIG_SIDE).toBe(1440);
    expect(bigItemCut(4000, 3000)).toEqual({
      sx: 0,
      sy: 0,
      sw: 4000,
      sh: 3000,
      width: 1440,
      height: 1080,
    });
    expect(bigItemCut(1080, 1920)).toMatchObject({ width: 810, height: 1440 });
    // Between 600 and 1440, the big one keeps the size of the photo.
    expect(bigItemCut(1000, 1000)).toMatchObject({ width: 1000, height: 1000 });
    // Not bigger than the small one: no big one.
    expect(bigItemCut(600, 400)).toBeNull();
    expect(bigItemCut(500, 500)).toBeNull();
    expect(photoCut("item", 4000, 3000)).toMatchObject({ width: 600, height: 450 });
  });

  it("o endereço da foto grande: só da foto pequena que diz que tem a grande", () => {
    expect(bigPhotoOf(STORAGE + "abc" + SMALL_ITEM_PHOTO)).toBe(STORAGE + "abc" + BIG_ITEM_PHOTO);
    // The photos kept before, the photos of the examples and no photo: no big one.
    expect(bigPhotoOf(STORAGE + "abc.jpg")).toBeNull();
    expect(bigPhotoOf("/__l5e/assets-v1/brasa.jpg")).toBeNull();
    expect(bigPhotoOf("https://outro.site/fotos/lojas/abc-pequena.jpg?x=1")).toBeNull();
    expect(bigPhotoOf("")).toBeNull();
    expect(bigPhotoOf(undefined)).toBeNull();
  });

  it("enviar: a grande vai primeiro e a pequena com o mesmo nome; o item guarda a pequena", async () => {
    const url = await uploadItemPhotos(PHOTO, BIG);
    expect(sent).toHaveLength(2);
    const [big, small] = sent;
    expect(big!.name).toMatch(/^fotos\/lojas\/[\w-]+-grande\.jpg$/);
    expect(small!.name).toBe(big!.name.replace("-grande.jpg", "-pequena.jpg"));
    expect(small!.type).toBe("image/jpeg");
    expect(url).toBe(`https://banco.supabase.co/storage/v1/object/public/${small!.name}`);
    expect(bigPhotoOf(url!)).toBe(
      `https://banco.supabase.co/storage/v1/object/public/${big!.name}`,
    );
  });

  it("sem foto grande, ou se a grande não foi, a pequena vai sozinha, como antes", async () => {
    const alone = await uploadItemPhotos(PHOTO, null);
    expect(sent).toHaveLength(1);
    expect(sent[0]!.name).toMatch(/^fotos\/lojas\/[\w-]+\.jpg$/);
    expect(sent[0]!.name).not.toMatch(/-pequena|-grande/);
    expect(bigPhotoOf(alone!)).toBeNull();
    sent.length = 0;
    refuse = (name) => name.endsWith("-grande.jpg");
    const without = await uploadItemPhotos(PHOTO, BIG);
    expect(sent).toHaveLength(1);
    expect(bigPhotoOf(without!)).toBeNull();
    // The small one could not be sent: nothing to keep.
    refuse = () => true;
    expect(await uploadItemPhotos(PHOTO, BIG)).toBeNull();
  });

  function show(photo: string) {
    const place = document.createElement("div");
    document.body.appendChild(place);
    const root = createRoot(place);
    act(() =>
      root.render(
        <ItemTop
          slug="curto-burguer"
          item={{ photo, alt: "Curto Classic", name: "Curto Classic", id: "curto-classic" }}
        />,
      ),
    );
    return { place, root };
  }

  it("na tela do item: a grande entra por cima da pequena quando chega", () => {
    const small = STORAGE + "abc-pequena.jpg";
    const { place, root } = show(small);
    const sharp = place.querySelector("img[data-foto-grande]") as HTMLImageElement;
    const first = place.querySelector("[data-foto-do-topo] > span > img") as HTMLImageElement;
    expect(first.getAttribute("src")).toBe(small);
    expect(first.getAttribute("alt")).toBe("Curto Classic");
    expect(sharp.getAttribute("src")).toBe(STORAGE + "abc-grande.jpg");
    expect(sharp.getAttribute("alt")).toBe("");
    expect(sharp.getAttribute("aria-hidden")).toBe("true");
    expect(sharp.className).toContain(
      "absolute inset-x-0 top-0 aspect-square max-h-[70svh] w-full object-contain",
    );
    expect(sharp.className).toContain("motion-reduce:transition-none");
    // Until it arrives, it is not seen; the small one is.
    expect(sharp.className).toContain("opacity-0");
    act(() => {
      sharp.dispatchEvent(new Event("load"));
    });
    expect(sharp.className).toContain("opacity-100");
    expect(sharp.className).toContain("transition-opacity");
    // The photo that grows from the store is still the small one.
    expect((first.style as unknown as Record<string, string>)["viewTransitionName"]).toBe(
      "foto-do-item",
    );
    expect((sharp.style as unknown as Record<string, string>)["viewTransitionName"]).toBe("none");
    act(() => root.unmount());
  });

  it("se a grande não abrir, fica a pequena", () => {
    const { place, root } = show(STORAGE + "abc-pequena.jpg");
    const sharp = place.querySelector("img[data-foto-grande]") as HTMLImageElement;
    act(() => {
      sharp.dispatchEvent(new Event("error"));
    });
    expect(sharp.className).toContain("opacity-0");
    act(() => root.unmount());
  });

  it("foto guardada antes (só a pequena): a tela fica como no Polimento 19", () => {
    const { place, root } = show(STORAGE + "abc.jpg");
    expect(place.querySelector("img[data-foto-grande]")).toBeNull();
    act(() => root.unmount());
    const empty = show("");
    expect(empty.place.querySelector("img[data-foto-grande]")).toBeNull();
    act(() => empty.root.unmount());
  });

  it("a grande que já estava pronta (aberta antes) aparece logo", () => {
    vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(1440);
    const { place, root } = show(STORAGE + "abc-pequena.jpg");
    const sharp = place.querySelector("img[data-foto-grande]") as HTMLImageElement;
    expect(sharp.className).toContain("opacity-100");
    act(() => root.unmount());
  });
});
