import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { StoreGallery } from "@/components/StoreGallery";
import {
  checkStoreProfile,
  getStore,
  sampleCatalog,
  saveStoreProfile,
  storeProfileOf,
} from "@/lib/catalog";
import { STORE_COLUMNS, storeOfRow, storeRow } from "@/lib/catalog-db";
import {
  addToGallery,
  GALLERY_MAX,
  galleryAlt,
  galleryWide,
  readGallery,
  removeFromGallery,
} from "@/lib/gallery";
import { frameShape, framedCut, GALLERY_HINT, isFramed, photoCut } from "@/lib/upload";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const fotos = (count: number) =>
  Array.from({ length: count }, (_, index) => `https://fotos.exemplo/lojas/${index + 1}.jpg`);

function show(node: ReactNode) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() => root.render(node));
  return { place, root };
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

// Polimento 18 (7.52): a loja escolhe até 6 fotos no Perfil da loja e elas aparecem em Sobre.
describe("Galeria da loja (Polimento 18)", () => {
  it("até 6 fotos, cada uma uma vez; fotos estragadas ficam de fora", () => {
    expect(GALLERY_MAX).toBe(6);
    expect(readGallery(undefined)).toEqual([]);
    expect(readGallery("a.jpg")).toEqual([]);
    expect(readGallery(["a.jpg", "", "  ", 3, null, "b.jpg", "a.jpg"])).toEqual(["a.jpg", "b.jpg"]);
    expect(readGallery(fotos(8))).toEqual(fotos(6));
  });

  it("pôr e tirar fotos: a nova vai para o fim, e nunca passa de 6", () => {
    expect(addToGallery([], "a.jpg")).toEqual(["a.jpg"]);
    expect(addToGallery(["a.jpg"], "b.jpg")).toEqual(["a.jpg", "b.jpg"]);
    expect(addToGallery(["a.jpg"], "a.jpg")).toEqual(["a.jpg"]);
    expect(addToGallery(["a.jpg"], "")).toEqual(["a.jpg"]);
    expect(addToGallery(fotos(6), "nova.jpg")).toEqual(fotos(6));
    expect(removeFromGallery(["a.jpg", "b.jpg", "c.jpg"], 1)).toEqual(["a.jpg", "c.jpg"]);
    expect(removeFromGallery(["a.jpg"], 0)).toEqual([]);
  });

  it("a foto da galeria é enquadrada no formato 4 por 3 e guardada em 1200 × 900", () => {
    expect(isFramed("galeria")).toBe(true);
    expect(frameShape("galeria")).toBeCloseTo(4 / 3);
    // A tall photo from the phone: the frame takes its whole width, in the middle.
    expect(framedCut("galeria", 3000, 4000, { zoom: 1, x: 0.5, y: 0.5 })).toEqual({
      sx: 0,
      sy: 875,
      sw: 3000,
      sh: 2250,
      width: 1200,
      height: 900,
    });
    expect(photoCut("galeria", 4000, 3000)).toMatchObject({ width: 1200, height: 900 });
    // The logo and the capa stay as they were.
    expect(frameShape("logo")).toBe(1);
    expect(frameShape("capa")).toBeCloseTo(16 / 9);
    expect(GALLERY_HINT).toBe(
      "Até 6 fotos deitadas, no formato 4 por 3: a fachada, a cozinha, a equipe, o ambiente. JPG, PNG ou WEBP. Depois de escolher, você enquadra.",
    );
  });

  it("o Perfil da loja guarda as fotos; sem foto, a loja fica sem galeria", () => {
    const brasa = getStore("brasa-do-bairro", sampleCatalog)!;
    const form = storeProfileOf(brasa);
    expect(form.gallery).toEqual([]);
    expect(checkStoreProfile({ ...form, gallery: fotos(6) })).toEqual({});
    expect(checkStoreProfile({ ...form, gallery: fotos(7) })).toEqual({
      gallery: "Escolha até 6 fotos.",
    });
    expect(saveStoreProfile(sampleCatalog, "brasa-do-bairro", { ...form, gallery: fotos(7) })).toBe(
      null,
    );

    const saved = saveStoreProfile(sampleCatalog, "brasa-do-bairro", {
      ...form,
      gallery: fotos(3),
    })!;
    const withPhotos = getStore("brasa-do-bairro", saved)!;
    expect(withPhotos.gallery).toEqual(fotos(3));
    // Nothing else of the store changes.
    expect({ ...withPhotos, gallery: undefined }).toEqual({ ...brasa, gallery: undefined });
    expect(storeProfileOf(withPhotos).gallery).toEqual(fotos(3));

    const cleared = saveStoreProfile(saved, "brasa-do-bairro", { ...form, gallery: [] })!;
    expect("gallery" in getStore("brasa-do-bairro", cleared)!).toBe(false);
  });

  it("no banco, as fotos vão na coluna gallery da loja, e voltam iguais", () => {
    expect(STORE_COLUMNS.split(", ")).toContain("gallery");
    const brasa = getStore("brasa-do-bairro", sampleCatalog)!;
    // The example stores have no gallery: the banco keeps an empty list.
    expect(storeRow(brasa, 0).gallery).toEqual([]);
    expect(storeOfRow(storeRow(brasa, 0), brasa.printer)).toEqual(brasa);
    const withPhotos = { ...brasa, gallery: fotos(4) };
    expect(storeRow(withPhotos, 0).gallery).toEqual(fotos(4));
    expect(storeOfRow(storeRow(withPhotos, 0), brasa.printer)).toEqual(withPhotos);
    // A damaged list from the banco shows only the good photos.
    const damaged = { ...storeRow(brasa, 0), gallery: ["", "a.jpg", "a.jpg"] };
    expect(storeOfRow(damaged).gallery).toEqual(["a.jpg"]);
  });

  it("a mudança do banco só acrescenta a coluna, com a mesma regra das 6 fotos", () => {
    const migration = readFileSync(
      resolve(process.cwd(), "supabase/migrations/20261224073000_galeria_da_loja.sql"),
      "utf8",
    );
    expect(migration).toContain("add column if not exists gallery text[] not null default '{}'");
    expect(migration).toContain("cardinality(gallery) <= 6");
    expect(migration).not.toMatch(/\b(drop|delete|rename|truncate)\b/i);
  });

  it("Sobre a loja: duas fotos por linha; com número ímpar, a primeira ocupa a largura toda", () => {
    expect(galleryWide(3, 0)).toBe(true);
    expect(galleryWide(3, 1)).toBe(false);
    expect(galleryWide(4, 0)).toBe(false);
    expect(galleryWide(1, 0)).toBe(true);
    expect(galleryAlt("Brasa do Bairro", 0, 3)).toBe("Foto 1 de 3 da Brasa do Bairro");

    const { place, root } = show(<StoreGallery name="Brasa do Bairro" photos={fotos(3)} />);
    const section = place.querySelector("section");
    expect(section?.querySelector("h2")?.textContent).toBe("Fotos da loja");
    expect(section?.getAttribute("aria-labelledby")).toBe("fotos-da-loja");
    const tiles = [...place.querySelectorAll("[data-foto-da-loja]")];
    expect(tiles).toHaveLength(3);
    expect(tiles.map((tile) => tile.className.includes("col-span-2"))).toEqual([
      true,
      false,
      false,
    ]);
    const images = [...place.querySelectorAll("img")];
    expect(images.map((image) => image.getAttribute("src"))).toEqual(fotos(3));
    expect(images[2]?.getAttribute("alt")).toBe("Foto 3 de 3 da Brasa do Bairro");
    expect(images[0]?.getAttribute("loading")).toBe("lazy");
    expect(images[0]?.parentElement?.className).toContain("aspect-[4/3]");

    act(() => root.render(<StoreGallery name="Brasa do Bairro" photos={fotos(4)} />));
    expect(place.querySelectorAll(".col-span-2")).toHaveLength(0);
    act(() => root.unmount());
  });

  it("loja sem fotos: Sobre a loja não mostra a galeria", () => {
    const { place, root } = show(<StoreGallery name="Brasa do Bairro" photos={[]} />);
    expect(place.innerHTML).toBe("");
    act(() => root.unmount());
  });
});
