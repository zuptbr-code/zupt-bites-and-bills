import { describe, expect, it } from "vitest";

import { NOT_A_PHOTO, isPhotoFile, photoCut, reducePhoto } from "@/lib/upload";
import { roomFor, type KeyStore } from "@/lib/storage";

describe("fotos enviadas do celular (seção 8)", () => {
  it("logo: o quadrado do meio, em 256 × 256", () => {
    expect(photoCut("logo", 4000, 3000)).toEqual({
      sx: 500,
      sy: 0,
      sw: 3000,
      sh: 3000,
      width: 256,
      height: 256,
    });
    expect(photoCut("logo", 1000, 1600)).toMatchObject({ sx: 0, sy: 300, sw: 1000, sh: 1000 });
  });

  it("capa: até 960 de largura, sem aumentar a foto pequena", () => {
    expect(photoCut("capa", 4000, 3000)).toMatchObject({ width: 960, height: 720 });
    expect(photoCut("capa", 800, 600)).toMatchObject({ width: 800, height: 600 });
  });

  it("item e relato: até 600 no lado maior", () => {
    expect(photoCut("item", 3000, 4000)).toMatchObject({ width: 450, height: 600 });
    expect(photoCut("relato", 4000, 3000)).toMatchObject({ width: 600, height: 450 });
    expect(photoCut("item", 300, 200)).toMatchObject({ width: 300, height: 200 });
  });

  it('só fotos: outro arquivo mostra "Escolha uma foto."', async () => {
    expect(isPhotoFile({ type: "image/jpeg" })).toBe(true);
    expect(isPhotoFile({ type: "application/pdf" })).toBe(false);
    const pdf = new File(["%PDF"], "cardapio.pdf", { type: "application/pdf" });
    expect(await reducePhoto(pdf, "item")).toEqual({ ok: false, error: NOT_A_PHOTO });
  });

  it("sem espaço no aparelho, a foto não entra", () => {
    const kept: Record<string, string> = {};
    const full: KeyStore = {
      getItem: (key) => kept[key] ?? null,
      setItem: () => {
        throw new DOMException("cheio", "QuotaExceededError");
      },
      removeItem: (key) => {
        delete kept[key];
      },
    };
    const roomy: KeyStore = {
      getItem: (key) => kept[key] ?? null,
      setItem: (key, value) => {
        kept[key] = value;
      },
      removeItem: (key) => {
        delete kept[key];
      },
    };
    expect(roomFor(full, "data:image/jpeg;base64,AAAA")).toBe(false);
    expect(roomFor(roomy, "data:image/jpeg;base64,AAAA")).toBe(true);
    expect(Object.keys(kept)).toEqual([]);
    // Device storage blocked: everything lasts until the page is reloaded.
    expect(roomFor(null, "x")).toBe(true);
  });
});
